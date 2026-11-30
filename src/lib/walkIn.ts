import type { TargetAndTransition, Transition } from "framer-motion";

/**
 * Gerak kamera "berjalan mendekat" untuk foto utama: empat langkah pelan (tiap langkah
 * sedikit lebih dekat, dengan ayunan naik-turun & goyang kiri-kanan seperti langkah kaki),
 * jeda sejenak, lalu memperbesar perlahan ke wajah pasangan. Berjalan sekali.
 *
 * `zoom` = skala akhir setelah memperbesar. Atur `transformOrigin` elemen ke posisi wajah
 * agar pembesaran mengarah ke sana.
 */
const STEP = 0.045; // pertambahan skala per langkah
const BOB = 1.1; // turun saat kaki menapak (% tinggi)
const SWAY = 0.5; // goyang kiri-kanan (% lebar) & kemiringan (derajat)

export function walkInTarget(zoom: number): TargetAndTransition {
  const s = (n: number) => 1 + STEP * n;
  const walked = s(4.4);
  return {
    //        mulai  tapak1  angkat1  tapak2  angkat2  tapak3  angkat3  tapak4   tenang   (jeda)  perbesar
    scale: [1, s(0.7), s(1.2), s(1.8), s(2.3), s(2.9), s(3.4), s(4), walked, walked, zoom],
    y: ["0%", `${BOB}%`, "-0.3%", `${BOB}%`, "-0.3%", `${BOB}%`, "-0.3%", `${BOB * 0.8}%`, "0%", "0%", "0%"],
    x: ["0%", `${-SWAY}%`, "0%", `${SWAY}%`, "0%", `${-SWAY}%`, "0%", `${SWAY * 0.8}%`, "0%", "0%", "0%"],
    rotate: [0, -SWAY, 0, SWAY, 0, -SWAY, 0, SWAY * 0.8, 0, 0, 0],
  };
}

export function walkInTransition(delay = 0): Transition {
  return {
    duration: 5.6,
    delay,
    times: [0, 0.07, 0.13, 0.2, 0.26, 0.33, 0.39, 0.46, 0.53, 0.6, 1],
    ease: "easeInOut",
  };
}
