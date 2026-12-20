import { asset } from "@/lib/asset";

export const GOLD_BORDER = asset("/images/page-frames/gold-border.webp?v=1");

/**
 * Garis emas bersudut sulur (gold-border.webp, 1234 x 744) untuk kartu tamu di sampul, rekening & video; taruh di
 * dalam induk `relative rounded-[8px]`. Dipasang sebagai border-image: sudut 165px sumber tampil
 * 34px tanpa melar, garis di antaranya menyesuaikan ukuran induk.
 */
export function GoldBorder() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1]"
      style={{
        border: "34px solid transparent",
        borderImage: `url("${GOLD_BORDER}") 165 / 34px stretch`,
      }}
    />
  );
}
