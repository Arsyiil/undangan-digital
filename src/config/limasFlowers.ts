import { asset } from "@/lib/asset";

/**
 * Ilustrasi rumah limas di sampul + rumpun bunganya yang dipotong menjadi lapisan terpisah
 * agar bisa bergoyang (komponen LimasArt). Lapisan & angka `box`/`origin` dibuat oleh
 * `node scripts/limas-flowers.cjs <akar-proyek>` — jalankan ulang bila ilustrasinya diganti,
 * lalu salin keluarannya ke sini dan naikkan `?v=N`.
 */
export const LIMAS = {
  src: asset("/images/rumah-limas-cover.webp"),
  w: 895,
  h: 1200,
} as const;

export interface LimasFlower {
  src: string;
  /** Posisi lapisan dalam % ukuran ilustrasi. */
  box: { left: number; top: number; width: number; height: number };
  /** Pangkal batang (titik goyang), dalam % ukuran lapisan. */
  origin: string;
  /** Sudut goyang maksimum (derajat). */
  sway: number;
  /** Lama satu ayunan bolak-balik (detik). */
  duration: number;
  /** Jeda mulai (detik, boleh negatif agar langsung di tengah ayunan). */
  delay: number;
}

export const LIMAS_FLOWERS: LimasFlower[] = [
  {
    src: asset("/images/limas-flowers/roses-left.webp?v=1"),
    box: { left: 1.01, top: 62.08, width: 31.96, height: 26.17 },
    origin: "63.29% 81.21%",
    sway: 1.6,
    duration: 5.6,
    delay: -1.2,
  },
  {
    src: asset("/images/limas-flowers/fern-left.webp?v=1"),
    box: { left: 26.48, top: 63.42, width: 23.91, height: 27.5 },
    origin: "25.7% 81.52%",
    sway: 2.2,
    duration: 4.8,
    delay: -3.1,
  },
  {
    src: asset("/images/limas-flowers/roses-right.webp?v=1"),
    box: { left: 41.45, top: 61.58, width: 58.55, height: 28 },
    origin: "60.88% 84.23%",
    sway: 1.3,
    duration: 6.2,
    delay: -0.4,
  },
];
