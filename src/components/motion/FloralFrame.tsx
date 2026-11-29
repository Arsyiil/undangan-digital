"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { ORN, type OrnamentKey } from "@/config/ornaments";
import { useWedding } from "@/context/WeddingContext";

/**
 * Buket bunga cat air ASLI di kaki foto berlengkung: dua buket bercermin di sudut bawah
 * (peoni burgundi, kuntum merah muda, daun mengipas) + simpul peoni kecil di tengah.
 * Setiap tangkai "pop" keluar dari pangkalnya bergantian dengan pantulan pegas,
 * lalu bergoyang pelan masing-masing dengan iramanya sendiri.
 * Muncul hanya bila config.photoFrameFlorals tidak null.
 */
type Stem = { name: OrnamentKey; left: string; bottom: string; w: string; rot: number; z?: number };

/** Buket sudut kiri bawah (sudut kanan = cermin). Posisi dalam % kotak buket. */
const CORNER: Stem[] = [
  { name: "leafA", left: "-4%", bottom: "20%", w: "40%", rot: -58 },
  { name: "leafC", left: "46%", bottom: "26%", w: "30%", rot: 48 },
  { name: "sprigPink", left: "8%", bottom: "26%", w: "38%", rot: -24 },
  { name: "flowersPink", left: "42%", bottom: "8%", w: "36%", rot: 30 },
  { name: "peonyBuds", left: "18%", bottom: "0%", w: "46%", rot: -6, z: 2 },
];

/** Simpul tengah di bawah lengkung foto. */
const CENTER: Stem[] = [
  { name: "leafB", left: "4%", bottom: "6%", w: "30%", rot: -72 },
  { name: "leafB", left: "66%", bottom: "6%", w: "30%", rot: 72 },
  { name: "flowersPink", left: "22%", bottom: "4%", w: "26%", rot: -26 },
  { name: "sprigPink", left: "52%", bottom: "4%", w: "26%", rot: 26 },
  { name: "peonyBuds", left: "32%", bottom: "0%", w: "36%", rot: 0, z: 2 },
];

const POP = { type: "spring", stiffness: 300, damping: 12, mass: 0.75 } as const;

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
          const d = delay + i * 0.11;
          return (
            <motion.div
              key={`${s.name}-${i}`}
              className="absolute"
              style={{ left: s.left, bottom: s.bottom, width: s.w, zIndex: s.z ?? 1, transformOrigin: "50% 100%" }}
              initial={reduce ? false : { scale: 0, rotate: s.rot * 0.4, opacity: 0 }}
              animate={on || reduce ? { scale: 1, rotate: s.rot, opacity: 1 } : { scale: 0, rotate: s.rot * 0.4, opacity: 0 }}
              transition={{ ...POP, delay: d, opacity: { duration: 0.18, delay: d } }}
            >
              {/* Goyangan dari pangkal tangkai, tiap tangkai beda irama agar terasa hidup */}
              <motion.div
                style={{ transformOrigin: "50% 100%" }}
                animate={reduce ? undefined : { rotate: [-2.2, 2.2, -2.2], scale: [1, 1.03, 1] }}
                transition={{ duration: 3.6 + (i % 3) * 0.9, ease: "easeInOut", repeat: Infinity, delay: d + 0.6 }}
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
  const on = useInView(ref, { once: true, amount: 0.3 });

  if (!config.photoFrameFlorals) return <>{children}</>;

  return (
    <div ref={ref} className="relative">
      {children}
      <Bouquet stems={CORNER} on={on} delay={0.15} mirror={mirror} className="-bottom-[9%] -left-[17%] z-10 aspect-square w-[54%]" />
      <Bouquet stems={CORNER} on={on} delay={0.3} mirror={!mirror} className="-right-[17%] -bottom-[9%] z-10 aspect-square w-[54%]" />
      <Bouquet stems={CENTER} on={on} delay={0.55} className="-bottom-[8%] left-1/2 z-10 aspect-[2/1] w-[52%] -translate-x-1/2" />
    </div>
  );
}
