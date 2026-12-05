"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform, type Transition } from "framer-motion";
import { useRef, type ReactNode } from "react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Jeda standar kemunculan teks berurutan (140ms agar terasa mengalir tenang). */
export const STAGGER_STEP = 0.14;

/** Menghitung delay stagger berurutan untuk elemen ke-i dengan offset awal opsional. */
export const staggerDelay = (index: number, baseDelay = 0): number =>
  Number((baseDelay + index * STAGGER_STEP).toFixed(2));

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Urutan kemunculan (otomatis menambah delay index * STAGGER_STEP). */
  index?: number;
  y?: number;
  /** Geser titik mulai muncul sedikit lebih tinggi (0..1). */
  amount?: number;
  /** Efek "tirai" — judul muncul halus dari balik mask. */
  mask?: boolean;
  as?: "div" | "span" | "li" | "article";
}

/** Transisi editorial halus (hanya transform & opacity, ramah GPU). */
export const popTransition = (delay = 0): Transition => ({
  duration: 0.95,
  ease: EASE_OUT,
  delay,
});

/** Jarak gulir (persen tinggi layar) dari teks mulai muncul sampai terlihat penuh. */
const SCROLL_SPAN = 14;

/**
 * Reveal yang mengikuti gulir: teks naik dari bawah sambil menebal (fade in) seiring posisinya
 * bergerak dari tepi bawah layar ke atas, dan kembali memudar bila digulir balik.
 * Hanya transform + opacity (ramah GPU), dihaluskan pegas agar tidak tersendat.
 * `index`/`delay` menggeser titik mulai sedikit agar teks berurutan muncul bergantian.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  index = 0,
  y = 14,
  amount = 0.15,
  mask = false,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const ref = useRef<HTMLElement>(null);
  // Titik mulai: tepi bawah layar, digeser sedikit per urutan (maks. 4% layar) agar tetap sigap
  const shift = Math.min(4, (index + delay / STAGGER_STEP) * 1.2 + amount * 4);
  const start = 100 - shift;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${start}%`, `start ${start - SCROLL_SPAN}%`],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 320, damping: 36, restDelta: 0.001 });
  const lift = Math.max(y, 22);
  const translate = useTransform(progress, [0, 1], [lift, 0]);
  const maskTranslate = useTransform(progress, [0, 1], ["100%", "0%"]);

  if (reduce) {
    // Tetap pasang ref (useScroll membutuhkan elemen target), tanpa animasi
    return (
      <span ref={ref} className={`block ${className}`}>
        {children}
      </span>
    );
  }

  if (mask) {
    return (
      <span ref={ref} className={`block overflow-hidden pb-[0.08em] ${className}`}>
        <motion.span className="block will-change-transform" style={{ y: maskTranslate, opacity: progress }}>
          {children}
        </motion.span>
      </span>
    );
  }

  return (
    <Comp
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={`will-change-transform ${className}`}
      style={{ y: translate, opacity: progress }}
    >
      {children}
    </Comp>
  );
}
