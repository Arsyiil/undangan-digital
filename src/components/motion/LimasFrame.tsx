"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";

/** Emas antik & burgundi dari spesifikasi — sengaja tetap (bukan warna tema). */
const GOLD = "#C5A059";
const BURGUNDY = "#7A2E2E";

/**
 * Bingkai garis emas antik yang atasnya mengikuti siluet atap Rumah Limas
 * (atap pelana curam dengan tanduk bersilang di puncak). Di dalamnya ada
 * tanda air anyaman Songket Palembang (motif lepus + tabur melati) sangat samar
 * (~4%) agar teks di atasnya tetap terbaca.
 *
 * Ukuran garis dihitung dari ukuran kotak sebenarnya (ResizeObserver), jadi atap
 * tidak ikut melar walau tinggi layar berbeda-beda.
 */
export function LimasFrame({ className = "", play = true }: { className?: string; play?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setBox((b) => (b && Math.abs(b.w - width) < 1 && Math.abs(b.h - height) < 1 ? b : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = box && box.w > 80 && box.h > 160 ? limasGeometry(box.w, box.h) : null;
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: play ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
          transition: { pathLength: { duration: 2.6, delay, ease: [0.65, 0, 0.35, 1] as const }, opacity: { duration: 0.4, delay } },
        };

  return (
    <div ref={ref} aria-hidden className={`pointer-events-none ${className}`}>
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} className="block overflow-visible">
          <defs>
            {/* Anyaman songket: kisi belah ketupat (lepus) + kuncup melati (tabur) */}
            <pattern id={`songket-${uid}`} width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M15 0 L30 15 L15 30 L0 15 Z" fill="none" stroke={BURGUNDY} strokeWidth="0.9" />
              <path d="M15 6 L24 15 L15 24 L6 15 Z" fill="none" stroke={BURGUNDY} strokeWidth="0.5" />
              <path
                d="M15 11.5 Q16.4 15 15 18.5 Q13.6 15 15 11.5Z M11.5 15 Q15 13.6 18.5 15 Q15 16.4 11.5 15Z"
                fill={BURGUNDY}
              />
              <circle cx="0" cy="0" r="1.3" fill={BURGUNDY} />
              <circle cx="30" cy="0" r="1.3" fill={BURGUNDY} />
              <circle cx="0" cy="30" r="1.3" fill={BURGUNDY} />
              <circle cx="30" cy="30" r="1.3" fill={BURGUNDY} />
            </pattern>
          </defs>

          {/* Tanda air songket di dalam bingkai (spesifikasi: 3–5%) */}
          <motion.path
            d={geo.inner}
            fill={`url(#songket-${uid})`}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: play ? 0.045 : 0 }}
            transition={{ duration: 1.6, delay: 0.8 }}
          />

          <motion.path d={geo.outer} fill="none" stroke={GOLD} strokeWidth="1.25" strokeLinejoin="round" {...draw(0.2)} />
          <motion.path d={geo.inner} fill="none" stroke={GOLD} strokeWidth="0.6" strokeLinejoin="round" opacity={0.85} {...draw(0.45)} />
          {/* Tanduk bersilang (simbar) di puncak atap */}
          <motion.path d={geo.horns} fill="none" stroke={GOLD} strokeWidth="1.25" strokeLinecap="round" {...draw(1.6)} />
          {/* Permata kecil di bawah puncak & di tengah dasar */}
          <motion.g
            initial={reduce ? false : { opacity: 0, scale: 0.4 }}
            animate={play ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
            transition={{ type: "spring", stiffness: 220, damping: 14, delay: 2.2 }}
            style={{ transformOrigin: `${geo.w / 2}px ${geo.gemY}px` }}
          >
            <path d={geo.gem} fill={GOLD} />
          </motion.g>
        </svg>
      )}
    </div>
  );
}

/** Hitung jalur bingkai (piksel) untuk kotak w × h. */
function limasGeometry(w: number, h: number) {
  const cx = w / 2;
  const sx = 6; // sisi bingkai dari tepi kotak
  const flick = 6; // ujung lisplang mencuat keluar
  const c = 12; // potongan sudut bawah
  const roofRise = Math.min(w * 0.42, 150); // tinggi atap: pelana curam khas limas
  const apexY = 24;
  const eaveY = apexY + roofRise;
  const k = roofRise / (cx - (sx - flick)); // kemiringan atap

  const outer = [
    `M${sx},${h - c}`,
    `L${sx},${eaveY + 10}`,
    `L${sx - flick},${eaveY}`,
    `L${cx},${apexY}`,
    `L${w - sx + flick},${eaveY}`,
    `L${w - sx},${eaveY + 10}`,
    `L${w - sx},${h - c}`,
    `L${w - sx - c},${h}`,
    `L${sx + c},${h}`,
    "Z",
  ].join(" ");

  // Garis dalam sejajar, bergeser d piksel ke dalam
  const d = 7;
  const ix = sx + d;
  const shiftY = d * Math.sqrt(1 + k * k); // geser tegak lurus kemiringan
  const innerApexY = apexY + shiftY;
  const innerEaveY = innerApexY + k * (cx - ix);
  const ic = c - 2;
  const inner = [
    `M${ix},${h - d - ic}`,
    `L${ix},${innerEaveY}`,
    `L${cx},${innerApexY}`,
    `L${w - ix},${innerEaveY}`,
    `L${w - ix},${h - d - ic}`,
    `L${w - ix - ic},${h - d}`,
    `L${ix + ic},${h - d}`,
    "Z",
  ].join(" ");

  // Dua tanduk melengkung yang bersilang di atas puncak, ujungnya menggulung kecil
  const t = apexY;
  const horns = [
    `M${cx - 16},${t + 10} Q${cx - 2},${t - 2} ${cx + 9},${t - 17} q3,-4 -1,-6`,
    `M${cx + 16},${t + 10} Q${cx + 2},${t - 2} ${cx - 9},${t - 17} q-3,-4 1,-6`,
  ].join(" ");

  // Permata belah ketupat kecil di bawah puncak
  const gy = innerApexY + 14;
  const gem = `M${cx},${gy - 5} L${cx + 4},${gy} L${cx},${gy + 5} L${cx - 4},${gy} Z`;

  return { w, h, outer, inner, horns, gem, gemY: gy };
}
