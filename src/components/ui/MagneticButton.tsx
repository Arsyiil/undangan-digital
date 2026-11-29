"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode, type PointerEvent } from "react";

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  strength?: number;
  type?: "button" | "submit";
  ariaLabel?: string;
  disabled?: boolean;
  /** -1 untuk salinan dekoratif yang tidak boleh difokus. */
  tabIndex?: number;
}

/** Tombol yang "menarik" kursor/jari dengan pegas, lalu kembali saat dilepas. */
export function MagneticButton({
  children,
  onClick,
  className = "",
  strength = 0.35,
  type = "button",
  ariaLabel,
  disabled,
  tabIndex,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(my, { stiffness: 220, damping: 16, mass: 0.4 });
  const innerX = useTransform(x, (v) => v * 0.35);
  const innerY = useTransform(y, (v) => v * 0.35);

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (r.left + r.width / 2)) * strength);
    my.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      tabIndex={tabIndex}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerUp={reset}
      whileTap={{ scale: 0.94 }}
      style={{ x, y }}
      className={className}
    >
      <motion.span style={{ x: innerX, y: innerY }} className="inline-flex items-center gap-2">
        {children}
      </motion.span>
    </motion.button>
  );
}
