/**
 * Pemenggal suku kata bahasa Indonesia sederhana untuk teks rata kiri-kanan (justify).
 *
 * Aturan: V-KV (ma-kan), VK-KV (per-gi), gugus konsonan dipotong setelah konsonan pertama,
 * ng/ny/sy/kh dihitung satu konsonan (me-nye-leng-ga-ra-kan), vokal berderet tidak dipisah.
 * Hanya kata >= 6 huruf; minimal 2 huruf sebelum & 3 huruf sesudah potongan (hindari "berte-mu").
 *
 * Dipakai oleh JustifiedText (penyusun baris optimal) dan hyphenateId (cadangan tanpa JS).
 */
const SHY = "\u00AD";
const VOWEL = /[aiueoAIUEOéÉ]/;
const DIGRAPHS = ["ng", "ny", "sy", "kh"];
const MIN_WORD = 6;
const MIN_BEFORE = 2;
const MIN_AFTER = 3;

/** Potongan suku kata dari satu kata huruf (tanpa tanda baca), mis. "pernikahan" → ["per","ni","ka","han"]. */
function letterSyllables(word: string): string[] {
  if (word.length < MIN_WORD) return [word];
  const units: string[] = [];
  for (let i = 0; i < word.length; ) {
    const two = word.slice(i, i + 2);
    if (DIGRAPHS.includes(two.toLowerCase())) {
      units.push(two);
      i += 2;
    } else {
      units.push(word[i]!);
      i += 1;
    }
  }
  const isV = (u: string | undefined) => !!u && VOWEL.test(u);
  const breaks = new Set<number>();
  for (let i = 0; i < units.length; i++) {
    if (!isV(units[i])) continue;
    let j = i + 1;
    while (j < units.length && !isV(units[j])) j++;
    if (j >= units.length) break;
    const cons = j - i - 1;
    if (cons === 1) breaks.add(i + 1);
    else if (cons >= 2) breaks.add(i + 2);
    i = j - 1;
  }
  const parts: string[] = [];
  let cur = "";
  let pos = 0;
  units.forEach((u, idx) => {
    if (breaks.has(idx) && pos >= MIN_BEFORE && word.length - pos >= MIN_AFTER && cur) {
      parts.push(cur);
      cur = "";
    }
    cur += u;
    pos += u.length;
  });
  parts.push(cur);
  return parts;
}

/**
 * Potongan sebuah "kata" teks (boleh berisi tanda baca, mis. "keyakinan." atau "Bapak/Ibu").
 * Titik potong suku kata hanya di dalam rangkaian huruf; garis miring juga boleh jadi titik potong.
 * `hyphen[i]` = bila dipotong setelah `parts[i]`, perlu ditambah tanda "-".
 */
export function wordParts(token: string): { parts: string[]; hyphen: boolean[] } {
  const parts: string[] = [];
  const hyphen: boolean[] = [];
  let cur = "";
  for (const m of token.match(/[A-Za-zÀ-ÿ]+|\/|[^A-Za-zÀ-ÿ/]+/g) ?? []) {
    if (m === "/") {
      parts.push(cur + "/");
      hyphen.push(false);
      cur = "";
    } else if (/^[A-Za-zÀ-ÿ]+$/.test(m)) {
      const syl = letterSyllables(m);
      syl.forEach((s, i) => {
        if (i < syl.length - 1) {
          parts.push(cur + s);
          hyphen.push(true);
          cur = "";
        } else cur += s;
      });
    } else cur += m;
  }
  parts.push(cur);
  hyphen.push(false);
  return { parts, hyphen };
}

/** Cadangan (sebelum JS siap): sisipkan tanda pisah lunak di batas suku kata. */
export function hyphenateId(text: string): string {
  return text
    .split(/(\s+)/)
    .map((t) => {
      if (/^\s*$/.test(t)) return t;
      const { parts, hyphen } = wordParts(t);
      return parts.map((p, i) => p + (hyphen[i] ? SHY : i < parts.length - 1 ? "\u200B" : "")).join("");
    })
    .join("");
}
