import type { TargetAndTransition, Transition } from "framer-motion";

/**
 * Foto utama memperbesar perlahan ke wajah pasangan setelah undangan dibuka. Berjalan sekali.
 *
 * `zoom` = skala akhir. Atur `transformOrigin` elemen ke posisi wajah agar pembesaran
 * mengarah ke sana.
 */
export function zoomInTarget(zoom: number): TargetAndTransition {
  return { scale: [1, zoom] };
}

export function zoomInTransition(delay = 0): Transition {
  return { duration: 3.6, delay, ease: [0.45, 0, 0.2, 1] };
}
