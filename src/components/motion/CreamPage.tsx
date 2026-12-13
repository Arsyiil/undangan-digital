"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { SongketCornerGarland } from "@/components/motion/StaggeredPalembangOrnaments";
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
  /**
   * Bingkai lukisan 9:16 tiap warna halaman (scripts/page-frames.cjs) + warna bidang tengahnya.
   * Dipaku di layar selama halaman itu dibaca (lihat CreamPage).
   */
  frame: {
    cream: { src: asset("/images/page-frames/cream.webp?v=2"), paper: "#FAF5EF" },
    white: { src: asset("/images/page-frames/white.webp?v=2"), paper: "#F9F8F4" },
    red: { src: asset("/images/page-frames/red.webp?v=2"), paper: "#5A201A" },
  },
  /**
   * Bingkai yang sama dipisah (scripts/frame-flowers.cjs): kertas + pita songket (diam) dan
   * bunga transparan yang bergoyang di atasnya (lihat FrameFlowers).
   */
  frameSplit: {
    cream: { paper: asset("/images/page-frames/cream-paper.webp?v=1"), flowers: asset("/images/page-frames/cream-flowers.webp?v=1") },
    white: { paper: asset("/images/page-frames/white-paper.webp?v=1"), flowers: asset("/images/page-frames/white-flowers.webp?v=1") },
    red: { paper: asset("/images/page-frames/red-paper.webp?v=1"), flowers: asset("/images/page-frames/red-flowers.webp?v=1") },
  },
  /**
   * Barisan tumpal songket dari tepi atas tiap lukisan (scripts/painted-pieces.cjs), sudah
   * dibalik menghadap ke atas. `gap`: x celah antar-tumpal di lukisan sumber, tempat ubin
   * dipotong; dipakai menyelaraskan ubin dengan tumpal bingkai halaman di bawahnya.
   */
  songket: {
    tile: {
      cream: { src: asset("/images/painted/songket-cream.webp?v=2"), gap: 577 },
      white: { src: asset("/images/painted/songket-white.webp?v=2"), gap: 576 },
      red: { src: asset("/images/painted/songket-red.webp?v=2"), gap: 643 },
    },
    /** Tinggi ubin & ukuran lukisan sumber (px). */
    h: 135,
    srcW: 1512,
    srcH: 2688,
  },
} as const;

export type PageTone = "cream" | "white" | "red";

export type PageOrnamentVariant = "songket" | "cover" | "minimal";

/**
 * Pembatas halaman bergaya lukisan: barisan tumpal songket halaman sebelumnya, menghadap ke
 * atas, duduk tepat di atas garis batas. Bingkai halaman baru membawa tumpalnya sendiri yang
 * menggantung ke bawah dari garis yang sama, jadi keduanya bertemu pangkal-ke-pangkal seperti
 * tepi kain songket. Skalanya mengikuti bingkai (object-cover setinggi layar) dan ubinnya
 * diselaraskan dengan tumpal bingkai halaman baru. Muncul tenang dari tengah ke tepi.
 */
function SongketDivider({ from, to }: { from: PageTone; to: PageTone }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const s = PAGE_TEXTURE.songket;
  // Skala bingkai = max(lebar/srcW, tinggi layar/srcH) → tinggi pita dalam skala yang sama.
  const band = `max(calc(100cqw * ${s.h / s.srcW}), calc(100svh * ${s.h / s.srcH}))`;
  // Pangkal ubin di celah tumpal bingkai halaman baru, relatif ke tengah bingkai.
  const phase = `calc(50cqw + ${band} * ${(s.tile[to].gap - s.srcW / 2) / s.h})`;
  const hidden = { clipPath: "inset(0% 50% 0% 50%)", opacity: 0 };

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-10 -translate-y-full select-none [container-type:inline-size]"
    >
      <motion.div
        initial={reduce ? false : hidden}
        animate={inView || reduce ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : hidden}
        transition={{ clipPath: { duration: 1.15, ease: CALM_EASE }, opacity: { duration: 0.85, ease: CALM_EASE } }}
        style={{
          height: band,
          backgroundImage: `url(${s.tile[from].src})`,
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 100%",
          backgroundPositionX: phase,
          // Tepi atas (kertas di atas bunga tumpal) melebur ke halaman sebelumnya.
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 14%)",
          maskImage: "linear-gradient(to bottom, transparent, #000 14%)",
        }}
      />
    </div>
  );
}

