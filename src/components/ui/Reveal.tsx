"use client";

import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { useRef, type ReactNode } from "react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Efek "tirai" — judul muncul halus dari balik mask. */
  mask?: boolean;
  as?: "div" | "span" | "li";
}

/** Transisi editorial halus (hanya transform & opacity, ramah GPU). */
export const popTransition = (delay = 0): Transition => ({
  duration: 0.78,
  ease: EASE_OUT,
  delay,
});

/**
 * Reveal berbasis Framer Motion (hanya transform + opacity, tanpa filter blur).
 * Berjalan sekali saat masuk layar (once: true) agar scroll naik-turun terasa tenang dan mulus.
 */
export function Reveal({ children, className = "", delay = 0, y = 14, mask = false, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const maskRef = useRef<HTMLSpanElement>(null);
  const maskInView = useInView(maskRef, { once: true, amount: 0.2 });

  if (mask) {
    return (
      <span ref={maskRef} className={`block overflow-hidden pb-[0.08em] ${className}`}>
        <motion.span
          className="block will-change-transform"
          initial={reduce ? false : { y: "100%", opacity: 0 }}
          animate={maskInView || reduce ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
          transition={{ duration: 0.85, ease: EASE_OUT, delay }}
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
      viewport={{ once: true, amount: 0.15 }}
      transition={popTransition(delay)}
    >
      {children}
    </Comp>
  );
}
