import { asset } from "@/lib/asset";

/**
 * ============================================================================
 *  KONFIGURASI UNDANGAN — satu-satunya file yang perlu diubah per klien.
 * ============================================================================
 *  Ganti nama, tanggal, lokasi, foto, rekening, dan tema di bawah ini.
 *  Engine animasi (GSAP, Framer Motion, Lenis, canvas) tidak perlu disentuh.
 *
 *  Tips:
 *  - Foto: isi URL publik (https://...) atau taruh file di /public lalu tulis "/nama-file.jpg".
 *  - Musik: taruh file mp3 di /public/audio/ lalu ganti `musicUrl`. Jika file tidak
 *    ada atau diblokir browser, undangan otomatis memutar musik ambient lembut
 *    yang dibangkitkan lewat Web Audio API.
 *  - Tanggal: gunakan format ISO dengan zona waktu, mis. "2027-02-13T08:00:00+07:00".
 * ============================================================================
 */

/* ----------------------------------------------------------------------------
 * Tipe
 * ------------------------------------------------------------------------- */

export type HeadingFontKey = "cormorantGaramond";
export type BodyFontKey = "lora";
export type LetterCase = "normal" | "upper" | "lower";
export type PalembangBackgroundKey =
  | "songketGading"
  | "limasKencana"
  | "lakuerKesumba"
  | "songketMalam";

export interface SocialLink {
  platform: "instagram" | "tiktok" | "twitter" | "other";
  handle: string;
  url: string;
}

export interface StoryItem {
  id: string;
  title: string;
  dateLabel: string;
  story: string;
  quote?: string;
  /** Foto momen (opsional), tampil dalam bingkai lengkung emas. */
  photo?: string;
  /** Geser potongan foto (object-position) agar pasangan di tengah bingkai. */
  photoPosition?: string;
}

export interface WeddingEvent {
  id: string;
  name: string;
  dateLabel: string;
  time: string;
  venue: string;
  address: string;
  city: string;
  mapUrl: string;
  /** Keterangan tambahan di bawah alamat (mis. syarat masuk kawasan). Kosong = tidak tampil. */
  note?: string;
}

export interface Dresscode {
  title: string;
  note: string;
  maleLabel: string;
  maleAttire: string;
  femaleLabel: string;
  femaleAttire: string;
  palette: string[];
}

export interface RundownItem {
  time: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  caption: string;
  url: string;
  /** Versi kecil untuk korsel (opsional); `url` dipakai saat foto dibuka penuh. */
  thumb?: string;
}

export interface Footage {
  title: string;
  subtitle: string;
  /** Mendukung file video langsung (.mp4/.webm) atau tautan YouTube. */
  videoUrl: string;
  poster: string;
  clips: GalleryItem[];
}

export interface WeddingFilter {
  /** false = halaman Wedding Filter disembunyikan. */
  enabled: boolean;
  title: string;
  description: string;
  /** Foto contoh di dalam bingkai filter. */
  /** Contoh hasil: kiri, kanan. */
  previewImages: [string, string];
}

export interface GiftAccount {
  id: string;
  bankName: string;
  bankCode: string;
  /** Logo bank (opsional); kosong = `bankCode` ditulis sebagai teks. */
  logo?: string;
  accountNumber: string;
  accountHolder: string;
}

export interface Wish {
  id: string;
  name: string;
  message: string;
  attendance: "hadir" | "tidak" | "ragu";
  createdAt: string;
}

/** Rangkaian bunga (PNG/WebP transparan) di kaki foto cover & mempelai. */
export interface PhotoFrameFlorals {
  /** Kumpulan peony di kedua sudut bawah (kanan dicerminkan). */
  peony: string;
  /** Untaian melengkung yang menopang bagian bawah foto. */
  swag: string;
}

