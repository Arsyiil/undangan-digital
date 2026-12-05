"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { asset } from "@/lib/asset";

/** Potongan cat air dari papan suasana (scripts/botanicals.js), ukuran asli dalam px. */
const BOT = {
  "fern-a": [116, 202],
  "fern-b": [85, 168],
  "fern-c": [158, 266],
  frond: [122, 230],
  "jasmine-a": [78, 67],
  "jasmine-b": [101, 121],
  "lotus-a": [119, 110],
  "lotus-b": [139, 123],
  "lotus-bud": [100, 109],
  "lotus-c": [170, 142],
  "petal-a": [68, 68],
  "petal-b": [81, 57],
} as const;
type BotKey = keyof typeof BOT;

/**
 * Satu elemen rangkaian. Posisi (px) dari sudut kiri-bawah wadah 132×160.
 * layer 1 = daun/pakis, 2 = bunga utama (teratai), 3 = kuntum kecil & kelopak gugur.
 */
type Piece = { k: BotKey; w: number; x: number; y: number; rot?: number; layer: 1 | 2 | 3 };

const VARIANTS: Piece[][] = [
  [
    { k: "fern-c", w: 70, x: -14, y: 14, rot: -18, layer: 1 },
    { k: "frond", w: 56, x: 38, y: -8, rot: 54, layer: 1 },
    { k: "lotus-c", w: 92, x: -4, y: 0, layer: 2 },
    { k: "jasmine-a", w: 38, x: 80, y: 6, rot: 8, layer: 3 },
    { k: "petal-a", w: 22, x: 106, y: 54, rot: 24, layer: 3 },
  ],
  [
    { k: "fern-a", w: 62, x: -10, y: 16, rot: -12, layer: 1 },
    { k: "fern-b", w: 44, x: 54, y: -2, rot: 50, layer: 1 },
    { k: "lotus-b", w: 86, x: 0, y: 0, layer: 2 },
    { k: "jasmine-b", w: 42, x: 74, y: 24, rot: -6, layer: 3 },
    { k: "petal-b", w: 26, x: 100, y: 2, rot: -10, layer: 3 },
  ],
  [
    { k: "frond", w: 60, x: -16, y: 20, rot: -22, layer: 1 },
    { k: "fern-b", w: 44, x: 52, y: -4, rot: 58, layer: 1 },
    { k: "lotus-a", w: 82, x: 2, y: 0, layer: 2 },
    { k: "lotus-bud", w: 40, x: 76, y: 4, layer: 3 },
    { k: "petal-a", w: 20, x: 100, y: 52, rot: -18, layer: 3 },
  ],
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
/** Skala rangkaian (posisi & lebar di VARIANTS dikali ini). */
const SCALE = 0.86;
/** Jeda antar-elemen 150–300 ms: daun dulu, lalu bunga utama, disusul kuntum kecil. */
const LAYER_START = { 1: 0, 2: 0.45, 3: 0.72 } as const;
const IN_LAYER_GAP = 0.2;

/**
 * Rangkaian botani cat air (pakis, teratai, kamboja) di sudut bawah halaman, terselip di balik
 * pita ukir emas halaman berikutnya — tetap di tepi
 * agar teks inti terbaca sejak detik pertama. Muncul bertahap: transparan → semi → penuh,
 * durasi tenang ±1,2s dengan kurva ease-out; setelah itu pakis bergoyang pelan.
 */
export function BotanicalCorner({
  variant = 0,
  side = "left",
  className = "",
}: {
  variant?: number;
  side?: "left" | "right";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useReducedMotion();
  const pieces = VARIANTS[variant % VARIANTS.length];
  const seen: Record<number, number> = { 1: 0, 2: 0, 3: 0 };

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute bottom-3 h-36 w-[7.25rem] select-none ${side === "left" ? "left-1" : "right-1"} ${className}`}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
    >
      {pieces.map((p, i) => {
        const [iw, ih] = BOT[p.k];
        const rot = p.rot ?? 0;
        const delay = LAYER_START[p.layer] + IN_LAYER_GAP * seen[p.layer]++;
        // Pakis "membuka" dari pangkal, teratai mekar dari tengah, kelopak melayang turun
        const from =
          p.layer === 1
            ? { rotate: rot - 12, scale: 0.88, y: 6 }
            : p.layer === 2
              ? { rotate: rot, scale: 0.82, y: 10 }
              : { rotate: rot + 14, scale: 0.9, y: -12 };
        const to = { rotate: rot, scale: 1, y: 0 };
        const on = inView || reduce;

        return (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: p.x * SCALE,
              bottom: p.y * SCALE,
              width: p.w * SCALE,
              zIndex: p.layer === 2 ? 3 : p.layer === 3 ? 4 : 1,
              transformOrigin: p.layer === 1 ? "50% 100%" : "50% 60%",
            }}
            initial={reduce ? false : { opacity: 0, filter: "blur(4px)", ...from }}
            animate={
              on
                ? { opacity: [0, 0.5, 1], filter: "blur(0px)", ...to }
                : { opacity: 0, filter: "blur(4px)", ...from }
            }
            transition={{
              duration: 1.2,
              delay,
              ease: EASE_OUT,
              opacity: { duration: 1.2, delay, ease: EASE_OUT, times: [0, 0.4, 1] },
            }}
          >
            <motion.div
              style={{ transformOrigin: "50% 100%" }}
              animate={
                reduce || !on
                  ? undefined
                  : p.layer === 1
                    ? { rotate: [-1.4, 1.8, -1.4] }
                    : p.layer === 2
                      ? { rotate: [-1.4, 1.4, -1.4], scale: [1, 1.02, 1] }
                      : { rotate: [-2.0, 2.0, -2.0], y: [0, -2.5, 0] }
              }
              transition={{ duration: 6.5 + i * 0.7, delay: delay + 1.3, ease: "easeInOut", repeat: Infinity }}
            >
              <Image
                src={asset(`/ornaments/botanical/${p.k}.webp?v=1`)}
                alt=""
                width={iw}
                height={ih}
                draggable={false}
                className="h-auto w-full drop-shadow-[0_3px_5px_rgba(61,43,31,0.12)]"
              />
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
