"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { SongketCornerGarland } from "@/components/motion/StaggeredPalembangOrnaments";
import { BotanicalCorner } from "@/components/motion/BotanicalCorner";
import { asset } from "@/lib/asset";
import type { PalembangBackgroundKey } from "@/config/wedding.config";
import { useWedding } from "@/context/WeddingContext";

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

interface ToneSpec {
  base: string;
  washTop: string;
  washBottom: string;
  edgeFade: boolean;
  fadeTo: string;
  watermarkOpacity?: number;
  ornamentOpacity: number;
}

/**
 * 4 pilihan latar Adat Palembang: ornamen animasi dibatasi di tepi & sudut
 * agar teks inti (nama mempelai, tanggal akad/resepsi) terbaca jelas sejak detik pertama.
 */
const PRESETS: Record<PalembangBackgroundKey, Record<"cream" | "red", ToneSpec>> = {
  songketGading: {
    cream: {
      base: "#FAF6F0",
      washTop: "radial-gradient(ellipse 95% 38% at 50% 0%, rgba(230, 213, 193, 0.38) 0%, transparent 72%)",
      washBottom: "radial-gradient(ellipse 95% 38% at 50% 100%, rgba(230, 213, 193, 0.34) 0%, transparent 72%)",
      edgeFade: false,
      fadeTo: "#FAF6F0",
      ornamentOpacity: 0.82,
    },
    red: {
      base: "#F5E7DF",
      washTop:
        "radial-gradient(ellipse 95% 40% at 50% 0%, rgba(122, 46, 46, 0.13) 0%, rgba(197, 160, 89, 0.08) 45%, transparent 76%)",
      washBottom:
        "radial-gradient(ellipse 95% 40% at 50% 100%, rgba(122, 46, 46, 0.13) 0%, rgba(197, 160, 89, 0.08) 45%, transparent 76%)",
      edgeFade: true,
      fadeTo: "#FAF6F0",
      ornamentOpacity: 0.86,
    },
  },
  limasKencana: {
    cream: {
      base: "#F4E9D9",
      washTop:
        "radial-gradient(ellipse 90% 40% at 50% 0%, rgba(197, 160, 89, 0.2) 0%, rgba(212, 184, 144, 0.16) 45%, transparent 75%)",
      washBottom:
        "radial-gradient(ellipse 90% 40% at 50% 100%, rgba(197, 160, 89, 0.18) 0%, rgba(164, 117, 81, 0.12) 45%, transparent 75%)",
      edgeFade: false,
      fadeTo: "#F4E9D9",
      watermarkOpacity: 0.045,
      ornamentOpacity: 0.88,
    },
    red: {
      base: "#EAD8C2",
      washTop:
        "radial-gradient(ellipse 92% 40% at 50% 0%, rgba(122, 46, 46, 0.14) 0%, rgba(197, 160, 89, 0.16) 48%, transparent 76%)",
      washBottom:
        "radial-gradient(ellipse 92% 40% at 50% 100%, rgba(122, 46, 46, 0.14) 0%, rgba(197, 160, 89, 0.16) 48%, transparent 76%)",
      edgeFade: true,
      fadeTo: "#F4E9D9",
      watermarkOpacity: 0.05,
      ornamentOpacity: 0.9,
    },
  },
  lakuerKesumba: {
    cream: {
      base: "#F7EAE4",
      washTop:
        "radial-gradient(ellipse 95% 40% at 50% 0%, rgba(122, 46, 46, 0.12) 0%, rgba(230, 213, 193, 0.25) 48%, transparent 75%)",
      washBottom:
        "radial-gradient(ellipse 95% 40% at 50% 100%, rgba(122, 46, 46, 0.11) 0%, rgba(230, 213, 193, 0.22) 48%, transparent 75%)",
      edgeFade: false,
      fadeTo: "#F7EAE4",
      watermarkOpacity: 0.048,
      ornamentOpacity: 0.88,
    },
    red: {
      base: "#EED5CA",
      washTop:
        "radial-gradient(ellipse 95% 42% at 50% 0%, rgba(122, 46, 46, 0.18) 0%, rgba(197, 160, 89, 0.12) 46%, transparent 78%)",
      washBottom:
        "radial-gradient(ellipse 95% 42% at 50% 100%, rgba(122, 46, 46, 0.18) 0%, rgba(197, 160, 89, 0.12) 46%, transparent 78%)",
      edgeFade: true,
      fadeTo: "#F7EAE4",
      watermarkOpacity: 0.055,
      ornamentOpacity: 0.92,
    },
  },
  songketMalam: {
    cream: {
      base: "#591D20",
      washTop:
        "radial-gradient(ellipse 95% 40% at 50% 0%, rgba(197, 160, 89, 0.18) 0%, rgba(40, 10, 12, 0.35) 60%, transparent 80%)",
      washBottom:
        "radial-gradient(ellipse 95% 40% at 50% 100%, rgba(197, 160, 89, 0.15) 0%, rgba(40, 10, 12, 0.35) 60%, transparent 80%)",
      edgeFade: false,
      fadeTo: "#591D20",
      ornamentOpacity: 0.92,
    },
    red: {
      base: "#4A1619",
      washTop:
        "radial-gradient(ellipse 90% 42% at 50% 0%, rgba(216, 180, 103, 0.22) 0%, rgba(30, 8, 10, 0.4) 62%, transparent 82%)",
      washBottom:
        "radial-gradient(ellipse 90% 42% at 50% 100%, rgba(216, 180, 103, 0.22) 0%, rgba(30, 8, 10, 0.4) 62%, transparent 82%)",
      edgeFade: true,
      fadeTo: "#591D20",
      ornamentOpacity: 0.95,
    },
  },
};

