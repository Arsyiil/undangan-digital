import { Cormorant_Upright, Ovo, Pinyon_Script } from "next/font/google";

/**
 * Hanya font yang dipakai tema yang dimuat, agar halaman ringan.
 * Untuk menambah pilihan font: impor dari next/font/google di sini,
 * tambahkan ke `fontVariables`, lalu daftarkan di theme.presets.ts.
 */

// Judul & nama (gaya template)
export const cormorantUpright = Cormorant_Upright({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant-upright",
  display: "swap",
});

// Teks isi
export const ovo = Ovo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ovo",
  display: "swap",
});

// Huruf sambung untuk "&" dan aksen kaligrafi
export const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-face",
  display: "swap",
});

export const fontVariables = [cormorantUpright, ovo, pinyon].map((f) => f.variable).join(" ");
