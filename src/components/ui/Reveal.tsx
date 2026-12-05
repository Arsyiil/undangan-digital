"use client";

import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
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
  /** Ambang visibilitas viewport (0..1) untuk pemicu scroll. */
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

/**
 * Reveal berbasis Framer Motion (hanya transform + opacity, tanpa filter blur).
 * Berjalan sekali saat masuk layar (once: true) dengan durasi tenang 0.95s ease-out.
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
  const maskRef = useRef<HTMLSpanElement>(null);
  const maskInView = useInView(maskRef, { once: true, amount: Math.max(amount, 0.2) });
  const totalDelay = delay + index * STAGGER_STEP;

  if (mask) {
    return (
      <span ref={maskRef} className={`block overflow-hidden pb-[0.08em] ${className}`}>
        <motion.span
          className="block will-change-transform"
          initial={reduce ? false : { y: "100%", opacity: 0 }}
          animate={maskInView || reduce ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 1.05, ease: EASE_OUT, delay: totalDelay }}
        >
          {children}
        </motion.span>
      </span>
    );
  }

  return (
    <Comp
      className={`will-change-transform ${className}`}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={popTransition(totalDelay)}
    >
      {children}
    </Comp>
  );
}
