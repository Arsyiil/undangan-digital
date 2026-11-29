"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { ORN } from "@/config/ornaments";
import { asset } from "@/lib/asset";
import type { PalembangBackgroundKey } from "@/config/wedding.config";
import { useWedding } from "@/context/WeddingContext";

interface ToneSpec {
  base: string;
  washTop: string;
  washBottom: string;
  edgeFade: boolean;
  fadeTo: string;
  watermarkOpacity?: number;
  medallionOpacity: number;
  ornamentOpacity: number;
}

/**
 * 4 pilihan latar Adat Palembang (tiap gaya punya pasangan halaman `cream` & `red`
 * agar ritme terang/aksen tetap terjaga dan menyatu mulus tanpa batas keras).
 */
const PRESETS: Record<PalembangBackgroundKey, Record<"cream" | "red", ToneSpec>> = {
  /** 1. Songket Gading (bawaan): gading hangat + sapuan sampanye + sutra mawar. */
  songketGading: {
    cream: {
      base: "#FAF6F0",
      washTop: "radial-gradient(ellipse 95% 42% at 50% 0%, rgba(230, 213, 193, 0.38) 0%, transparent 72%)",
      washBottom: "radial-gradient(ellipse 95% 42% at 50% 100%, rgba(230, 213, 193, 0.34) 0%, transparent 72%)",
      edgeFade: false,
      fadeTo: "#FAF6F0",
      medallionOpacity: 0.14,
      ornamentOpacity: 0.82,
    },
    red: {
      base: "#F5E7DF",
      washTop:
        "radial-gradient(ellipse 95% 46% at 50% 0%, rgba(122, 46, 46, 0.13) 0%, rgba(197, 160, 89, 0.08) 45%, transparent 76%)",
      washBottom:
        "radial-gradient(ellipse 95% 46% at 50% 100%, rgba(122, 46, 46, 0.13) 0%, rgba(197, 160, 89, 0.08) 45%, transparent 76%)",
      edgeFade: true,
      fadeTo: "#FAF6F0",
      medallionOpacity: 0.16,
      ornamentOpacity: 0.86,
    },
  },

  /** 2. Rumah Limas Kencana: perkamen kayu tembesu hangat + pendar emas kencana. */
  limasKencana: {
    cream: {
      base: "#F4E9D9",
      washTop:
        "radial-gradient(ellipse 90% 44% at 50% 0%, rgba(197, 160, 89, 0.2) 0%, rgba(212, 184, 144, 0.16) 45%, transparent 75%)",
      washBottom:
        "radial-gradient(ellipse 90% 44% at 50% 100%, rgba(197, 160, 89, 0.18) 0%, rgba(164, 117, 81, 0.12) 45%, transparent 75%)",
      edgeFade: false,
      fadeTo: "#F4E9D9",
      watermarkOpacity: 0.045,
      medallionOpacity: 0.17,
      ornamentOpacity: 0.88,
    },
    red: {
      base: "#EAD8C2",
      washTop:
        "radial-gradient(ellipse 92% 46% at 50% 0%, rgba(122, 46, 46, 0.14) 0%, rgba(197, 160, 89, 0.16) 48%, transparent 76%)",
      washBottom:
        "radial-gradient(ellipse 92% 46% at 50% 100%, rgba(122, 46, 46, 0.14) 0%, rgba(197, 160, 89, 0.16) 48%, transparent 76%)",
      edgeFade: true,
      fadeTo: "#F4E9D9",
      watermarkOpacity: 0.05,
      medallionOpacity: 0.18,
      ornamentOpacity: 0.9,
    },
  },

  /** 3. Lakuer Kesumba: sutra mawar-terakota hangat terinspirasi ukiran lakuer Palembang. */
  lakuerKesumba: {
    cream: {
      base: "#F7EAE4",
      washTop:
        "radial-gradient(ellipse 95% 44% at 50% 0%, rgba(122, 46, 46, 0.12) 0%, rgba(230, 213, 193, 0.25) 48%, transparent 75%)",
      washBottom:
        "radial-gradient(ellipse 95% 44% at 50% 100%, rgba(122, 46, 46, 0.11) 0%, rgba(230, 213, 193, 0.22) 48%, transparent 75%)",
      edgeFade: false,
      fadeTo: "#F7EAE4",
      watermarkOpacity: 0.048,
      medallionOpacity: 0.16,
      ornamentOpacity: 0.88,
    },
    red: {
      base: "#EED5CA",
      washTop:
        "radial-gradient(ellipse 95% 48% at 50% 0%, rgba(122, 46, 46, 0.18) 0%, rgba(197, 160, 89, 0.12) 46%, transparent 78%)",
      washBottom:
        "radial-gradient(ellipse 95% 48% at 50% 100%, rgba(122, 46, 46, 0.18) 0%, rgba(197, 160, 89, 0.12) 46%, transparent 78%)",
      edgeFade: true,
      fadeTo: "#F7EAE4",
      watermarkOpacity: 0.055,
      medallionOpacity: 0.19,
      ornamentOpacity: 0.92,
    },
  },

  /** 4. Songket Malam: beludru marun keraton Palembang dengan benang emas menyala. */
  songketMalam: {
    cream: {
      base: "#591D20",
      washTop:
        "radial-gradient(ellipse 95% 45% at 50% 0%, rgba(197, 160, 89, 0.18) 0%, rgba(40, 10, 12, 0.35) 60%, transparent 80%)",
      washBottom:
        "radial-gradient(ellipse 95% 45% at 50% 100%, rgba(197, 160, 89, 0.15) 0%, rgba(40, 10, 12, 0.35) 60%, transparent 80%)",
      edgeFade: false,
      fadeTo: "#591D20",
      medallionOpacity: 0.22,
      ornamentOpacity: 0.92,
    },
    red: {
      base: "#4A1619",
      washTop:
        "radial-gradient(ellipse 90% 48% at 50% 0%, rgba(216, 180, 103, 0.22) 0%, rgba(30, 8, 10, 0.4) 62%, transparent 82%)",
      washBottom:
        "radial-gradient(ellipse 90% 48% at 50% 100%, rgba(216, 180, 103, 0.22) 0%, rgba(30, 8, 10, 0.4) 62%, transparent 82%)",
      edgeFade: true,
      fadeTo: "#591D20",
      medallionOpacity: 0.25,
      ornamentOpacity: 0.95,
    },
  },
};

