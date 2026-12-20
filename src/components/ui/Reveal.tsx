"use client";

import { motion, useReducedMotion, type Transition } from "framer-motion";
import type { ReactNode } from "react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Jeda standar kemunculan teks berurutan. */
export const STAGGER_STEP = 0.05;
/** Jeda terlama: isi yang panjang pun tidak membuat tamu menunggu. */
const MAX_DELAY = 0.25;

/** Menghitung delay stagger berurutan untuk elemen ke-i dengan offset awal opsional. */
export const staggerDelay = (index: number, baseDelay = 0): number =>
  Number(Math.min(baseDelay + index * STAGGER_STEP, MAX_DELAY).toFixed(2));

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
  duration: 0.55,
  ease: EASE_OUT,
  delay,
});

/**
 * Reveal sekali jalan: teks naik dari bawah sambil memudar masuk saat pertama kali masuk layar.
 * `index`/`delay` menambah jeda agar elemen berurutan muncul bergantian.
 *
 * Catatan untuk ponsel:
 * - TANPA will-change. Reveal dipakai di ±200 elemen; will-change permanen membuat Safari iOS
 *   menyediakan lapisan GPU untuk tiap elemen, dan halaman crash ("Terjadi masalah berulang kali").
 * - TIDAK terikat posisi gulir (useScroll + pegas per elemen). ±200 animasi yang dihitung ulang
 *   di setiap gerakan gulir membuat scroll tersendat di iPhone. IntersectionObserver
 *   (whileInView) hanya bekerja sekali saat elemen masuk layar.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  index = 0,
  y = 14,
  amount = 0.05,
  mask = false,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const lift = Math.max(y, 22);
  const viewport = { once: true, amount: Math.min(amount, 0.5), margin: "0px 0px -2% 0px" };
  const transition = popTransition(staggerDelay(index, delay));

  if (reduce) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  if (mask) {
    return (
      // Yang dipantau wadah luarnya: teks di dalam mula-mula tergeser penuh ke balik mask
      // (tak pernah "terlihat"), jadi pemicunya harus elemen luar lewat variants.
      <motion.span className={`block overflow-hidden pb-[0.08em] ${className}`} initial="hidden" whileInView="show" viewport={viewport}>
        <motion.span
          className="block"
          variants={{ hidden: { y: "100%", opacity: 0 }, show: { y: "0%", opacity: 1, transition } }}
        >
          {children}
        </motion.span>
      </motion.span>
    );
  }

  return (
    <Comp
      className={className}
      initial={{ y: lift, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={viewport}
      transition={transition}
    >
      {children}
    </Comp>
  );
}
