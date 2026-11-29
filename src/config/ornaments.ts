import { asset } from "@/lib/asset";

/**
 * Daftar ornamen (WebP transparan di /public/ornaments), dipotong dari lembar
 * ornamen milik klien. Ganti file dengan nama yang sama untuk mengganti ornamen;
 * w/h = ukuran asli gambar (untuk rasio aspek). ?v=N memaksa browser memuat ulang
 * setelah file diganti — naikkan angkanya setiap kali mengganti gambar.
 */
export const ORN = {
  /** Kolom bunga kiri (calla lily, peony, krisan) dengan setengah lengkung emas di atasnya. */
  sideLeft: { src: asset("/ornaments/side-left.webp?v=3"), w: 420, h: 924 },
  /** Kolom bunga kanan (pasangan cermin sideLeft). */
  sideRight: { src: asset("/ornaments/side-right.webp?v=3"), w: 420, h: 924 },
  /** Sudut emas barok kiri-atas. */
  goldCornerLeft: { src: asset("/ornaments/gold-corner-left.webp?v=3"), w: 273, h: 311 },
  /** Sudut emas barok kanan-atas. */
  goldCornerRight: { src: asset("/ornaments/gold-corner-right.webp?v=3"), w: 274, h: 309 },
  lily: { src: asset("/ornaments/lily.webp?v=3"), w: 163, h: 155 },
  sprigPink: { src: asset("/ornaments/sprig-pink.webp?v=3"), w: 131, h: 170 },
  flowersPink: { src: asset("/ornaments/flowers-pink.webp?v=3"), w: 112, h: 124 },
  peonyBuds: { src: asset("/ornaments/peony-buds.webp?v=3"), w: 89, h: 112 },
  babysBreath: { src: asset("/ornaments/babys-breath.webp?v=3"), w: 105, h: 126 },
  leafA: { src: asset("/ornaments/leaf-a.webp?v=3"), w: 195, h: 278 },
  leafB: { src: asset("/ornaments/leaf-b.webp?v=3"), w: 123, h: 194 },
  leafC: { src: asset("/ornaments/leaf-c.webp?v=3"), w: 133, h: 191 },
  fern: { src: asset("/ornaments/fern.webp?v=3"), w: 133, h: 222 },
  fernSmall: { src: asset("/ornaments/fern-small.webp?v=3"), w: 62, h: 165 },
  twig: { src: asset("/ornaments/twig.webp?v=3"), w: 139, h: 248 },
} as const;

export type OrnamentKey = keyof typeof ORN;
