"use client";

import { motion, useInView, useReducedMotion, type Transition } from "framer-motion";
import { useRef, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Efek "tirai" — konten muncul dari balik mask. */
  mask?: boolean;
  as?: "div" | "span" | "li";
}

/** Transisi "pop up": skala memantul (spring) + memudar masuk. */
export const popTransition = (delay = 0): Transition => ({
  scale: { type: "spring", stiffness: 260, damping: 14, mass: 0.8, delay },
  y: { type: "spring", stiffness: 190, damping: 20, delay },
  opacity: { duration: 0.45, ease: "easeOut", delay },
  filter: { duration: 0.5, ease: "easeOut", delay },
});

/**
 * Reveal "pop up" berbasis Framer Motion (transform + opacity → GPU friendly).
 * Diputar ulang setiap kali elemen masuk layar lagi (once: false), jadi tiap
 * seksi "terbuka" dengan animasi pop setiap kali dikunjungi.
 */
export function Reveal({ children, className = "", delay = 0, y = 28, mask = false, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  // Untuk efek tirai, yang dipantau adalah wadahnya (selalu terlihat), bukan teks
  // di dalamnya yang tersembunyi di balik overflow — kalau tidak, teks tak pernah
  // dianggap "terlihat" dan tidak pernah muncul.
  const maskRef = useRef<HTMLSpanElement>(null);
  const maskInView = useInView(maskRef, { amount: 0.4 });

  if (mask) {
    return (
      <span ref={maskRef} className={`block overflow-hidden pb-[0.08em] ${className}`}>
        <motion.span
          className="block will-change-transform"
          initial={reduce ? false : { y: "105%", rotate: 2, scale: 0.92 }}
          animate={maskInView || reduce ? { y: "0%", rotate: 0, scale: 1 } : { y: "105%", rotate: 2, scale: 0.92 }}
          transition={{
            y: { type: "spring", stiffness: 170, damping: 17, delay },
            rotate: { type: "spring", stiffness: 170, damping: 17, delay },
            scale: { type: "spring", stiffness: 260, damping: 14, delay },
          }}
        >
          {children}
        </motion.span>
      </span>
    );
  }

  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, scale: 0.82, y, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: false, amount: 0.3 }}
      transition={popTransition(delay)}
    >
      {children}
    </Comp>
  );
}