export interface WeddingPhotos {
  /** Ilustrasi gerbang di layar pembuka (terbelah di tengah saat dibuka). */
  gate: string;
  /** Foto cover utama (hero + panel kiri desktop). */
  cover: string;
  /**
   * Foto panel kiri versi desktop (opsional; kosong = pakai `cover`). `position` = object-position
   * foto di panel, `zoomOrigin` = titik tuju zoom saat undangan dibuka.
   */
  desktopCover?: { src: string; position: string; zoomOrigin: string };
  groom: string;
  bride: string;
}

export interface ThemeConfig {
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  btnPrimaryBg: string;
  btnPrimaryText: string;
  btnSecondaryBg: string;
  btnSecondaryText: string;
  headingFont: HeadingFontKey;
  bodyFont: BodyFontKey;
  /** Pengali ukuran judul (0.8 – 1.3). */
  headingScale: number;
  /** Pengali ukuran teks isi (0.85 – 1.25). */
  bodyScale: number;
  coverTitleCase: LetterCase;
  groomNameCase: LetterCase;
  brideNameCase: LetterCase;
  /** Pilihan nuansa latar Adat Palembang (bisa diuji lewat ?bg=...). */
  backgroundStyle?: PalembangBackgroundKey;
}

export interface WeddingConfig {
  // Identitas & keluarga
  groomNickname: string;
  groomFullName: string;
  groomParents: string;
  groomSocial: SocialLink;
  brideNickname: string;
  brideFullName: string;
  brideParents: string;
  brideSocial: SocialLink;
  coupleTitle: string;
  /** Judul pembuka seksi mempelai (gaya template: berbahasa Inggris). */
  coupleHeadline: string;
  hashtag: string;

  // Pembuka & ayat
  greeting: string;
  introText: string;
  verseText: string;
  verseSource: string;
  defaultGuestName: string;
  musicUrl: string;
  /** true = undangan bergulir pelan sendiri setelah dibuka, sampai tamu menyentuh layar. */
  autoScroll: boolean;

  // Kisah cinta
  story: StoryItem[];

  // Waktu & lokasi
  eventDateIso: string;
  calendarTitle: string;
  calendarDetails: string;
  calendarLocation: string;
  /** Durasi acara (jam) untuk file kalender .ics. */
  calendarDurationHours: number;
  events: WeddingEvent[];

  // Dresscode & rundown
  dresscode: Dresscode;
  rundown: RundownItem[];

  // Galeri, footage, filter
  photos: WeddingPhotos;
  /**
   * Video "motion" mempelai yang diputar di bingkai foto mempelai (mp4/webm, tanpa suara).
   * Kosong = foto mempelai dengan gerak perlahan.
   */
  coupleVideos: { groom: string; bride: string };
  /** Bingkai bunga bergerak di sekitar foto. Isi null untuk mematikan. */
  photoFrameFlorals: PhotoFrameFlorals | null;
  gallery: GalleryItem[];
  footage: Footage;
  weddingFilter: WeddingFilter;

  // Hadiah, RSVP, ucapan
  gifts: GiftAccount[];
  giftAddress: string;
  rsvpEnabled: boolean;
  /**
   * URL Web App Google Apps Script (berakhiran /exec), lihat tools/google-sheets/README.md.
   * Kosong = mode contoh: RSVP tidak dikirim ke mana pun, ucapan diambil dari initialWishes.
   */
  sheetsUrl: string;
  /** Ucapan contoh, hanya tampil selama sheetsUrl kosong. */
  initialWishes: Wish[];

  // Penutup
  closingText: string;
  closingFamilies: string[];

  // Tema
  theme: ThemeConfig;
}

/* ----------------------------------------------------------------------------
 * Helper foto
 * ------------------------------------------------------------------------- */

const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Foto pre-wedding DSC_<kode>.webp di public/images/gallery (+ versi kecil di /thumb). */
const gallery = (code: string, caption: string): GalleryItem => ({
  id: `p${code}`,
  caption,
  url: asset(`/images/gallery/DSC_${code}.webp?v=2`),
  thumb: asset(`/images/gallery/thumb/DSC_${code}.webp?v=2`),
});

/* ----------------------------------------------------------------------------
 * Tema bawaan
 * ------------------------------------------------------------------------- */

