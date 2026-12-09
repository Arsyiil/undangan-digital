"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { hyphenateId, wordParts } from "@/lib/hyphenate";

/**
 * Paragraf rata kiri-kanan dengan penyusunan baris optimal (seperti aplikasi cetak):
 * seluruh kemungkinan pemenggalan dihitung sekaligus, lalu dipilih susunan dengan spasi
 * antarkata paling merata.
 *
 * Seperti InDesign, tiap baris boleh sedikit "bernapas" agar spasi tidak melebar berlebihan:
 *  - spasi boleh menyempit hingga 20% (agar satu suku kata lagi muat),
 *  - jarak antarhuruf boleh melebar sangat tipis (<= 0,02em) untuk menyerap sisa ruang.
 * Pemenggalan suku kata hanya dipakai bila perlu, dan dihindari di dua baris berturut-turut.
 *
 * Peramban biasa menyusun baris "rakus" (satu per satu), sehingga sering ada baris yang
 * renggang. Sebelum JS siap / bila gagal diukur, jatuh ke justify biasa + tanda pisah lunak.
 */
type Piece = { text: string; w: number; endsWord: boolean; hyphen: boolean };
type Line = { text: string; style?: CSSProperties };

const HYPHEN_COST = 60;
const DOUBLE_HYPHEN_COST = 260;
const SLASH_COST = 15;
/** Hindari pemenggalan tepat sebelum baris terakhir ("di- / sembunyikan."). */
const PENULT_HYPHEN_COST = 200;
/** Spasi boleh menyempit hingga 20% dari lebar normalnya. */
const MAX_SHRINK = 0.2;
/** Jarak antarhuruf maksimal yang boleh ditambahkan (em). */
const MAX_TRACKING_EM = 0.02;
/** Porsi sisa ruang yang boleh diserap jarak antarhuruf (sisanya ke spasi). */
const TRACKING_SHARE = 0.45;
/** Cadangan agar pembulatan sub-piksel tidak membuat baris meluap. */
const SAFETY_PX = 3;

