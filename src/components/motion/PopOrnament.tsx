"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";

/**
 * Ornamen yang "pop" lucu: muncul dari ±50% dengan pantulan pegas (sedikit melewati ukuran
 * lalu kembali), kemudian bergoyang/bernapas pelan. Untuk mahkota, untaian bunga, pedimen.
 */
export function PopOrnament({
  name,
  className,
  active,
  delay = 0,
  from = "below",
  origin = "50% 100%",
  sway = 1.2,
  sizes = "360px",
  eager = false,
}: {
  name: OrnamentKey;
  className: string;
  active?: boolean;
  delay?: number;
  /** Arah datang: dari bawah (tumbuh) atau dari atas (jatuh lalu memantul, cocok untuk mahkota). */
  from?: "below" | "above";
  origin?: string;
  sway?: number;
  sizes?: string;
  eager?: boolean;
}) {
  const o = ORN[name];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduce = useReducedMotion();
  const on = (active ?? true) && inView;
  const hidden = { opacity: 0, scale: 0.5, y: from === "above" ? -28 : 22 };
  const load = eager ? ({ loading: "eager" } as const) : {};

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : hidden}
      animate={on || reduce ? { opacity: 1, scale: 1, y: 0 } : hidden}
      transition={{ type: "spring", stiffness: 260, damping: 13, mass: 0.8, delay, opacity: { duration: 0.25, delay } }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        animate={reduce || sway === 0 ? undefined : { rotate: [-sway, sway, -sway], scale: [1, 1.025, 1] }}
        transition={{ duration: 6.4, ease: "easeInOut", repeat: Infinity, delay: delay + 0.8 }}
      >
        <Image src={o.src} alt="" width={o.w} height={o.h} sizes={sizes} draggable={false} className="h-auto w-full" {...load} />
      </motion.div>
    </motion.div>
  );
}
