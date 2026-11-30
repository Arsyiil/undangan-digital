"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN } from "@/config/ornaments";

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Tiang bunga songket bermahkota di sudut kiri/kanan atas: tumbuh tenang dengan kurva
 * ease-out (1.25s) dari sudut atas lalu bergoyang perlahan secara simetris.
 */
export function FlowerColumn({
  mirror = false,
  active,
  delay = 0,
  className,
}: {
  mirror?: boolean;
  active?: boolean;
  delay?: number;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reduce = useReducedMotion();
  const on = (active ?? true) && inView;
  const col = ORN.sideLeft;
  const side = mirror ? -1 : 1;
  const origin = mirror ? "100% 0%" : "0% 0%";
  const hidden = { clipPath: "inset(0% 0% 100% 0%)", opacity: 0, scaleY: 0.94 };

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none ${className}`}
      style={{
        WebkitMaskImage: "linear-gradient(to bottom, #000 68%, transparent 98%)",
        maskImage: "linear-gradient(to bottom, #000 68%, transparent 98%)",
      }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        initial={reduce ? false : hidden}
        animate={on || reduce ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scaleY: 1 } : hidden}
        transition={{ duration: 1.25, delay, ease: CALM_EASE }}
      >
        <motion.div
          style={{ transformOrigin: origin }}
          animate={reduce ? undefined : { rotate: [-1.0 * side, 1.0 * side, -1.0 * side] }}
          transition={{ duration: 7.2, ease: "easeInOut", repeat: Infinity }}
        >
          <div style={mirror ? { transform: "scaleX(-1)" } : undefined}>
            <Image src={col.src} alt="" width={col.w} height={col.h} sizes="180px" draggable={false} className="h-auto w-full drop-shadow-[0_10px_16px_rgba(61,43,31,0.16)]" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
