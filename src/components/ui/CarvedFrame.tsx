import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { asset } from "@/lib/asset";

/** Lebar : tinggi gapura kecil (photo-gate.webp). */
export const GATE_RATIO = 820 / 1128;

/**
 * Foto di dalam gapura kecil yang dipahat dari lukisan latar yang sama
 * (scripts/carved-frames.cjs). `children` = isi lubang lengkungnya.
 */
export function PhotoGate({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative shadow-[0_22px_36px_-18px_rgba(20,4,5,0.75)] ${className}`} style={{ aspectRatio: GATE_RATIO }}>
      <div className="absolute inset-x-[6%] top-[5%] bottom-[4%] overflow-hidden bg-[#2a0c0d]">{children}</div>
      <Image
        src={asset("/images/page-frames/photo-gate.webp?v=1")}
        alt=""
        aria-hidden
        fill
        unoptimized
        className="pointer-events-none z-[2] select-none"
      />
    </div>
  );
}

/** Pita kisi bunga tanjung dari tiang gapura, sebagai border-image setebal `w` px. */
export const carvedBorder = (w: number): CSSProperties => ({
  borderStyle: "solid",
  borderColor: "transparent",
  borderWidth: w,
  borderImage: `url("${asset("/images/page-frames/carved.webp?v=1")}") 83 / ${w}px round`,
});

/** Bingkai persegi berukir kisi untuk video & lukisan jembatan. */
export function CarvedFrame({ w = 15, className = "", children }: { w?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`relative shadow-[0_22px_36px_-18px_rgba(20,4,5,0.75)] ${className}`} style={carvedBorder(w)}>
      <div className="relative size-full overflow-hidden">{children}</div>
    </div>
  );
}