/**
 * Bunga bingkai lukisan bergoyang pelan dari keempat sudutnya. Tiap sudut hanya menggambar
 * 60% × 60% bingkai (hemat memori di ponsel) dan memudar di sambungan tengah. Arah ayunnya
 * dicerminkan (kiri-atas & kanan-bawah searah, dua lainnya berlawanan) dan serempak, sehingga
 * sulur yang melintasi sambungan (bingkai marun) bergerak seiring tanpa tampak terputus.
 */
const FLOWER_CORNERS = [
  { pos: "top-0 left-0", inner: "top-0 left-0", origin: "0% 0%", dir: 1, fade: ["to right", "to bottom"] },
  { pos: "top-0 right-0", inner: "top-0 right-0", origin: "100% 0%", dir: -1, fade: ["to left", "to bottom"] },
  { pos: "bottom-0 left-0", inner: "bottom-0 left-0", origin: "0% 100%", dir: -1, fade: ["to right", "to top"] },
  { pos: "bottom-0 right-0", inner: "bottom-0 right-0", origin: "100% 100%", dir: 1, fade: ["to left", "to top"] },
] as const;
const FLOWER_SWAY = 0.8;
const FLOWER_SWAY_SECONDS = 7;

function FrameFlowers({ src }: { src: string }) {
  return (
    <>
      {FLOWER_CORNERS.map((c) => {
        // Pudar di 40–60% bingkai = 67–100% potongan selebar 60%.
        const mask = c.fade.map((dir) => `linear-gradient(${dir}, #000 66.7%, transparent 100%)`).join(", ");
        return (
          <div
            key={c.origin}
            // overflow-hidden: gambar di dalamnya seukuran bingkai penuh (166,7%) dan tanpa ini
            // lapisan GPU tiap sudut (dan lapisan mask-nya) ikut seukuran layar penuh di Safari:
            // ±8 lapisan layar penuh per halaman. Tepinya sudah transparan oleh mask, jadi
            // pemotongan ini tidak terlihat.
            className={`limas-sway absolute ${c.pos} h-[60%] w-[60%] overflow-hidden`}
            style={
              {
                transformOrigin: c.origin,
                animationDuration: `${FLOWER_SWAY_SECONDS}s`,
                "--sway": `${c.dir * FLOWER_SWAY}deg`,
                WebkitMaskImage: mask,
                maskImage: mask,
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
              } as CSSProperties
            }
          >
            {/* Gambar seukuran bingkai penuh, ditambatkan ke sudutnya agar sejajar dengan kertas */}
            <div className={`absolute ${c.inner} h-[166.667%] w-[166.667%]`}>
              <Image src={src} alt="" fill sizes="(max-width: 500px) 100vw, 500px" draggable={false} className="object-cover" />
            </div>
          </div>
        );
      })}
    </>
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
  // Bunga bingkai hanya digambar & bergoyang selama halaman ini (hampir) terlihat.
  const nearView = useInView(ref, { margin: "200px 0px" });
  // Bingkai lukisan (lapisan sticky setinggi layar) hanya dipasang untuk halaman yang terlihat
  // atau berjarak ≤ 1 layar. Memasang ke-14 bingkai sekaligus menghabiskan memori Safari iOS.
  // Di luar jangkauan itu halaman cukup berwarna dasar kertas yang sama (pageStyle).
  const frameView = useInView(ref, { margin: "100% 0px" });
  const show = active ?? inView;

  const textured = backgroundStyle !== "songketMalam";
  const isRed = textured && tone === "red";
  const divider = textured && prev !== undefined && prev !== tone;
  // Bingkai lukisan sudah membawa dedaunan & bunga di sudut, jadi untaian sudut lama hanya
  // untuk gaya latar tanpa bingkai.
  const showSideGarlands = !textured && ornament === "songket" && !divider;
  const frame = PAGE_TEXTURE.frame[tone];
  const frameSplit = PAGE_TEXTURE.frameSplit[tone];

  const pageStyle = !textured ? { backgroundColor: t.base } : { backgroundColor: frame.paper };

  return (
    <div ref={ref} className={`relative isolate overflow-x-clip ${isRed ? "palembang-dark" : ""}`} style={pageStyle}>
      {divider && <SongketDivider from={prev} to={tone} />}
      {/* Terang ↔ marun: garis pertemuan dua pita songket dilebur dengan gradasi warna tengah */}
      {divider && (prev === "red") !== (tone === "red") && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-8 z-[11] h-16"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, color-mix(in srgb, ${PAGE_TEXTURE.frame[prev].paper} 55%, ${frame.paper}) 50%, transparent 100%)`,
            opacity: 0.8,
          }}
        />
      )}
      {/* Bingkai lukisan dipaku di layar selama halaman ini dibaca (sticky), lalu ikut tergulir
          keluar bersama halamannya; halaman berikutnya membawa bingkainya sendiri. overflow-clip
          (bukan hidden) agar sticky tetap bekerja. */}
      {textured && (frameView || index === 0) && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
          <div className="sticky top-0 h-svh w-full">
            <div className="relative h-full w-full">
              <Image
                src={frameSplit.paper}
                alt=""
                fill
                sizes="(max-width: 500px) 100vw, 500px"
                draggable={false}
                priority={index === 0}
                className="object-cover"
              />
              {nearView && <FrameFlowers src={frameSplit.flowers} />}
            </div>
          </div>
        </div>
      )}
      {/* Pita songket di tepi atas bingkai digambar ulang DI DEPAN isi halaman, jadi foto & teks
          masuk ke balik pita saat digulir (bukan menimpanya). Gambarnya sama persis dengan kertas
          di belakang (kotak setinggi layar, object-cover di tengah), hanya dipotong setinggi pita:
          pita = 6% tinggi gambar (diukur dari page-frames/*-paper.webp), tinggi gambar =
          max(tinggi layar, lebar × 16/9), dikurangi bagian atas yang terpotong object-cover.
          Halaman pertama dikecualikan: garis emas panelnya memang duduk di atas pita. */}
      {textured && index !== 0 && frameView && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-clip [container-type:inline-size]">
          <div
            className="sticky top-0 w-full overflow-hidden"
            style={{ height: "max(0px, calc(max(100svh, 177.78cqw) * 0.06 - (max(100svh, 177.78cqw) - 100svh) / 2))" }}
          >
            <div className="absolute inset-x-0 top-0 h-svh">
              <Image src={frameSplit.paper} alt="" fill sizes="(max-width: 500px) 100vw, 500px" draggable={false} className="object-cover" />
            </div>
          </div>
        </div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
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
        <div data-page-in>
          {textured ? (
            // Panel berbingkai emas ganda di atas lukisan, tanpa isian: bunga di sudut bingkai
            // lukisan tetap terlihat utuh (tidak tertutup panel).
            // Jarak pakai padding (bukan margin) agar tak "bocor" keluar halaman lewat margin
            // collapse dan membuka celah di antara halaman.
            <div className={`px-3 pb-16 ${index === 0 ? "pt-6" : "pt-14"}`}>
              <div
                className="page-panel relative rounded-[28px] border border-gold/60"
                style={{ "--panel-paper": frame.paper } as CSSProperties}
              >
                <div aria-hidden className="pointer-events-none absolute inset-[5px] rounded-[23px] border border-gold/35" />
                {children}
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
