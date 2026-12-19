"use client";

import { useInView } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { SongketCornerGarland } from "@/components/motion/StaggeredPalembangOrnaments";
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

/** Warna kertas tiap halaman, senada dengan lukisan bingkainya. */
export const PAGE_PAPER = { cream: "#FAF6EC", white: "#FAF6EC", red: "#451417" } as const;

/**
 * Bingkai halaman (scripts/content-frames.cjs) sebagai border-image, jadi sudut & gapuranya
 * selalu berukuran wajar berapa pun tinggi halamannya. Lebar gambar 1170px = 100cqw.
 */
const cqw = (px: number) => `${((px / 1170) * 100).toFixed(2)}cqw`;
/** Bunga di keempat sudut; hanya kisi sisi kiri-kanan yang diulang. */
const FLORAL_FRAME: CSSProperties = {
  borderStyle: "solid",
  borderWidth: 0,
  borderImageSource: `url(${asset("/images/page-frames/floral.webp?v=1")})`,
  borderImageSlice: "638 566 660 566",
  borderImageWidth: `${cqw(638)} ${cqw(566)} ${cqw(660)} ${cqw(566)}`,
  borderImageRepeat: "stretch round",
};
/** Gapura & langit di atas, pagar teratai di bawah; hanya bidang air di tengah yang menyesuaikan. */
const GAPURA_FRAME: CSSProperties = {
  borderStyle: "solid",
  borderWidth: 0,
  borderImageSource: `url(${asset("/images/page-frames/gapura.webp?v=1")})`,
  borderImageSlice: "978 0 598 0 fill",
  borderImageWidth: `${cqw(978)} 0 ${cqw(598)} 0`,
  borderImageRepeat: "stretch",
};

/** cream & white: kertas terang berbunga; red: gapura senja. */
export type PageTone = "cream" | "white" | "red";

/** Halaman berparagraf panjang: tengah gapura digelapkan, tiang & ukiran tepinya tetap jelas. */
const READING_SHADE = "linear-gradient(to right, transparent 7%, rgba(52, 14, 17, 0.62) 20%, rgba(52, 14, 17, 0.62) 80%, transparent 93%)";

export type PageOrnamentVariant = "songket" | "cover" | "minimal";

export function CreamPage({
  children,
  tone = "cream",
  ornament = "songket",
  medallion: _medallion = false,
  wordy = false,
  active,
  index,
}: {
  children: ReactNode;
  tone?: PageTone;
  ornament?: PageOrnamentVariant;
  medallion?: boolean;
  /** Berisi paragraf panjang (lihat READING_SHADE). */
  wordy?: boolean;
  active?: boolean;
  /** Urutan halaman: menentukan sudut (kiri/kanan bergantian) & rangkaian botani di halaman terang. */
  index?: number;
}) {
  void _medallion;
  const { backgroundStyle } = useWedding();
  const t = PRESETS[backgroundStyle][tone === "red" ? "red" : "cream"];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  // Bingkai hanya dipasang untuk halaman yang terlihat
  // atau berjarak ≤ 1 layar. Memasang semuanya sekaligus menghabiskan memori Safari iOS.
  // Di luar jangkauan itu halaman cukup berwarna dasar kertas yang sama (pageStyle).
  const frameView = useInView(ref, { margin: "100% 0px" });
  const show = active ?? inView;

  const textured = backgroundStyle !== "songketMalam";
  const isRed = textured && tone === "red";
  // Bingkai lukisan sudah membawa dedaunan & bunga di sudut, jadi untaian sudut lama hanya
  // untuk gaya latar tanpa bingkai.
  const showSideGarlands = !textured && ornament === "songket";
  const paper = PAGE_PAPER[tone];

  const pageStyle = !textured ? { backgroundColor: t.base } : { backgroundColor: paper };

  return (
    <div ref={ref} className={`relative isolate overflow-x-clip ${isRed ? "palembang-dark" : ""}`} style={pageStyle}>
      {textured && (frameView || index === 0) && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-clip [container-type:inline-size]">
          {isRed ? (
            // Gapura senja dipaku setinggi layar selama halamannya dibaca (sticky butuh overflow-clip,
            // bukan hidden); lapisan gelap tipis menjaga teks terang terbaca di atas langitnya.
            <div className="sticky top-0 h-[min(100%,100svh)] w-full">
              <div className="absolute inset-0" style={GAPURA_FRAME} />
              <div className="absolute inset-0 bg-[#2E0B0E]/25" />
              {wordy && <div className="absolute inset-0" style={{ background: READING_SHADE }} />}
            </div>
          ) : (
            <div className="absolute inset-0" style={FLORAL_FRAME} />
          )}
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
            // Ruang atas & bawah halaman berbunga mengikuti tinggi bunga sudut bingkainya.
            // Jarak pakai padding (bukan margin) agar tak "bocor" keluar halaman lewat margin
            // collapse dan membuka celah di antara halaman.
            <div className={`page-panel px-[18px] ${isRed ? "py-10" : "pt-16 pb-24"}`} style={{ "--panel-paper": paper } as CSSProperties}>
              {children}
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