export const PAGE_TEXTURE = {
  cream: { base: "#F8EBD4", tile: asset("/images/damask-cream.webp?v=1") },
  white: { base: "#FFFFFF", tile: asset("/images/damask-white.webp?v=1") },
  red: { base: "#5A1C17", tile: asset("/images/songket-red.webp?v=1") },
  size: "300px 300px",
  divider: {
    src: asset("/images/songket-divider.webp?v=1"),
    /** Siluet pita + celah ukirannya (scripts/divider-holes.cjs). */
    holes: asset("/images/songket-divider-holes.png?v=1"),
    w: 1400,
    h: 347,
    line: 53.32,
  },
} as const;

export type PageTone = "cream" | "white" | "red";

const TONE_RANK: Record<PageTone, number> = { cream: 0, white: 1, red: 2 };

export type PageOrnamentVariant = "songket" | "cover" | "minimal";

/**
 * Pita ukir emas di batas halaman: muncul tenang dengan kurva ease-out (1.15s)
 * di area tepi pergantian halaman, lalu kilau emas menyapu perlahan.
 * `backing`: tekstur pengisi celah ukiran pita — dipakai bila pita menumpang di halaman
 * putih, agar putihnya tidak tembus di sela ukiran emas.
 */
function SongketDivider({ flip, backing }: { flip: boolean; backing?: PageTone }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const d = PAGE_TEXTURE.divider;
  const hidden = { clipPath: "inset(0% 50% 0% 50%)", opacity: 0, scaleY: 0.92 };

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-10 select-none"
      style={{ transform: `translateY(-${flip ? 100 - d.line : d.line}%)` }}
    >
      <motion.div
        style={{ transformOrigin: `50% ${flip ? 100 - d.line : d.line}%` }}
        initial={reduce ? false : hidden}
        animate={inView || reduce ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scaleY: 1 } : hidden}
        transition={{
          clipPath: { duration: 1.15, ease: CALM_EASE },
          opacity: { duration: 0.85, ease: CALM_EASE },
          scaleY: { duration: 1.05, delay: 0.15, ease: CALM_EASE },
        }}
      >
        <div className="relative" style={flip ? { transform: "scaleY(-1)" } : undefined}>
          {backing && (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: PAGE_TEXTURE[backing].base,
                backgroundImage: `url(${PAGE_TEXTURE[backing].tile})`,
                backgroundSize: PAGE_TEXTURE.size,
                WebkitMaskImage: `url(${d.holes})`,
                maskImage: `url(${d.holes})`,
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
                maskMode: "luminance",
              }}
            />
          )}
          <Image
            src={d.src}
            alt=""
            width={d.w}
            height={d.h}
            sizes="500px"
            draggable={false}
            className="relative h-auto w-full drop-shadow-[0_2px_3px_rgba(40,10,8,0.28)]"
          />
          <div
            className="frame-glint absolute inset-0"
            style={{ WebkitMaskImage: `url(${d.src})`, maskImage: `url(${d.src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}
          />
        </div>
      </motion.div>
    </div>
  );
}

export function CreamPage({
  children,
  tone = "cream",
  ornament = "songket",
  medallion: _medallion = false,
  active,
  prev,
  index,
}: {
  children: ReactNode;
  tone?: PageTone;
  ornament?: PageOrnamentVariant;
  medallion?: boolean;
  active?: boolean;
  /** Warna halaman sebelumnya: bila berbeda, pita ukir emas dipasang di puncak halaman ini. */
  prev?: PageTone;
  /** Urutan halaman: menentukan sudut (kiri/kanan bergantian) & rangkaian botani di halaman terang. */
  index?: number;
}) {
  void _medallion;
  const { backgroundStyle } = useWedding();
  const t = PRESETS[backgroundStyle][tone === "red" ? "red" : "cream"];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  const show = active ?? inView;

  const textured = backgroundStyle !== "songketMalam";
  const isRed = textured && tone === "red";
  const isWhite = textured && tone === "white";
  const divider = textured && prev !== undefined && prev !== tone;
  /** Pita dibalik bila halaman ini lebih terang dari sebelumnya; pita menumpang di halaman yang lebih gelap. */
  const flip = divider && TONE_RANK[tone] < TONE_RANK[prev];
  const bandTone = flip ? prev : tone;
  const showSideGarlands = ornament === "songket" && !divider;
  const showBotanical = textured && tone !== "red" && ornament !== "cover" && index !== undefined;

  const pageStyle = !textured
    ? { backgroundColor: t.base }
    : isRed
      ? { backgroundColor: PAGE_TEXTURE.red.base, backgroundImage: `url(${PAGE_TEXTURE.red.tile})`, backgroundSize: PAGE_TEXTURE.size }
      : undefined;

  return (
    <div ref={ref} className={`relative isolate overflow-x-clip ${isRed ? "palembang-dark" : ""}`} style={pageStyle}>
      {divider && <SongketDivider flip={flip} backing={bandTone === "white" ? (flip ? tone : prev) : undefined} />}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {isWhite && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: PAGE_TEXTURE.white.base,
              backgroundImage: `url(${PAGE_TEXTURE.white.tile})`,
              backgroundSize: PAGE_TEXTURE.size,
            }}
          />
        )}
        {!textured && (
          <>
            <div
              data-bg-parallax
              className="absolute -inset-y-4 inset-x-0 will-change-transform"
              style={{
                backgroundImage: `${t.washTop}, ${t.washBottom}`,
              }}
            />
            <div
              className="songket-watermark absolute inset-0"
              style={t.watermarkOpacity ? { opacity: t.watermarkOpacity } : undefined}
            />
          </>
        )}

        {/* Sudut kiri & kanan saja: daun/sulur (0ms) -> bunga cina (220ms) -> kuntum melati (440ms) */}
        {showSideGarlands && (
          <>
            <SongketCornerGarland
              show={show}
              baseDelay={0.12}
              opacity={t.ornamentOpacity * 0.88}
              className="absolute top-2 left-0 w-[18%] max-w-[5.2rem]"
            />
            <SongketCornerGarland
              show={show}
              mirror
              baseDelay={0.12}
              opacity={t.ornamentOpacity * 0.88}
              className="absolute top-2 right-0 w-[18%] max-w-[5.2rem]"
            />
          </>
        )}

        {/* Rangkaian cat air di sudut bawah: pakis -> teratai -> kuntum & kelopak */}
        {showBotanical && <BotanicalCorner variant={Math.floor(index / 2)} side={index % 2 ? "right" : "left"} />}

        {t.edgeFade && !textured && (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${t.fadeTo} 0%, transparent 7%, transparent 93%, ${t.fadeTo} 100%)`,
            }}
          />
        )}
      </div>
      <div data-page-out>
        <div data-page-in>{children}</div>
      </div>
    </div>
  );
}