function computeLines(text: string, el: HTMLElement): Line[] | null {
  const cs = getComputedStyle(el);
  const width = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - SAFETY_PX;
  if (!(width > 40)) return null;
  const fontPx = parseFloat(cs.fontSize) || 16;

  // Ukur dengan elemen tersembunyi di dalam paragraf itu sendiri: font & ukurannya dijamin sama
  // persis dengan yang tampil (canvas bisa memakai font cadangan dan meleset ±1,5%).
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;left:-9999px;top:0;white-space:pre;visibility:hidden;pointer-events:none";
  el.appendChild(probe);
  // getBoundingClientRect ikut mengecil bila leluhur sedang di-scale (transisi halaman),
  // sedangkan clientWidth tidak — koreksi ke ukuran tata letak.
  const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
  const cache = new Map<string, number>();
  const measure = (t: string) => {
    let w = cache.get(t);
    if (w === undefined) {
      probe.textContent = t;
      w = probe.getBoundingClientRect().width / scale;
      cache.set(t, w);
    }
    return w;
  };
  const space = measure("a a") - measure("aa");
  const hyphenW = measure("-");

  const pieces: Piece[] = [];
  for (const token of text.split(/\s+/).filter(Boolean)) {
    const { parts, hyphen } = wordParts(token);
    parts.forEach((p, i) => pieces.push({ text: p, w: measure(p), endsWord: i === parts.length - 1, hyphen: hyphen[i]! }));
  }
  probe.remove();
  const n = pieces.length;
  if (!n || !(space > 0)) return null;

  // Prefiks: lebar, jumlah batas kata, jumlah karakter — agar ukuran satu baris dihitung cepat
  const sumW = [0];
  const sumGaps = [0];
  const sumChars = [0];
  pieces.forEach((p, i) => {
    sumW.push(sumW[i]! + p.w);
    sumGaps.push(sumGaps[i]! + (p.endsWord ? 1 : 0));
    sumChars.push(sumChars[i]! + p.text.length);
  });

  /** Ukuran baris dari potongan a..b (inklusif). */
  const metrics = (a: number, b: number) => {
    const end = pieces[b]!;
    const endsHyphen = !end.endsWord && end.hyphen;
    const gaps = sumGaps[b]! - sumGaps[a]!; // batas kata di dalam baris (ujung baris tidak dihitung)
    const natural = sumW[b + 1]! - sumW[a]! + gaps * space + (endsHyphen ? hyphenW : 0);
    const chars = sumChars[b + 1]! - sumChars[a]! + gaps + (endsHyphen ? 1 : 0);
    return { endsHyphen, gaps, natural, chars, slack: width - natural };
  };
  /** Jarak antarhuruf (px) yang dipakai baris non-terakhir dengan sisa ruang `slack`. */
  const trackingFor = (slack: number, chars: number) =>
    slack > 0 && chars > 1 ? Math.min((slack * TRACKING_SHARE) / chars, MAX_TRACKING_EM * fontPx) : 0;

  // best[b][h]: biaya terkecil bila sebuah baris berakhir pada potongan b; h = baris itu diakhiri "-"
  const best: number[][] = Array.from({ length: n }, () => [Infinity, Infinity]);
  const prev: number[][] = Array.from({ length: n }, () => [-1, -1]);
  const prevH: number[][] = Array.from({ length: n }, () => [0, 0]);

  for (let b = 0; b < n; b++) {
    const isLast = b === n - 1;
    for (let a = b; a >= 0; a--) {
      const { endsHyphen, gaps, slack, chars } = metrics(a, b);
      // Terlalu panjang bahkan setelah spasi disempitkan → baris yang lebih panjang juga mustahil
      if (slack < -gaps * space * MAX_SHRINK) break;
      if (isLast && slack < 0) continue; // baris terakhir tidak dirapatkan

      let cost: number;
      if (isLast) {
        // Baris terakhir bebas, tapi hindari satu kata pendek tersisa sendirian
        cost = gaps === 0 && slack > width * 0.6 ? 160 : 0;
      } else if (slack < 0) {
        const s = -slack / (gaps * space) / MAX_SHRINK; // 0..1
        cost = 50 * s * s;
      } else if (gaps === 0) {
        cost = slack > 2 ? 4000 : 0;
      } else {
        const rest = slack - trackingFor(slack, chars) * chars;
        const r = rest / gaps / space; // 1 = spasi jadi dua kali lipat
        cost = 100 * r * r;
      }
      if (endsHyphen) cost += HYPHEN_COST;
      else if (!pieces[b]!.endsWord) cost += SLASH_COST;

      const h = endsHyphen ? 1 : 0;
      for (let ph = 0; ph < 2; ph++) {
        const base = a === 0 ? (ph === 0 ? 0 : Infinity) : best[a - 1]![ph]!;
        if (base === Infinity) continue;
        const total =
          base + cost + (ph === 1 && endsHyphen ? DOUBLE_HYPHEN_COST : 0) + (ph === 1 && isLast ? PENULT_HYPHEN_COST : 0);
        if (total < best[b]![h]!) {
          best[b]![h] = total;
          prev[b]![h] = a - 1;
          prevH[b]![h] = ph;
        }
      }
    }
  }

  const last = n - 1;
  let h = best[last]![0]! <= best[last]![1]! ? 0 : 1;
  if (best[last]![h] === Infinity) return null;
  const lines: Line[] = [];
  let b = last;
  while (b >= 0) {
    const a = prev[b]![h]! + 1;
    let t = "";
    for (let i = a; i <= b; i++) t += pieces[i]!.text + (pieces[i]!.endsWord && i < b ? " " : "");
    const m = metrics(a, b);
    if (m.endsHyphen) t += "-";
    let style: CSSProperties | undefined;
    if (b !== last) {
      if (m.slack < 0) style = { wordSpacing: `${(m.slack / m.gaps - 0.3).toFixed(2)}px` };
      else {
        const ls = trackingFor(m.slack, m.chars);
        if (ls > 0.01) style = { letterSpacing: `${ls.toFixed(3)}px` };
      }
    }
    lines.unshift({ text: t, style });
    const nh = prevH[b]![h]!;
    b = a - 1;
    h = nh;
  }
  return lines;
}

export function JustifiedText({ text, className = "", lang = "id" }: { text: string; className?: string; lang?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<Line[] | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;
    const run = (force = false) => {
      if (!force && el.clientWidth === lastWidth) return;
      lastWidth = el.clientWidth;
      setLines(computeLines(text, el));
    };
    const ro = new ResizeObserver(() => run());
    ro.observe(el);
    // Ukur ulang setelah font web selesai dimuat (lebar huruf berubah)
    void document.fonts?.ready.then(() => run(true));
    return () => ro.disconnect();
  }, [text]);

  return (
    <p ref={ref} lang={lang} className={`text-justify ${className}`}>
      {lines ? (
        <>
          <span className="sr-only">{text}</span>
          {lines.map((l, i) => (
            <span
              key={i}
              aria-hidden
              className="block whitespace-nowrap"
              style={i < lines.length - 1 ? { textAlignLast: "justify", ...l.style } : undefined}
            >
              {l.text}
            </span>
          ))}
        </>
      ) : (
        <span className="[hyphens:manual]">{hyphenateId(text)}</span>
      )}
    </p>
  );
}
