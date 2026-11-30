import { asset } from "@/lib/asset";

/**
 * Daftar ornamen (WebP transparan di /public/ornaments), dipotong dari lembar
 * ornamen milik klien. Ganti file dengan nama yang sama untuk mengganti ornamen;
 * w/h = ukuran asli gambar (untuk rasio aspek). ?v=N memaksa browser memuat ulang
 * setelah file diganti — naikkan angkanya setiap kali mengganti gambar.
 */
export const ORN = {
  /** Untaian mawar, peoni & melati di atas tiang songket bermahkota (milik klien) — FlowerColumn di Hero & Penutup. */
  sideLeft: { src: asset("/ornaments/palembang/floral-songket-border.webp?v=2"), w: 382, h: 1100 },
  /** Pasangan cermin sideLeft untuk sudut kanan atas. */
  sideRight: { src: asset("/ornaments/palembang/floral-songket-border.webp?v=2"), w: 382, h: 1100 },
  /** Sudut ukiran Lakuer Palembang (garis emas ganda, pucuk rebung, sulur & bunga tanjung). */
  lakuerCorner: { src: asset("/ornaments/palembang/palembang-lakuer-corner.svg?v=1"), w: 200, h: 200 },
  /** Pemisah judul: bunga tanjung di tengah dengan sulur Lakuer ke kiri & kanan. */
  lakuerDivider: { src: asset("/ornaments/palembang/palembang-divider.svg?v=1"), w: 260, h: 48 },
  /** Mahkota pucuk rebung & bunga tanjung untuk puncak kartu acara / tanggal. */
  pucukCrest: { src: asset("/ornaments/palembang/palembang-pucuk-crest.svg?v=1"), w: 220, h: 52 },
  /** Rangkaian bunga Palembang (mawar burgundi, blush & melati) untuk bingkai foto. */
  floralCluster: { src: asset("/ornaments/palembang/palembang-floral-cluster.svg?v=1"), w: 260, h: 220 },
  /** Untaian bunga Palembang melengkung di kaki bingkai foto. */
  floralSwag: { src: asset("/ornaments/palembang/palembang-floral-swag.svg?v=1"), w: 560, h: 220 },
  /** Mahkota Songket Palembang (pucuk rebung & bintang tanjung) untuk puncak latar halaman. */
  songketTopCrown: { src: asset("/ornaments/palembang/songket-weave-top.webp?v=3"), w: 1000, h: 210 },
  /** Ukiran tepi Songket & sulur Lakuer untuk sisi kiri/kanan latar halaman. */
  songketSideGarland: { src: asset("/ornaments/palembang/songket-side-garland.svg?v=1"), w: 180, h: 320 },
  /** Deret tumpal pucuk rebung Songket untuk dasar latar halaman. */
  songketBottomTumpal: { src: asset("/ornaments/palembang/songket-weave-bottom.webp?v=3"), w: 1000, h: 210 },
  /** Medallion bintang songket samar untuk aksen latar tengah. */
  songketMedallion: { src: asset("/ornaments/palembang/songket-medallion-bg.svg?v=1"), w: 320, h: 320 },
  /** Mahkota Aesan Gede emas (di atas monogram). */
  aesanCrown: { src: asset("/ornaments/palembang/aesan-gede-crown.webp?v=2"), w: 700, h: 424 },
  /** Untaian bunga sabit: mawar, peoni, melati & ukiran emas (kaki bingkai foto cover). */
  floralCrescent: { src: asset("/ornaments/palembang/floral-crescent.webp?v=2"), w: 900, h: 458 },
  /** Pedimen lengkung Limas berisi anyaman songket (puncak Save the Date). */
  songketPediment: { src: asset("/ornaments/palembang/songket-pediment.webp?v=2"), w: 700, h: 326 },
  /** Rumah Limas cat air (ilustrasi tempat acara). */
  rumahLimas: { src: asset("/ornaments/palembang/rumah-limas-watercolor.webp?v=2"), w: 900, h: 647 },
  /** Jembatan Ampera cat air transparan (menggantikan rumahLimas di seksi acara). */
  amperaBridge: { src: asset("/ornaments/palembang/ampera-bridge-watercolor.webp?v=2"), w: 900, h: 441 },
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
