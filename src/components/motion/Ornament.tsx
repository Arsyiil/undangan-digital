"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";

const BLOOM_EASE = [0.22, 1, 0.36, 1] as const;

export interface OrnamentProps {
  /** Kunci ornamen dari config/ornaments.ts, atau gambar bebas lewat src/width/height. */
  name?: OrnamentKey;
  src?: string;
  width?: number;
  height?: number;
  /** Posisi & ukuran (kelas Tailwind), mis. "absolute top-0 left-0 w-28". */
  className: string;
  /** Dipicu dari luar; bila kosong, ornamen mekar sekali saat masuk layar. */
  active?: boolean;
  delay?: number;
  /** Titik tumpu mekar & goyangan (pangkal ornamen). */
  origin?: string;
  mirror?: boolean;
  flipY?: boolean;
  rotate?: number;
  /** Amplitudo goyangan halus (<= 1.5°); durasi default diseragamkan 7.2s agar seirama. */
  sway?: number;
  duration?: number;
  sizes?: string;
}

/**
 * Ornamen selaras Adat Palembang: mekar lembut sekali saat terlihat (scale 0.92 -> 1),
 * lalu bernapas perlahan dalam irama harmonis yang sinkron (ornamen cermin bergerak simetris).
 */
export function Ornament({
  name,
  src,
  width,
  height,
  className,
  active,
  delay = 0,
  origin = "50% 100%",
  mirror = false,
  flipY = false,
  rotate = 0,
  sway = 1.1,
  duration = 7.2,
  sizes = "200px",
}: OrnamentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });
  const reduce = useReducedMotion();
  const on = active ?? inView;

  const img = name ? ORN[name] : { src: src ?? "", w: width ?? 100, h: height ?? 100 };
  if (!img.src) return null;

  const hidden = { opacity: 0, scale: 0.92, y: 10 };
  const flips = `${mirror ? "scaleX(-1) " : ""}${flipY ? "scaleY(-1) " : ""}rotate(${rotate}deg)`;
  const clampedSway = Math.min(Math.abs(sway), 1.5);
  // Ornamen sisi kanan (mirror) berayun berlawanan fase agar simetris bak cermin.
  const angleKeyframes = mirror
    ? [clampedSway, -clampedSway, clampedSway]
    : [-clampedSway, clampedSway, -clampedSway];

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : hidden}
      animate={on || reduce ? { opacity: 1, scale: 1, y: 0 } : hidden}
      transition={{
        duration: 0.85,
        delay,
        ease: BLOOM_EASE,
      }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        animate={
          reduce || clampedSway === 0
            ? undefined
            : { rotate: angleKeyframes, scale: [1, 1.016, 1], y: [0, -2, 0] }
        }
        transition={{ duration, ease: "easeInOut", repeat: Infinity }}
      >
        <div style={{ transform: flips }}>
          <Image
            src={img.src}
            alt=""
            width={img.w}
            height={img.h}
            sizes={sizes}
            draggable={false}
            className="h-auto w-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
