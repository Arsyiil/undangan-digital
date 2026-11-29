"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN } from "@/config/ornaments";

/**
 * Tiang bunga songket bermahkota (sideLeft) yang "tumbuh" turun dari sudut seperti sulur,
 * memantul lembut di akhir, lalu bergoyang pelan dari pangkalnya.
 * `mirror` = versi sudut kanan (bergerak simetris bak cermin).
 */
export function FlowerColumn({
  mirror = false,
  active,
  delay = 0,
  className,
}: {
  mirror?: boolean;
  /** Dipicu dari luar (mis. setelah gerbang dibuka); bila kosong, mekar saat masuk layar. */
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
  const hidden = { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.4, scaleY: 0.92 };

  return (
    // Ujung bawah tiang memudar lembut (gambar aslinya terpotong lurus)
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
        transition={{
          clipPath: { duration: 1.5, delay, ease: [0.33, 1, 0.68, 1] },
          opacity: { duration: 0.6, delay },
          scaleY: { type: "spring", stiffness: 120, damping: 11, delay: delay + 0.3 },
        }}
      >
        <motion.div
          style={{ transformOrigin: origin }}
          animate={reduce ? undefined : { rotate: [-1.1 * side, 1.1 * side, -1.1 * side] }}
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
