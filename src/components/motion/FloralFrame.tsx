"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";
import { useWedding } from "@/context/WeddingContext";

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Buket bunga cat air di sudut/kaki bingkai foto dengan kemunculan bertahap:
 *  - layer 0 (daun/ranting): +0 ms (durasi 0.95s ease-out)
 *  - layer 1 (bunga utama): +220 ms (durasi 1.1s ease-out)
 *  - layer 2 (kuntum kecil): +440 ms (durasi 1.0s ease-out)
 */
type Stem = { name: OrnamentKey; left: string; bottom: string; w: string; rot: number; layer: 0 | 1 | 2; z?: number };

const CORNER: Stem[] = [
  { name: "leafA", left: "-4%", bottom: "20%", w: "40%", rot: -58, layer: 0 },
  { name: "leafC", left: "46%", bottom: "26%", w: "30%", rot: 48, layer: 0 },
  { name: "peonyBuds", left: "18%", bottom: "0%", w: "46%", rot: -6, layer: 1, z: 2 },
  { name: "sprigPink", left: "8%", bottom: "26%", w: "38%", rot: -24, layer: 2 },
  { name: "flowersPink", left: "42%", bottom: "8%", w: "36%", rot: 30, layer: 2 },
];

const CENTER: Stem[] = [
  { name: "leafB", left: "4%", bottom: "6%", w: "30%", rot: -72, layer: 0 },
  { name: "leafB", left: "66%", bottom: "6%", w: "30%", rot: 72, layer: 0 },
  { name: "peonyBuds", left: "32%", bottom: "0%", w: "36%", rot: 0, layer: 1, z: 2 },
  { name: "flowersPink", left: "22%", bottom: "4%", w: "26%", rot: -26, layer: 2 },
  { name: "sprigPink", left: "52%", bottom: "4%", w: "26%", rot: 26, layer: 2 },
];

const LAYER_DELAY = [0, 0.22, 0.44] as const;
const LAYER_DUR = [0.95, 1.1, 1.0] as const;

function Bouquet({
  stems,
  on,
  delay,
  className,
  mirror = false,
}: {
  stems: Stem[];
  on: boolean;
  delay: number;
  className: string;
  mirror?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className={`pointer-events-none absolute select-none ${className}`}>
      <div className="relative size-full" style={mirror ? { transform: "scaleX(-1)" } : undefined}>
        {stems.map((s, i) => {
          const o = ORN[s.name];
          const d = delay + LAYER_DELAY[s.layer];
          const dur = LAYER_DUR[s.layer];
          return (
            <motion.div
              key={`${s.name}-${i}`}
              className="absolute will-change-transform"
              style={{ left: s.left, bottom: s.bottom, width: s.w, zIndex: s.z ?? 1, transformOrigin: "50% 100%" }}
              initial={reduce ? false : { scale: 0.9, rotate: s.rot * 0.75, opacity: 0 }}
              animate={on || reduce ? { scale: 1, rotate: s.rot, opacity: 1 } : { scale: 0.9, rotate: s.rot * 0.75, opacity: 0 }}
              transition={{ duration: dur, delay: d, ease: CALM_EASE }}
            >
              <motion.div
                style={{ transformOrigin: "50% 100%" }}
                animate={reduce ? undefined : { rotate: [-1.4, 1.4, -1.4], scale: [1, 1.015, 1] }}
                transition={{ duration: 7.2, ease: "easeInOut", repeat: Infinity, delay: d + 0.6 }}
              >
                <Image
                  src={o.src}
                  alt=""
                  width={o.w}
                  height={o.h}
                  sizes="120px"
                  draggable={false}
                  className="h-auto w-full drop-shadow-[0_4px_5px_rgba(61,43,31,0.16)]"
                />
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function FloralFrame({ children, mirror = false }: { children: ReactNode; mirror?: boolean }) {
  const { config } = useWedding();
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, amount: 0.25 });

  if (!config.photoFrameFlorals) return <>{children}</>;

  return (
    <div ref={ref} className="relative">
      {children}
      <Bouquet stems={CORNER} on={on} delay={0.12} mirror={mirror} className="-bottom-[9%] -left-[17%] z-10 aspect-square w-[54%]" />
      <Bouquet stems={CORNER} on={on} delay={0.28} mirror={!mirror} className="-right-[17%] -bottom-[9%] z-10 aspect-square w-[54%]" />
      <Bouquet stems={CENTER} on={on} delay={0.44} className="-bottom-[8%] left-1/2 z-10 aspect-[2/1] w-[52%] -translate-x-1/2" />
    </div>
  );
}