// Palet "Adat Palembang Minimalis" (spesifikasi desain):
//   #FAF6F0 gading (kanvas)      #E6D5C1 sampanye (sapuan lembut)
//   #7A2E2E burgundi kusam (aksen budaya, judul & nama, seksi gelap)
//   #C5A059 emas antik (aksen logam)   #3D2B1F coklat espresso (teks isi, pengganti hitam)
export const DEFAULT_THEME: ThemeConfig = {
  bgPrimary: "#FAF6F0",
  bgSecondary: "#FFFCF7",
  bgTertiary: "#7A2E2E",
  textPrimary: "#7A2E2E",
  textSecondary: "#3D2B1F",
  textTertiary: "#C5A059",
  btnPrimaryBg: "#7A2E2E",
  btnPrimaryText: "#FAF6F0",
  btnSecondaryBg: "#FAF6F0",
  btnSecondaryText: "#7A2E2E",
  headingFont: "cormorantGaramond",
  bodyFont: "lora",
  headingScale: 1,
  bodyScale: 1,
  coverTitleCase: "upper",
  groomNameCase: "normal",
  brideNameCase: "normal",
  backgroundStyle: "songketGading",
};

/* ----------------------------------------------------------------------------
 * Data undangan bawaan
 * ------------------------------------------------------------------------- */

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  groomNickname: "Arsyiil",
  groomFullName: "Arsyiil Shiddik, S.Tr.T",
  groomParents: "Putra Kedua dari Bapak Ruslan Abdul Gani, S.Sos & Ibu Baita, Am.Keb",
  groomSocial: {
    platform: "instagram",
    // Isi dengan akun Instagram mempelai pria, mis. "@username". Kosong = tombol disembunyikan.
    handle: "@arsyiilsh",
    url: "https://www.instagram.com/arsyiilsh/",
  },
  brideNickname: "Caessa",
  brideFullName: "Apt. Caessa Fretila Permata, S.Farm",
  brideParents: "Putri Pertama dari Bapak Fiter Afriadi & Ibu Jamilah",
  brideSocial: {
    platform: "instagram",
    // Isi dengan akun Instagram mempelai wanita, mis. "@username". Kosong = tombol disembunyikan.
    handle: "@kaessya_",
    url: "https://www.instagram.com/kaessya_/",
  },
  coupleTitle: "The Wedding of",
  coupleHeadline: "Two souls intertwined, a love that will bind",
  hashtag: "#CAESSAloveyouARSYIIL",

  greeting: "Assalamualaikum Warahmatullahi Wabarakatuh",
  introText:
    "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami. Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  verseText:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berpikir.",
  verseSource: "QS. Ar-Rum : 21",
  defaultGuestName: "Tamu Undangan",
  musicUrl: asset("/audio/look-at-me.mp4"),
  autoScroll: true,

  story: [
    {
      id: "first-meet",
      photo: asset("/images/story/story-putih-1.webp?v=1"),
      photoPosition: "20% 50%",
      title: "First Meet",
      dateLabel: "Juli 2022",
      story:
        "Setelah sekian lama hanya saling menyapa lewat pesan, akhirnya kami bertemu di sebuah kafe di Palembang. Obrolan yang biasa hadir di layar kini berganti tatap dan senyum, dan sejak hari itu ada rasa yang tak lagi bisa disembunyikan.",
      quote: "Some conversations feel like coming home.",
    },
    {
      id: "relationship",
      photo: asset("/images/story/story-putih-2.webp?v=1"),
      title: "The Beginning",
      dateLabel: "Juli 2022",
      story:
        "Tak butuh waktu lama bagi hati untuk mengenali rumahnya. Di bulan yang sama, kami memutuskan untuk saling menjaga, memulai cerita berdua dengan langkah kecil yang penuh keyakinan.",
      quote: "And so our story began.",
    },
    {
      id: "lamaran",
      photo: asset("/images/story/story-hitam-1.webp?v=1"),
      title: "The Proposal",
      dateLabel: "November 2026",
      story:
        "Dengan hati yang mantap, sebuah janji terucap untuk melangkah bersama selamanya. Restu dan doa orang-orang tercinta menjadi cahaya yang mengiringi awal perjalanan baru ini.",
      quote: "Every love story is beautiful, but ours is my favorite.",
    },
    {
      id: "forever",
      photo: asset("/images/story/story-hitam-2.webp?v=1"),
      title: "We're Forever",
      dateLabel: "Januari 2027",
      story:
        "Dengan izin Allah, kami menyatukan dua hati dalam ikatan suci pernikahan, untuk saling menggenggam, menua bersama, dan selalu pulang ke tempat yang sama.",
      quote: "Two souls, one beautiful journey.",
    },
  ],

  eventDateIso: "2027-01-03T07:00:00+07:00",
  calendarTitle: "Pernikahan Caessa & Arsyiil",
  calendarDetails:
    "Akad Nikah pukul 07.00 WIB dan Resepsi pukul 10.00 WIB. Kehadiran dan doa restu Anda sangat berarti bagi kami.",
  calendarLocation: "Pusri Grand Ballroom, Jl. Komp. Pusri, Sei Selayur, Kec. Kalidoni, Kota Palembang, Sumatera Selatan",
  calendarDurationHours: 6,
  events: [
    {
      id: "akad",
      name: "Akad Nikah",
      dateLabel: "Minggu, 3 Januari 2027",
      time: "07.00 WIB – Selesai",
      venue: "Pusri Grand Ballroom",
      address: "Jl. Komp. Pusri, Sei Selayur, Kec. Kalidoni",
      city: "Kota Palembang, Sumatera Selatan",
      mapUrl: "https://share.google/m6hlh1Sp1jCufNYDu",
      note: "Membawa Kartu Identitas, Menggunakan Plat Nomor Lengkap & Helm Untuk Memasuki Kawasan Gedung Pusri",
    },
    {
      id: "resepsi",
      name: "Resepsi",
      dateLabel: "Minggu, 3 Januari 2027",
      time: "10.00 WIB – Selesai",
      venue: "Pusri Grand Ballroom",
      address: "Jl. Komp. Pusri, Sei Selayur, Kec. Kalidoni",
      city: "Kota Palembang, Sumatera Selatan",
      mapUrl: "https://share.google/m6hlh1Sp1jCufNYDu",
      note: "Membawa Kartu Identitas, Menggunakan Plat Nomor Lengkap & Helm Untuk Memasuki Kawasan Gedung Pusri",
    },
  ],

  dresscode: {
    title: "Dresscode",
    note: "Dengan penuh hormat, kami mengundang Anda mengenakan busana formal yang rapi dan sopan.",
    maleLabel: "Men",
    maleAttire: "Batik lengan panjang atau kemeja formal dengan celana bahan gelap.",
    femaleLabel: "Women",
    femaleAttire: "Kebaya, gaun, atau busana muslim formal dengan warna lembut.",
    palette: [], // kosong = lingkaran warna disembunyikan; contoh: ["#8A9A7B", "#C8B79A"]
  },
  rundown: [
    { time: "07.00", title: "Akad Nikah", description: "Prosesi ijab kabul disaksikan keluarga inti." },
    { time: "08.30", title: "Sesi Foto Keluarga", description: "Foto bersama keluarga besar kedua mempelai." },
    { time: "10.00", title: "Kirab & Penyambutan", description: "Kedatangan mempelai diiringi gamelan." },
    { time: "10.30", title: "Ramah Tamah", description: "Hidangan dan hiburan akustik untuk para tamu." },
    { time: "12.30", title: "Lempar Bunga & Penutup", description: "Doa penutup dan foto bersama sahabat." },
  ],

  coupleVideos: {
    groom: "",
    bride: "",
  },
  photoFrameFlorals: {
    peony: asset("/ornaments/palembang/palembang-floral-cluster.svg?v=1"),
    swag: asset("/ornaments/palembang/palembang-floral-swag.svg?v=1"),
  },
  photos: {
    gate: asset("/images/gate-rumah-limas.webp"),
    cover: asset("/images/cover.webp?v=4"),
    // Versi duduk (DSC_1219 hasil edit), mahkota & wajah di sepertiga atas foto
    desktopCover: { src: asset("/images/cover-duduk.webp?v=2"), position: "50% 66%", zoomOrigin: "50% 35%" },
    groom: asset("/images/groom.webp?v=2"),
    bride: asset("/images/bride.webp?v=1"),
  },
  // Semua foto pre-wedding hasil edit (51), temanya sengaja diacak: dua foto bersebelahan selalu beda busana
  // (versi kecil di public/images/gallery/thumb).
  gallery: [
    gallery("1038", "Raja dan ratu sehari"), // adat
    gallery("9033", "Putih, suci, dan tulus"), // putih
    gallery("0314", "Duduk berdua"), // hitam
    gallery("9334", "Di sisimu, selalu"), // putih
    gallery("1285", "Menanti sang permaisuri"), // adat
    gallery("0547", "Anggun dalam hitam"), // hitam
    gallery("9081", "Bersandar padamu"), // putih
    gallery("0993", "Di antara warisan leluhur"), // adat
    gallery("9364", "Menjagamu dalam diam"), // putih
    gallery("0395", "Rahasia berdua"), // hitam
    gallery("9515", "Senyum untukmu"), // putih
    gallery("1029", "Di bawah tirai doa"), // adat
    gallery("0490", "Dekap yang erat"), // hitam
    gallery("9282", "Bergandeng tangan"), // putih
    gallery("0906", "Melangkah berdua"), // adat
    gallery("0069", "Sedekat doa"), // putih
    gallery("0798", "Ratu sehari"), // adat
    gallery("0379", "Tawa kecil kita"), // hitam
    gallery("0764", "Anggun dalam Aesan Gede"), // adat
    gallery("9612", "Bisikan cinta"), // putih
    gallery("0099", "Tatapan yang tenang"), // hitam
    gallery("9509", "Sepasang yang serasi"), // putih
    gallery("0436", "Jarak yang menyatukan"), // hitam
    gallery("1336", "Pulang ke tempat yang sama"), // adat
    gallery("0340", "Santai bersamamu"), // hitam
    gallery("0877", "Bersanding dalam kemegahan"), // adat
    gallery("9666", "Siap melangkah"), // putih
    gallery("1060", "Gagah dalam songket"), // adat
    gallery("0654", "Gagah dan tenang"), // hitam
    gallery("9243", "Lembut seperti doa"), // putih
    gallery("1129", "Bersanding penuh syukur"), // adat
    gallery("9172", "Rumah dalam dekapan"), // putih
    gallery("1312", "Waktu seakan berhenti"), // adat
    gallery("0244", "Tetap di sisimu"), // hitam
    gallery("1219", "Restu yang kami jaga"), // adat
    gallery("9426", "Menatap hari esok"), // putih
    gallery("1111", "Senyum yang dinanti"), // adat
    gallery("0294", "Menunggu dengan sabar"), // hitam
    gallery("1172", "Kemilau emas Palembang"), // adat
    gallery("0031", "Di balik kerudung putih"), // putih
    gallery("0894", "Genggaman yang menguatkan"), // adat
    gallery("9669", "Untukmu, sepenuh hati"), // putih
    gallery("0303", "Saling melengkapi"), // hitam
    gallery("9325", "Tak ingin melepas"), // putih
    gallery("1121", "Saling menatap, saling menjaga"), // adat
    gallery("0060", "Janji di balik tudung"), // putih
    gallery("0265", "Sandaran ternyaman"), // hitam
    gallery("9871", "Anggun bergaun putih"), // putih
    gallery("0156", "Dua arah, satu tujuan"), // hitam
    gallery("0864", "Dua hati, satu adat"), // adat
    gallery("9145", "Pelukan paling hangat"), // putih
  ],
  footage: {
    title: "Our Footage",
    subtitle: "Sepenggal cerita yang kami abadikan sebelum hari bahagia.",
    // Reels pre-wedding (dikompres ke 720p ±27 MB). Bisa juga diganti tautan YouTube.
    videoUrl: asset("/video/prewedding.mp4?v=1"),
    // Sampul: bingkai detik ke-10 (busana adat Palembang), 16:9 mengikuti video lanskap
    poster: asset("/images/prewedding-poster-wide.webp?v=1"),
    clips: [
      { id: "c1", caption: "Behind the scene", url: unsplash("1515934751635-c81c6bc9a2d8", 700) },
      { id: "c2", caption: "Golden hour", url: unsplash("1550005809-91ad75fb315f", 700) },
      { id: "c3", caption: "Before the vow", url: unsplash("1546032996-6dfacbacbf3f", 700) },
    ],
  },
  weddingFilter: {
    enabled: true,
    title: "Wedding Filter",
    description:
      "Pilih bingkai Ampera atau Songket, ambil foto, lalu bagikan ke Story Instagram Anda.",
    previewImages: [asset("/images/filter/ampera.webp"), asset("/images/filter/songket.webp?v=2")],
  },

  gifts: [
    {
      id: "bca",
      bankName: "Bank Central Asia",
      bankCode: "BCA",
      logo: asset("/images/banks/bca.svg"),
      accountNumber: "7105325045",
      accountHolder: "Caessa Fretila Permata",
    },
    {
      id: "mandiri",
      bankName: "Bank Mandiri",
      bankCode: "MANDIRI",
      logo: asset("/images/banks/mandiri.svg"),
      accountNumber: "1130018299929",
      accountHolder: "Arsyiil Shiddik",
    },
  ],
  giftAddress: "", // kosong = kartu "Kirim Kado" disembunyikan
  rsvpEnabled: true,
  sheetsUrl: "https://script.google.com/macros/s/AKfycbymDNOmm6yTKFsem7hHCYdQP6YK-jkCvFJMGswXLvh7FPTk67Z237OYSwEnpIUGdtKM/exec", // lihat tools/google-sheets/README.md
  initialWishes: [
    {
      id: "w1",
      name: "Laras & Bima",
      message: "Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Tidak sabar melihat kalian di pelaminan.",
      attendance: "hadir",
      createdAt: "2026-11-20T09:12:00+07:00",
    },
    {
      id: "w2",
      name: "Tante Wulan",
      message: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fii khair. Semoga lancar sampai hari H, Nak.",
      attendance: "hadir",
      createdAt: "2026-11-18T19:40:00+07:00",
    },
    {
      id: "w3",
      name: "Rizky Ananda",
      message: "Mohon maaf belum bisa hadir karena sedang di luar kota. Doa terbaik untuk kalian berdua!",
      attendance: "tidak",
      createdAt: "2026-11-15T21:05:00+07:00",
    },
    {
      id: "w4",
      name: "Keluarga Besar Sastrowardoyo",
      message: "Semoga cinta kalian selalu tumbuh seperti taman yang dirawat dengan sabar. Selamat berbahagia!",
      attendance: "hadir",
      createdAt: "2026-11-12T08:30:00+07:00",
    },
    {
      id: "w5",
      name: "Dinda Pramesti",
      message: "Akhirnya! Dari teman satu kampus sampai pelaminan. Bahagia selalu ya, Caessa & Arsyiil.",
      attendance: "ragu",
      createdAt: "2026-11-10T13:22:00+07:00",
    },
    {
      id: "w6",
      name: "Pak Harjono",
      message: "Selamat untuk kedua mempelai dan keluarga. Semoga menjadi pasangan yang saling menguatkan.",
      attendance: "hadir",
      createdAt: "2026-11-08T07:45:00+07:00",
    },
  ],

  closingText:
    "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran dan doanya, kami ucapkan terima kasih.",
  closingFamilies: [
    "Keluarga Bapak Fiter Afriadi & Ibu Jamilah",
    "Keluarga Bapak Ruslan Abdul Gani, S.Sos & Ibu Baita, Am.Keb",
  ],

  theme: DEFAULT_THEME,
};
