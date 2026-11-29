"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";

export interface OrnamentProps {
  /** Kunci ornamen dari config/ornaments.ts, atau gambar bebas lewat src/width/height. */
  name?: OrnamentKey;
  src?: string;
  width?: number;
  height?: number;
  /** Posisi & ukuran (kelas Tailwind), mis. "absolute -top-2 -left-2 w-28". */
  className: string;
  /** Dipicu dari luar; bila kosong, ornamen memantau dirinya sendiri (pop setiap masuk layar). */
  active?: boolean;
  delay?: number;
  /** Titik tumpu pop & goyangan (pangkal ornamen). */
  origin?: string;
  mirror?: boolean;
  flipY?: boolean;
  rotate?: number;
  /** Amplitudo (derajat) & lama goyangan — beda tiap ornamen agar tidak seirama. */
  sway?: number;
  duration?: number;
  sizes?: string;
}

/** Ornamen gambar: pop up memantul saat terlihat, lalu bergoyang & "bernapas" perlahan. */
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
  sway = 2,
  duration = 5.5,
  sizes = "200px",
}: OrnamentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  const reduce = useReducedMotion();
  const on = active ?? inView;

  const img = name ? ORN[name] : { src: src ?? "", w: width ?? 100, h: height ?? 100 };
  if (!img.src) return null;

  const hidden = { opacity: 0, scale: 0.35, y: 18 };
  const flips = `${mirror ? "scaleX(-1) " : ""}${flipY ? "scaleY(-1) " : ""}rotate(${rotate}deg)`;

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : hidden}
      animate={on || reduce ? { opacity: 1, scale: 1, y: 0 } : hidden}
      transition={{
        scale: { type: "spring", stiffness: 210, damping: 12, mass: 0.85, delay },
        y: { type: "spring", stiffness: 170, damping: 16, delay },
        opacity: { duration: 0.4, delay },
      }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        animate={reduce ? undefined : { rotate: [-sway, sway, -sway], scale: [1, 1.035, 1], y: [0, -3, 0] }}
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
            className="h-auto w-full drop-shadow-[0_8px_12px_rgba(80,20,25,0.16)]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
