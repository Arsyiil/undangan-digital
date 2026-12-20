"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/* Bidang gambar 413 x 641: kapsul luar setinggi 617 dengan ruang 12 di atas & bawah untuk bintang. */
const W = 413;
const H = 641;
const CX = W / 2;
const EDGE = 12;
/** Garis berhenti sejauh ini dari sumbu tengah, memberi tempat bagi bintang. */
const GAP = 23;

/** Lebar : tinggi bingkai kapsul. */
export const CAPSULE_RATIO = W / H;

/** Separuh kapsul (kiri: dir -1, kanan: dir 1) berjarak `inset` dari garis luar. */
function halfCapsule(inset: number, dir: 1 | -1) {
  const r = CX - 1 - inset;
  const top = EDGE + inset + r;
  const dy = Math.sqrt(r * r - GAP * GAP);
  const sweep = dir === 1 ? 1 : 0;
  const x = CX + dir * GAP;
  return `M${x} ${(top - dy).toFixed(2)}A${r} ${r} 0 0 ${sweep} ${CX + dir * r} ${top}V${H - top}A${r} ${r} 0 0 ${sweep} ${x} ${(H - top + dy).toFixed(2)}`;
}
const LINES = [0, 12].flatMap((inset) => ([-1, 1] as const).map((dir) => halfCapsule(inset, dir)));
const LINE = { stroke: "#D6B04C", strokeWidth: 2.6, strokeLinecap: "round" } as const;

/** Bintang delapan sudut: empat lidah panjang, empat pendek. */
const STAR = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 3 : i % 4 ? 8 : 15;
  const a = (i * Math.PI) / 8;
  return `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
}).join("L");

/**
 * Foto berbentuk kapsul, dikelilingi dua garis emas tipis yang terputus di puncak & dasar untuk
 * bintang kecil. Lebar ditentukan lewat `className`; `children` = isi kapsulnya.
 *  - draw: garis menggambar diri saat pertama terlihat
 *  - mat: sela di antara garis & foto diisi marun (untuk bingkai yang saling bertumpuk)
 */
export function CapsuleFrame({ draw = false, mat = false, className = "", children }: { draw?: boolean; mat?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: CAPSULE_RATIO }}>
      {mat && <span aria-hidden className="absolute inset-x-px inset-y-[1.9%] rounded-full bg-[#3a1013]" />}
      <div className="absolute inset-x-[5.6%] inset-y-[5.1%] overflow-hidden rounded-full">{children}</div>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
        {LINES.map((d) =>
          draw ? (
            <motion.path
              key={d}
              d={d}
              {...LINE}
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.9, delay: 0.25, ease: [0.4, 0, 0.2, 1] }}
            />
          ) : (
            <path key={d} d={d} {...LINE} />
          ),
        )}
        {[EDGE + 1, H - EDGE - 1].map((y) => (
          <g key={y} fill="#E3C063">
            <path d={`M${STAR}Z`} transform={`translate(${CX} ${y})`} />
            <circle cx={CX - GAP} cy={y} r="3.8" />
            <circle cx={CX + GAP} cy={y} r="3.8" />
          </g>
        ))}
      </svg>
    </div>
  );
}
