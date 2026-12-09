"use client";

/* eslint-disable @next/next/no-img-element -- ornamen statis yang dianimasikan; ukurannya relatif layar */
import { motion } from "framer-motion";
import { asset } from "@/lib/asset";

/**
 * Transisi "menembus taman bunga" saat undangan dibuka: rumpun bunga besar menyapu masuk
 * dari sudut dan tepi layar hingga hampir menutupinya, lalu melesat keluar melewati kamera
 * (membesar sambil menjauh ke arah masing-masing), memperlihatkan rumah limas di baliknya.
 *
 * Selalu dirender (tak terlihat) agar gambarnya sudah termuat sebelum tombol ditekan; animasi
 * baru berjalan saat `active`. Hanya `transform` & `opacity` → dikerjakan GPU.
 */

type Anchor = "tl" | "tr" | "bl" | "br" | "top" | "bottom" | "left" | "right";

interface Piece {
  src: string;
  anchor: Anchor;
  /** Lebar elemen (CSS), relatif layar. */
  width: string;
  /** Balik gambar: x = cermin kiri-kanan, y = atas-bawah. */
  flip?: { x?: boolean; y?: boolean };
  /** Putaran dasar gambar (derajat). */
  tilt?: number;
  /** Lapisan terdekat ke kamera: masuk dari lebih jauh & melesat keluar lebih cepat/besar. */
  near?: boolean;
  /** Jeda mulai (detik, setelah `delay` komponen). */
  delay: number;
}

/** Potongan dari lukisan bingkai halaman (lihat scripts/painted-pieces.cjs): bunga sepatu, kipas
 *  palem & dedaunan merah yang sama dengan sampul dan latar halaman. */
const ART = {
  corner: asset("/images/painted/sweep-corner.webp?v=1"),
  bottom: asset("/images/painted/sweep-bottom.webp?v=1"),
  bottomCorner: asset("/images/painted/sweep-bottom-corner.webp?v=1"),
};

const PIECES: Piece[] = [
  // belakang: hamparan dedaunan di bawah, rumpun bunga sepatu & palem di keempat sudut
  { src: ART.bottom, anchor: "bottom", width: "max(120vw, 72vh)", delay: 0 },
  { src: ART.corner, anchor: "tl", width: "max(62vw, 50vh)", delay: 0.1 },
  { src: ART.corner, anchor: "tr", width: "max(62vw, 50vh)", flip: { x: true }, delay: 0.14 },
  { src: ART.bottomCorner, anchor: "bl", width: "max(70vw, 50vh)", near: true, delay: 0.04 },
  { src: ART.bottomCorner, anchor: "br", width: "max(70vw, 50vh)", flip: { x: true }, near: true, delay: 0.08 },
];

/** Posisi, titik pusat skala, arah keluar (x,y; dalam % ukuran elemen) & geser dasar tiap jangkar. */
const ANCHOR: Record<Anchor, { cls: string; origin: string; dir: [number, number]; base: [number, number] }> = {
  tl: { cls: "top-0 left-0", origin: "0% 0%", dir: [-1, -1], base: [-8, -8] },
  tr: { cls: "top-0 right-0", origin: "100% 0%", dir: [1, -1], base: [8, -8] },
  bl: { cls: "bottom-0 left-0", origin: "0% 100%", dir: [-1, 1], base: [-8, 8] },
  br: { cls: "bottom-0 right-0", origin: "100% 100%", dir: [1, 1], base: [8, 8] },
  top: { cls: "top-0 left-1/2", origin: "50% 0%", dir: [0, -1.3], base: [-50, -6] },
  bottom: { cls: "bottom-0 left-1/2", origin: "50% 100%", dir: [0, 1.3], base: [-50, 6] },
  left: { cls: "top-1/2 left-0", origin: "0% 50%", dir: [-1.3, 0], base: [-30, -50] },
  right: { cls: "top-1/2 right-0", origin: "100% 50%", dir: [1.3, 0], base: [30, -50] },
};

/** Urutan dalam satu lintasan: masuk → menutupi → sedikit maju → melesat keluar. */
const TIMES = [0, 0.32, 0.58, 1];

function frames(p: Piece) {
  const a = ANCHOR[p.anchor];
  const far = p.near ? 1.35 : 1; // lapisan dekat bergerak lebih jauh (paralaks)
  const tilt = p.tilt ?? 0;
  const spin = a.dir[0] === 0 ? (p.anchor === "top" ? -1 : 1) : a.dir[0]; // arah putar searah keluarnya
  const t = (off: number, scale: number, rot: number) =>
    `translate(${a.base[0] + a.dir[0] * off * far}%, ${a.base[1] + a.dir[1] * off * far}%) scale(${scale}) rotate(${tilt + rot * spin}deg)`;
  return [
    t(42, p.near ? 0.8 : 0.86, -9), // dari luar layar, sedikit kecil
    t(0, 1, 0), // menutupi tepi/sudut
    t(-4, p.near ? 1.12 : 1.06, 2), // terus mendekat ke kamera
    t(62, p.near ? 2.7 : 1.95, 12), // melesat keluar sambil membesar
  ];
}

export function FlowerSweep({ active, delay = 0, duration = 2 }: { active: boolean; delay?: number; duration?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {PIECES.map((p, i) => {
        const a = ANCHOR[p.anchor];
        const kf = frames(p);
        const flip = p.flip ? `scale(${p.flip.x ? -1 : 1}, ${p.flip.y ? -1 : 1})` : undefined;
        return (
          <motion.div
            key={i}
            className={`absolute will-change-transform ${a.cls}`}
            style={{ width: p.width, transformOrigin: a.origin }}
            initial={{ opacity: 0, transform: kf[0] }}
            animate={active ? { opacity: [0, 1, 1, 0], transform: kf } : { opacity: 0, transform: kf[0] }}
            transition={
              active
                ? {
                    duration: p.near ? duration * 0.9 : duration,
                    delay: delay + p.delay,
                    times: TIMES,
                    // masuk melambat, menahan, lalu keluar makin cepat (seperti melewati kamera)
                    ease: [[0.16, 1, 0.3, 1], "linear", [0.55, 0, 0.85, 0.3]],
                  }
                : { duration: 0 }
            }
          >
            <img src={p.src} alt="" draggable={false} className="block h-auto w-full" style={flip ? { transform: flip } : undefined} />
          </motion.div>
        );
      })}
    </div>
  );
}
