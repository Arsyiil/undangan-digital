import { asset } from "@/lib/asset";

/**
 * Bingkai ukir emas milik klien (WebP transparan) + lubang tempat foto/teks.
 * `hole` = kotak lubang dalam % ukuran bingkai; `mask` = bentuk lubang (PNG putih) untuk
 * memotong foto agar pas dengan lengkungnya. Dibuat oleh scripts/cutout-ornaments.js
 * (lihat scripts/cutout-ornaments.meta.json bila gambar diganti).
 */
export const FRAMES = {
  /** Pendopo ukir (foto cover), dibuat oleh scripts/songket-ornaments.cjs. */
  pendopo: {
    src: asset("/ornaments/songket/pendopo.webp?v=1"),
    mask: asset("/ornaments/songket/pendopo-hole.png?v=1"),
    w: 973,
    h: 958,
    hole: { left: 25.69, top: 40.81, width: 48.51, height: 52.61 },
  },
  /** Pintu ukir Rumah Limas bermahkota (foto cover). */
  limasCarved: {
    src: asset("/ornaments/palembang/limas-carved-frame.webp?v=2"),
    mask: asset("/ornaments/palembang/limas-carved-frame-hole.png?v=3"),
    w: 622,
    h: 900,
    hole: { left: 21.65, top: 27.47, width: 56.71, height: 54.94 },
  },
  /** Bingkai oval emas dengan buket mawar, peoni & melati (potret mempelai). */
  ovalFloral: {
    src: asset("/ornaments/palembang/oval-floral-frame.webp?v=2"),
    mask: asset("/ornaments/palembang/oval-floral-frame-hole.png?v=3"),
    /** Lapis terpisah untuk animasi buket mekar (scripts/split-oval-frame.cjs). */
    bloom: {
      plain: asset("/ornaments/palembang/oval-floral-frame-plain.webp?v=1"),
      bouquet: asset("/ornaments/palembang/oval-floral-frame-bouquet.webp?v=1"),
      /** Lubang oval utuh (tanpa potongan buket) agar foto penuh sebelum buket mekar. */
      mask: asset("/ornaments/palembang/oval-floral-frame-hole-full.png?v=1"),
      /** Titik tumbuh buket (% bingkai). */
      origin: "20% 82%",
    },
    w: 556,
    h: 820,
    hole: { left: 16.47, top: 15.11, width: 74.32, height: 73.11 },
  },
  /** Lengkung Limas dengan siku ukir di kedua sudut atas (ayat suci). */
  limasArch: {
    src: asset("/ornaments/palembang/limas-arch-frame.webp?v=2"),
    mask: asset("/ornaments/palembang/limas-arch-frame-hole.png?v=3"),
    w: 689,
    h: 900,
    hole: { left: 18.33, top: 16.91, width: 63.23, height: 78 },
  },
} as const;

export type FrameKey = keyof typeof FRAMES;