/**
 * Latar bertekstur milik klien (dipakai semua gaya terang; Songket Malam tetap marun polos):
 *  - cream: ubin damask gading — dipasang di <main> (lihat PAGE_TEXTURE) agar polanya
 *           menyambung mulus melewati halaman-halaman krem yang berurutan
 *  - white: damask putih mutiara
 *  - red:   ubin songket merah marun + teks gading (kelas .palembang-dark)
 * `songket-divider.webp`: pita ukir emas berlengkung songket di setiap pergantian warna halaman;
 * garis atas pitanya ada di 53.32% tinggi gambar (= batas halaman). Lihat scripts/page-backgrounds.js.
 */
export const PAGE_TEXTURE = {
  cream: { base: "#F8EBD4", tile: asset("/images/damask-cream.webp?v=1") },
  white: { base: "#FFFFFF", tile: asset("/images/damask-white.webp?v=1") },
  red: { base: "#5A1C17", tile: asset("/images/songket-red.webp?v=1") },
  size: "300px 300px",
  divider: { src: asset("/images/songket-divider.webp?v=1"), w: 1400, h: 347, line: 53.32 },
} as const;

export type PageTone = "cream" | "white" | "red";

/** Urutan "kepekatan" warna: lengkung pita menunjuk ke atas saat turun ke warna yang lebih pekat. */
const TONE_RANK: Record<PageTone, number> = { cream: 0, white: 1, red: 2 };

export type PageOrnamentVariant = "songket" | "cover" | "minimal";

const POP_SPRING = { type: "spring", stiffness: 185, damping: 18, mass: 0.9 } as const;
const BREATH_DURATION = 7.2;

