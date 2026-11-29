import { Cormorant_Garamond, Great_Vibes, Lora, Manrope } from "next/font/google";

/**
 * Hanya font yang dipakai tema yang dimuat, agar halaman ringan.
 * Untuk menambah pilihan font: impor dari next/font/google di sini,
 * tambahkan ke `fontVariables`, lalu daftarkan di theme.presets.ts.
 */

// Judul & nama mempelai — serif anggun (spesifikasi "Adat Palembang Minimalis")
export const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

// Teks isi — serif ringan yang mudah dibaca
export const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

// Huruf sambung untuk "&" dan aksen kaligrafi
export const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-face",
  display: "swap",
});

// Label kecil & tombol — sans modern yang bersih (lapisan "Neo-Adat", lihat neo-adat.css)
export const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-label",
  display: "swap",
});

export const fontVariables = [cormorantGaramond, lora, greatVibes, manrope].map((f) => f.variable).join(" ");
