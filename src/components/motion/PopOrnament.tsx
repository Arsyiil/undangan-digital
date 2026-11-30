"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Ornamen dekoratif (mahkota, untaian bunga, pedimen) dengan fade-in tenang
 * berdurasi 1.05s dan kurva ease-out, lalu goyangan halus 7.2s.
 */
export function PopOrnament({
  name,
  className,
  active,
  delay = 0,
  from = "below",
  origin = "50% 100%",
  sway = 1.0,
  sizes = "360px",
  eager = false,
  pop = false,
}: {
  name: OrnamentKey;
  className: string;
  active?: boolean;
  delay?: number;
  from?: "below" | "above";
  origin?: string;
  sway?: number;
  sizes?: string;
  eager?: boolean;
  /** Muncul membesar dari kecil dengan sedikit pantulan (pop up) alih-alih geser pelan. */
  pop?: boolean;
}) {
  const o = ORN[name];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const on = (active ?? true) && inView;
  const hidden = pop ? { opacity: 0, scale: 0.55, y: 0 } : { opacity: 0, scale: 0.92, y: from === "above" ? -14 : 14 };
  const enter = pop
    ? { opacity: { duration: 0.6, delay, ease: CALM_EASE }, scale: { type: "spring" as const, stiffness: 170, damping: 13, delay } }
    : { duration: 1.05, delay, ease: CALM_EASE };
  const load = eager ? ({ loading: "eager" } as const) : {};

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : hidden}
      animate={on || reduce ? { opacity: 1, scale: 1, y: 0 } : hidden}
      transition={enter}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        animate={reduce || sway === 0 ? undefined : { rotate: [-sway, sway, -sway], scale: [1, 1.016, 1] }}
        transition={{ duration: 7.2, ease: "easeInOut", repeat: Infinity, delay: delay + 0.6 }}
      >
        <Image src={o.src} alt="" width={o.w} height={o.h} sizes={sizes} draggable={false} className="h-auto w-full" {...load} />
      </motion.div>
    </motion.div>
  );
}