function PopSongketPiece({
  src,
  w,
  h,
  show,
  delay,
  initialY = 0,
  initialScale = 0.86,
  targetOpacity = 0.82,
  origin = "50% 50%",
  mirror = false,
  flipY = false,
  sway = 0,
  className,
  sizes = "240px",
}: {
  src: string;
  w: number;
  h: number;
  show: boolean;
  delay: number;
  initialY?: number;
  initialScale?: number;
  targetOpacity?: number;
  origin?: string;
  mirror?: boolean;
  flipY?: boolean;
  sway?: number;
  className: string;
  sizes?: string;
}) {
  const reduce = useReducedMotion();
  const flips = `${mirror ? "scaleX(-1) " : ""}${flipY ? "scaleY(-1) " : ""}`;
  const angle = mirror ? [sway, -sway, sway] : [-sway, sway, -sway];

  return (
    <motion.div
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : { opacity: 0, scale: initialScale, y: initialY }}
      animate={show || reduce ? { opacity: targetOpacity, scale: 1, y: 0 } : { opacity: 0, scale: initialScale, y: initialY }}
      transition={{
        scale: { ...POP_SPRING, delay },
        y: { ...POP_SPRING, delay },
        opacity: { duration: 0.45, delay, ease: "easeOut" },
      }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        animate={reduce || sway === 0 ? undefined : { rotate: angle, scale: [1, 1.014, 1] }}
        transition={{ duration: BREATH_DURATION, ease: "easeInOut", repeat: Infinity }}
      >
        <div style={flips ? { transform: flips } : undefined}>
          <Image src={src} alt="" width={w} height={h} sizes={sizes} draggable={false} className="h-auto w-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Pita ukir emas di batas halaman: pitanya terbentang dari tengah ke kedua sisi, lengkung
 * songketnya meletup naik, lalu kilau emas sesekali menyapu ukirannya.
 */
function SongketDivider({ flip }: { flip: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const d = PAGE_TEXTURE.divider;
  const hidden = { clipPath: "inset(0% 50% 0% 50%)", opacity: 0, scaleY: 0.6 };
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
          clipPath: { duration: 1.15, ease: [0.65, 0, 0.35, 1] },
          opacity: { duration: 0.4 },
          scaleY: { type: "spring", stiffness: 210, damping: 12, delay: 0.25 },
        }}
      >
        <div className="relative" style={flip ? { transform: "scaleY(-1)" } : undefined}>
          <Image
            src={d.src}
            alt=""
            width={d.w}
            height={d.h}
            sizes="500px"
            draggable={false}
            className="h-auto w-full drop-shadow-[0_4px_8px_rgba(40,10,8,0.35)]"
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
  medallion = false,
  active,
  prev,
}: {
  children: ReactNode;
  tone?: PageTone;
  ornament?: PageOrnamentVariant;
  medallion?: boolean;
  active?: boolean;
  /** Warna halaman sebelumnya: bila berbeda, pita ukir emas dipasang di puncak halaman ini. */
  prev?: PageTone;
}) {
  const { backgroundStyle } = useWedding();
  const t = PRESETS[backgroundStyle][tone === "red" ? "red" : "cream"];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  const show = active ?? inView;

  const textured = backgroundStyle !== "songketMalam";
  const isRed = textured && tone === "red";
  const isWhite = textured && tone === "white";
  // Pita emas di setiap pergantian warna (milik halaman yang di bawah).
  const divider = textured && prev !== undefined && prev !== tone;
  const showSideGarlands = ornament === "songket" && !divider;
  // Krem: transparan, ubin damask-nya milik <main> agar menyambung antar-halaman.
  const pageStyle = !textured
    ? { backgroundColor: t.base }
    : isRed
      ? { backgroundColor: PAGE_TEXTURE.red.base, backgroundImage: `url(${PAGE_TEXTURE.red.tile})`, backgroundSize: PAGE_TEXTURE.size }
      : undefined;
  return (
    <div ref={ref} className={`relative isolate overflow-x-clip ${isRed ? "palembang-dark" : ""}`} style={pageStyle}>
      {divider && <SongketDivider flip={TONE_RANK[tone] < TONE_RANK[prev]} />}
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
            {/* Sapuan cat air halus dengan parallax ringan (hanya transform, <= 10px) */}
            <div
              data-bg-parallax
              className="absolute -inset-y-4 inset-x-0 will-change-transform"
              style={{
                backgroundImage: `${t.washTop}, ${t.washBottom}`,
              }}
            />

            {/* Tanda air anyaman Songket Palembang (lepus + melati) */}
            <div
              className="songket-watermark absolute inset-0"
              style={t.watermarkOpacity ? { opacity: t.watermarkOpacity } : undefined}
            />
          </>
        )}

        {/* Medallion Bintang Songket samar di tengah halaman pilihan */}
        {medallion && (
          <div className="pointer-events-none absolute top-1/2 left-1/2 w-[17rem] -translate-x-1/2 -translate-y-1/2 sm:w-[20rem]">
            <PopSongketPiece
              src={ORN.songketMedallion.src}
              w={ORN.songketMedallion.w}
              h={ORN.songketMedallion.h}
              show={show}
              delay={0.08}
              initialScale={0.84}
              targetOpacity={t.medallionOpacity}
              className="w-full"
              sizes="320px"
            />
          </div>
        )}

        {/* Ornamen sudut Songket & Sulur Lakuer kiri-kanan (simetris & seirama) */}
        {showSideGarlands && (
          <>
            <PopSongketPiece
              src={ORN.songketSideGarland.src}
              w={ORN.songketSideGarland.w}
              h={ORN.songketSideGarland.h}
              show={show}
              delay={0.1}
              initialScale={0.84}
              targetOpacity={t.ornamentOpacity * 0.88}
              origin="0% 0%"
              sway={0.75}
              className="absolute top-2 left-0 w-[18%] max-w-[5.2rem]"
              sizes="120px"
            />
            <PopSongketPiece
              src={ORN.songketSideGarland.src}
              w={ORN.songketSideGarland.w}
              h={ORN.songketSideGarland.h}
              show={show}
              delay={0.1}
              initialScale={0.84}
              targetOpacity={t.ornamentOpacity * 0.88}
              origin="100% 0%"
              mirror
              sway={0.75}
              className="absolute top-2 right-0 w-[18%] max-w-[5.2rem]"
              sizes="120px"
            />
          </>
        )}

        {/* Peralihan lembut ke warna dasar agar antar-halaman menyatu tanpa batas keras */}
        {t.edgeFade && !textured && (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${t.fadeTo} 0%, transparent 7%, transparent 93%, ${t.fadeTo} 100%)`,
            }}
          />
        )}
      </div>
      {/* Pembungkus untuk transisi halaman (InvitationContent): masuk = naik & terang, keluar = memudar */}
      <div data-page-out>
        <div data-page-in>{children}</div>
      </div>
    </div>
  );
}
