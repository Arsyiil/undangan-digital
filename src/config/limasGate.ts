import { asset } from "@/lib/asset";

/**
 * Lukisan sampul rumah limas + lapisan ornamennya (dibuat oleh scripts/limas-gate.cjs:
 * kotak & titik putar di bawah ini disalin dari keluaran skrip itu).
 *
 * Tiap lapisan menumpang tepat di atas salinannya di lukisan dasar, jadi saat diam tak terlihat
 * bedanya; lapisan bergoyang dari pangkalnya (`origin`) dan saat undangan dibuka terbang menjauh
 * ke arah `fly` (x, y; kelipatan ukuran lapisan) seolah kamera menembus taman.
 */
export const LIMAS_GATE = {
  src: asset("/images/limas-gate/base.webp?v=1"),
  /** Topeng lukisan dasar: hitam di inti lapisan yang terbang (agar tak tampak dobel saat masuk). */
  holes: asset("/images/limas-gate/holes.png?v=1"),
  w: 1080,
  h: 1942,
  /** Warna kertas langit lukisan, untuk latar di sekitarnya. */
  paper: "#F4ECE1",
  /** Pintu rumah limas (% gambar): titik fokus kamera. */
  door: "50% 62%",
  /**
   * Garis bingkai merah lukisan (% gambar): kiri, kanan, bawah, dan takik belah ketupat di kedua
   * sisi. Bagian ini digambar ulang diam di atas ornamen, jadi bingkai tak ikut bergoyang/patah.
   */
  frame: { left: 0.8, right: 1.05, bottom: 0.6, notch: { top: 43.3, bottom: 45.6, left: 1.7, right: 2.5 } },
};

export interface GateLayer {
  id: string;
  /** Kotak lapisan dalam % ukuran lukisan. */
  box: { left: number; top: number; width: number; height: number };
  /** Pangkal goyangan (% ukuran lapisan). */
  origin: string;
  /** Sudut goyang maksimum (derajat). */
  sway: number;
  /** Lama satu ayunan (detik). */
  duration: number;
  /** Jeda negatif agar tiap lapisan tidak bergoyang serempak. */
  delay: number;
  /** Arah terbang saat dibuka; null = tetap di tempat (bagian dari lukisan dasar). */
  fly: [number, number] | null;
  src: string;
}

const L = (id: string, rest: Omit<GateLayer, "id" | "src">): GateLayer => ({
  id,
  src: asset(`/images/limas-gate/${id}.webp?v=1`),
  ...rest,
});

export const LIMAS_GATE_LAYERS: GateLayer[] = [
  // Belakang ke depan: kolom daun pucat, dedaunan atas, semak merah, hamparan bunga, kipas palem.
  L("column-l", { box: { left: 0, top: 28.48, width: 23.89, height: 33.01 }, origin: "0% 47.03%", sway: 1.1, duration: 7.4, delay: -2.1, fly: [-1.1, 0] }),
  L("column-r", { box: { left: 76.11, top: 28.48, width: 23.89, height: 33.01 }, origin: "100% 47.03%", sway: 1.1, duration: 7.9, delay: -5.3, fly: [1.1, 0] }),
  L("foliage-tl", { box: { left: 0, top: 0, width: 41.94, height: 33.47 }, origin: "7.15% 5.98%", sway: 1.5, duration: 6.4, delay: -1.4, fly: [-0.9, -0.8] }),
  L("foliage-tr", { box: { left: 58.06, top: 0, width: 41.94, height: 33.47 }, origin: "92.85% 5.98%", sway: 1.5, duration: 6.9, delay: -4.2, fly: [0.9, -0.8] }),
  L("bush-l", { box: { left: 0, top: 55.05, width: 21.39, height: 28.48 }, origin: "9.35% 87.63%", sway: 1.8, duration: 5.3, delay: -0.6, fly: [-1.2, 0.4] }),
  L("bush-r", { box: { left: 78.61, top: 55.05, width: 21.39, height: 28.48 }, origin: "90.65% 87.63%", sway: 1.8, duration: 5.8, delay: -3.4, fly: [1.2, 0.4] }),
  L("bed", { box: { left: 27.04, top: 75.28, width: 45.93, height: 24.72 }, origin: "50% 100%", sway: 0.7, duration: 6.6, delay: -2.6, fly: null }),
  L("fan-l", { box: { left: 0.09, top: 75.03, width: 35.74, height: 24.46 }, origin: "52.9% 81.66%", sway: 2.4, duration: 4.6, delay: -1.9, fly: [-0.7, 0.9] }),
  L("fan-r", { box: { left: 64.17, top: 75.03, width: 35.74, height: 24.46 }, origin: "47.1% 81.66%", sway: 2.4, duration: 5.1, delay: -0.3, fly: [0.7, 0.9] }),
];
