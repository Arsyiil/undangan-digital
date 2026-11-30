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
  title: string;
  description: string;
  filterUrl: string;
  previewImage: string;
}

export interface LiveStream {
  title: string;
  description: string;
  streamUrl: string;
  platform: string;
  /** Opsional: URL embed (mis. https://www.youtube.com/embed/VIDEO_ID). */
  embedUrl?: string;
}

export interface GiftAccount {
  id: string;
  bankName: string;
  bankCode: string;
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

  // Galeri, footage, filter, siaran
  photos: WeddingPhotos;
  /**
   * Video "motion" mempelai yang diputar di bingkai foto mempelai (mp4/webm, tanpa suara).
   * Kosong = foto mempelai dengan gerak perlahan.
   */
  coupleVideos: { groom: string; bride: string };
  /** Bingkai bunga bergerak di sekitar foto. Isi null untuk mematikan. */
  photoFrameFlorals: PhotoFrameFlorals | null;
  gallery: GalleryItem[];
  /** Video singkat "Save the Date" (opsional), diputar di seksi Save the Date. */
  saveTheDateVideo?: { videoUrl: string; poster: string };
  footage: Footage;
  weddingFilter: WeddingFilter;
  liveStream: LiveStream;

  // Hadiah, RSVP, ucapan
  gifts: GiftAccount[];
  giftAddress: string;
  rsvpEnabled: boolean;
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
  groomParents: "Putra dari Bapak Ruslan Abdul Gani, S.Sos & Ibu Baita, Am.Keb",
  groomSocial: {
    platform: "instagram",
    // Isi dengan akun Instagram mempelai pria, mis. "@username". Kosong = tombol disembunyikan.
    handle: "",
    url: "https://instagram.com/",
  },
  brideNickname: "Caessa",
  brideFullName: "Apt. Caessa Fretila Permata",
  brideParents: "Putri dari Bapak Fiter Afriadi & Ibu Jamilah",
  brideSocial: {
    platform: "instagram",
    // Isi dengan akun Instagram mempelai wanita, mis. "@username". Kosong = tombol disembunyikan.
    handle: "",
    url: "https://instagram.com/",
  },
  coupleTitle: "The Wedding of",
  coupleHeadline: "Two souls intertwined, a love that will bind",
  hashtag: "#CaessaArsyiilForever",

  greeting: "Assalamualaikum Warahmatullahi Wabarakatuh",
  introText:
    "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami. Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  verseText:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berpikir.",
  verseSource: "QS. Ar-Rum : 21",
  defaultGuestName: "Tamu Undangan",
  musicUrl: asset("/audio/wedding-theme.mp3"),

  story: [
    {
      id: "first-meet",
      title: "First Meet",
      dateLabel: "Agustus 2019",
      story:
        "Kami pertama kali bertemu di sebuah lokakarya arsitektur di Yogyakarta. Sebuah percakapan singkat tentang jendela kayu tua berubah menjadi obrolan panjang hingga senja.",
      quote: "Some conversations feel like coming home.",
    },
    {
      id: "first-date",
      title: "First Date",
      dateLabel: "Maret 2020",
      story:
        "Kencan pertama kami sederhana: secangkir kopi di sudut kota dan hujan yang tak kunjung reda. Sejak hari itu, kami belajar bahwa hal-hal kecil bisa terasa begitu berarti.",
      quote: "And then the rain made it unforgettable.",
    },
    {
      id: "lamaran",
      title: "The Proposal",
      dateLabel: "Juni 2026",
      story:
        "Di hadapan kedua keluarga, kami mengikat janji untuk melangkah bersama. Restu orang tua menjadi doa terindah yang mengawali perjalanan baru ini.",
    },
    {
      id: "forever",
      title: "We're Forever",
      dateLabel: "Januari 2027",
      story:
        "Dengan izin Allah, kami memilih untuk saling menggenggam dalam ikatan suci pernikahan — menua bersama, bertumbuh bersama, dan pulang ke tempat yang sama.",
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
    },
  ],

  dresscode: {
    title: "Dresscode",
    note: "Dengan penuh hormat, kami mengundang Anda mengenakan busana bernuansa earth tone agar momen kebersamaan ini terasa serasi.",
    maleLabel: "Men",
    maleAttire: "Batik lengan panjang atau kemeja formal dengan celana bahan gelap.",
    femaleLabel: "Women",
    femaleAttire: "Kebaya, gaun, atau busana muslim formal dengan warna lembut.",
    palette: ["#8A9A7B", "#C8B79A", "#A47551", "#5E6B54", "#E8DCC8"],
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
    cover: unsplash("1537633552985-df8429e8048b", 1600),
    groom: unsplash("1595407753234-0882f1e77954", 900),
    bride: asset("/images/bride.webp?v=1"),
  },
  gallery: [
    { id: "g1", caption: "Langkah pertama", url: unsplash("1465495976277-4387d4b0b4c6") },
    { id: "g2", caption: "Senja di kota", url: unsplash("1522673607200-164d1b6ce486") },
    { id: "g3", caption: "Tawa yang sama", url: unsplash("1606800052052-a08af7148866") },
    { id: "g4", caption: "Genggaman", url: unsplash("1583939003579-730e3918a45a") },
    { id: "g5", caption: "Perayaan kecil", url: unsplash("1511285560929-80b456fea0bc") },
    { id: "g6", caption: "Janji", url: unsplash("1525258946800-98cfd641d0de") },
    { id: "g7", caption: "Bunga & doa", url: unsplash("1520854221256-17451cc331bf") },
    { id: "g8", caption: "Meja untuk kita", url: unsplash("1530023367847-a683933f4172") },
    { id: "g9", caption: "Pulang", url: unsplash("1460978812857-470ed1c77af0") },
  ],
  saveTheDateVideo: {
    videoUrl: asset("/video/save-the-date-ampera.mp4?v=1"),
    poster: asset("/images/save-the-date-ampera-poster.webp?v=1"),
  },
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
    title: "Wedding Filter",
    description:
      "Abadikan kehadiranmu dengan filter Instagram eksklusif kami, lalu tandai akun kami di story agar kami bisa ikut merayakan bersamamu.",
    filterUrl: "https://www.instagram.com/",
    previewImage: unsplash("1532712938310-34cb3982ef74", 800),
  },
  liveStream: {
    title: "Live Streaming",
    description:
      "Bagi keluarga dan sahabat yang berhalangan hadir, saksikan prosesi akad nikah kami secara langsung.",
    streamUrl: "https://www.youtube.com/",
    platform: "YouTube Live",
    embedUrl: "",
  },

  gifts: [
    {
      id: "bca",
      bankName: "Bank Central Asia",
      bankCode: "BCA",
      accountNumber: "1234567890",
      accountHolder: "Caessa Fretila Permata",
    },
    {
      id: "mandiri",
      bankName: "Bank Mandiri",
      bankCode: "MANDIRI",
      accountNumber: "1370012345678",
      accountHolder: "Arsyiil Shiddik",
    },
  ],
  giftAddress: "", // kosong = kartu "Kirim Kado" disembunyikan
  rsvpEnabled: true,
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
