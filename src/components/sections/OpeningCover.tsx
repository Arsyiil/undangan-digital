"use client";

/* eslint-disable @next/next/no-img-element -- lapisan lukisan sampul: gambar statis yang dianimasikan */
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { ORN } from "@/config/ornaments";
import { useWedding } from "@/context/WeddingContext";
import { asset } from "@/lib/asset";

/**
 * Sampul "Buka Undangan" berlapis (lukisan terpisah, lihat scripts/opening-cover.cjs):
 *
 *   A. latar kertas krem bermotif + pegunungan   (object-cover)
 *   B. rumah limas transparan di tengah           (z-10)
 *   C. pita songket & rumpun bunga sudut atas     (z-20, menempel di atas)
 *   D. hamparan bunga & daun latar depan          (z-30, menempel di bawah)
 *   E. gerbang janur kuning kiri & kanan          (z-35)
 *   UI. monogram + nama di atas atap, kartu tamu kaca di atas bunga (z-40)
 *
 * Diawali layar muat: rumah limas yang sama terisi warna dari bawah ke atas mengikuti
 * gambar yang termuat. Lalu layar muat memudar dan rumah tetap di tempatnya, sementara
 * lapisan lain hadir perlahan: latar, pita songket turun, bunga bawah naik, lalu teks.
 * Rumah limas & latarnya tampil sedikit diperbesar (1.14×).
 *
 * Dibuka: teks & kartu memudar, gerbang janur membelah ke kiri-kanan, pita songket naik &
 * bunga bawah tersibak turun, sementara kamera mundur (rumah limas zoom-out ke 1×). Setelah
 * gerbang terbuka, seluruh sampul naik seperti tirai, memperlihatkan halaman pertama.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
/** Lama tirai naik & kapan mulai (setelah gerbang janur terbuka & kamera mundur). */
const CURTAIN = 1.4;
const UI_FADE = 0.5;
const CURTAIN_AT = 1.45;
/** Gerbang janur: berayun keluar makin cepat lalu melambat. */
const GATE_EASE = [0.6, 0, 0.3, 1] as const;
/** Skala rumah limas & latar saat sampul diam; dibuka → mundur ke 1×. */
const SCENE_ZOOM = 1.14;
/** Kapan undangan di balik sampul mulai dibuka (animasi halaman pertama berjalan). */
const OPEN_AT = 0.3;
/** Tirai: mulai pelan, melaju, lalu melambat halus hingga lepas dari layar. */
const CURTAIN_EASE = [0.65, 0, 0.35, 1] as const;
/** Layar muat tampil minimal sekian detik (dan paling lama menunggu gambar sekian detik). */
const LOADER_MIN = 2.6;
const LOADER_MAX = 9;

const ART = {
  backdrop: asset("/images/cover/cover-backdrop.webp?v=1"),
  limas: asset("/images/cover/rumah-limas.webp?v=1"),
  top: asset("/images/cover/songket-top-frame.webp?v=1"),
  bottom: asset("/images/cover/floral-bottom.webp?v=1"),
  janurLeft: asset("/images/cover/janur-left.webp?v=1"),
  janurRight: asset("/images/cover/janur-right.webp?v=1"),
  damask: asset("/images/damask-cream.webp?v=1"),
};
/** Warna kertas latar, tampil sebelum gambar latar termuat. */
const PAPER = "#F7F2EA";

// Label varian: hidden → show (masuk) → leaving (teks pudar) → exit (tirai naik).
// Gerak memakai string `transform` (bukan x/y/scale terpisah) agar dijalankan GPU (WAAPI):
// tirai tetap mulus walau halaman pertama sedang menyiapkan animasinya di saat yang sama.
const curtain: Variants = {
  hidden: { transform: "translateY(0%)" },
  show: { transform: "translateY(0%)" },
  leaving: { transform: "translateY(0%)" },
  exit: { transform: "translateY(-100%)", transition: { duration: CURTAIN, ease: CURTAIN_EASE } },
};
const fadeExit: Variants = {
  hidden: {},
  show: {},
  leaving: {},
  exit: { opacity: 0, transition: { duration: 0.25, ease: "easeOut" } },
};
type Values = { opacity?: number; transform?: string };
type Timing = { duration: number; delay?: number; ease?: readonly [number, number, number, number] };
/**
 * Varian satu lapisan: `hidden` → `show` (masuk) → `leaving` (dibuka, sebelum tirai) → `exit`
 * (ikut tirai). Tiap label wajib menyebut nilainya: nilai yang tak disebut label aktif
 * dikembalikan framer-motion ke nilai `hidden`, sehingga lapisan akan muncul/hilang sendiri.
 */
function layer(hidden: Values, shown: Values, enter: Timing, open?: Values, openTiming?: Timing): Variants {
  const opened = { ...shown, ...open };
  return {
    hidden,
    show: { ...shown, transition: { ease: EASE, ...enter } },
    leaving: { ...opened, transition: { ease: GATE_EASE, ...(openTiming ?? enter) } },
    exit: opened,
  };
}
const backdrop = layer({ opacity: 0 }, { opacity: 1 }, { duration: 1.4, delay: 0.1 });
// Rumah limas & latar: sudah diperbesar sejak layar muat (rumahnya di posisi yang sama), lalu
// mundur ke 1× saat dibuka.
const scene = layer(
  { transform: `scale(${SCENE_ZOOM})` },
  { transform: `scale(${SCENE_ZOOM})` },
  { duration: 0 },
  { transform: "scale(1)" },
  { duration: 2.2, delay: 0.15, ease: [0.33, 0, 0.15, 1] },
);
const top = layer(
  { opacity: 0, transform: "translateY(-14px)" },
  { opacity: 1, transform: "translateY(0px)" },
  { duration: 1.2, delay: 0.6 },
  { opacity: 0, transform: "translateY(-32px)" },
  { duration: 1.1, delay: 0.3 },
);
const bottom = layer(
  { opacity: 0, transform: "translateY(20px)" },
  { opacity: 1, transform: "translateY(0px)" },
  { duration: 1.2, delay: 0.85 },
  { opacity: 0, transform: "translateY(35%)" },
  { duration: 1.3, delay: 0.25 },
);
/** Gerbang janur masuk dari sisi layar, lalu membelah keluar sambil sedikit berputar. */
const janur = (side: -1 | 1) =>
  layer(
    { opacity: 0, transform: `translateX(${side * 24}%) rotate(0deg)` },
    // Digeser ke tepi agar lengkung & ketupatnya tidak menutupi nama di tengah.
    { opacity: 1, transform: `translateX(${side * 9}%) rotate(0deg)` },
    { duration: 1.5, delay: 0.45 },
    { opacity: 1, transform: `translateX(${side * 108}%) rotate(${side * 3}deg)` },
    { duration: 1.5, delay: 0.2 },
  );
const janurLeft = janur(-1);
const janurRight = janur(1);
const ui: Variants = {
  hidden: { opacity: 1, transform: "translateY(0px)" },
  show: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { staggerChildren: 0.2, delayChildren: 1.3 },
  },
  leaving: { opacity: 0, transform: "translateY(-6px)", transition: { duration: UI_FADE, ease: [0.4, 0, 0.2, 1] } },
  exit: { opacity: 0, transform: "translateY(-6px)" },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
  leaving: { opacity: 1, y: 0 },
  exit: { opacity: 1, y: 0 },
};

/**
 * Satu potongan lapisan bunga: gambar lapisan yang sama, dibatasi topeng gradasi (bagian yang
 * tampil) & bergoyang pelan dari titik tumbuhnya (`origin`). Topeng antar-potongan saling
 * melengkapi, dan titik goyang di sambungan, jadi sambungannya tidak terlihat.
 */
type PieceSpec = { mask: string[]; union?: boolean; origin?: string; sway?: number; duration?: number; delay?: number };
function Piece({ src, mask, union, origin, sway, duration, delay }: PieceSpec & { src: string }) {
  const image = mask.join(", ");
  const style: CSSProperties = {
    WebkitMaskImage: image,
    maskImage: image,
    WebkitMaskComposite: mask.length > 1 ? (union ? "source-over" : "source-in") : undefined,
    maskComposite: mask.length > 1 ? (union ? "add" : "intersect") : undefined,
  };
  if (sway) {
    Object.assign(style, {
      transformOrigin: origin,
      animationDuration: `${duration ?? 7}s`,
      animationDelay: `${delay ?? 0}s`,
      "--sway": `${sway}deg`,
    });
  }
  return <img src={src} alt="" draggable={false} className={`absolute inset-0 h-full w-full ${sway ? "limas-sway" : ""}`} style={style} />;
}

const g = (dir: string, stops: string) => `linear-gradient(${dir}, ${stops})`;
/** Pita songket (atas) + tengah diam; daun palem kiri & kanan di bawah pita bergoyang dari pangkalnya. */
const TOP_PIECES: PieceSpec[] = [
  { mask: [g("to bottom", "#000 22%, transparent 30%"), g("to right", "transparent 34%, #000 42%, #000 58%, transparent 66%")], union: true },
  {
    mask: [g("to bottom", "transparent 22%, #000 30%"), g("to right", "#000 34%, transparent 42%")],
    origin: "6% 24%",
    sway: 1,
    duration: 6.6,
  },
  {
    mask: [g("to bottom", "transparent 22%, #000 30%"), g("to left", "#000 34%, transparent 42%")],
    origin: "94% 24%",
    sway: 1,
    duration: 7.2,
    delay: -3.4,
  },
];
/**
 * Rumpun kiri & kanan (dirapatkan ke sudut) bergoyang dari sudut bawah; tengah hanya hamparan
 * tipis. Lapisannya juga diturunkan (-bottom) agar bunga di bawah rumah limas tidak terlalu banyak.
 */
const BOTTOM_PIECES: PieceSpec[] = [
  { mask: [g("to right", "#000 20%, transparent 40%")], origin: "0% 100%", sway: 1.6, duration: 7.4 },
  { mask: [g("to left", "#000 20%, transparent 40%")], origin: "100% 100%", sway: 1.6, duration: 8, delay: -3.8 },
  {
    mask: [g("to right", "transparent 20%, #000 40%, #000 60%, transparent 80%"), g("to bottom", "transparent 50%, #000 72%")],
    origin: "50% 100%",
    sway: 0.6,
    duration: 9,
    delay: -2,
  },
];

/** Teks emas bergradasi (seperti tinta emas pada lukisan). */
const GOLD_TEXT = "bg-[linear-gradient(180deg,#C9A458_0%,#A47C34_55%,#7E5B22_100%)] bg-clip-text text-transparent";

function Monogram({ first, second }: { first: string; second: string }) {
  const crown = ORN.aesanCrown;
  return (
    <div className="flex flex-col items-center">
      <img src={crown.src} alt="" width={crown.w} height={crown.h} draggable={false} className="w-11 drop-shadow-sm" />
      <div className="relative -mt-1 grid size-[3.6rem] place-items-center rounded-full border border-[#B8924A]/70">
        <div className="absolute inset-[3px] rounded-full border border-[#B8924A]/35" />
        <span className={`font-script text-[26px] leading-none ${GOLD_TEXT} px-1`}>
          {first.charAt(0)}
          <span className="text-[16px]">&amp;</span>
          {second.charAt(0)}
        </span>
      </div>
    </div>
  );
}

function Flourish({ flip }: { flip?: boolean }) {
  return (
    <svg width="44" height="10" viewBox="0 0 44 10" fill="none" aria-hidden className={flip ? "-scale-x-100" : undefined}>
      <path d="M0 5h30" stroke="#A47C34" strokeWidth="0.8" />
      <path d="M33 5l4-3.5L41 5l-4 3.5z" stroke="#A47C34" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * Rumah limas pada posisinya di panggung (dipakai layar muat & sampul, jadi letaknya sama persis).
 * Alasnya di ~79% tinggi panggung saat diperbesar (SCENE_ZOOM), atapnya di bawah judul.
 */
function LimasHouse({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[18cqh] flex justify-center">
      <img
        src={ART.limas}
        alt="Rumah limas Palembang"
        width={1100}
        height={1467}
        draggable={false}
        className={`h-[min(50cqh,110cqw)] w-auto max-w-none ${className}`}
        style={style}
      />
    </div>
  );
}

function CoverScreen({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  const { config, guestName } = useWedding();
  const reduce = useReducedMotion();
  const first = config.brideNickname;
  const second = config.groomNickname;
  const p = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).formatToParts(new Date(config.eventDateIso));
  const part = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  const dateLabel = `${part("weekday")}, ${part("day")} . ${part("month")} . ${part("year")}`;

  // Kunci gulir selama sampul tampil; dilepas saat sampul selesai naik & dilepas dari DOM.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sampul undangan"
      data-lenis-prevent
      // Saat dibuka, goyangan bunga dihentikan agar browser hanya menggeser satu lapisan (tirai).
      className={`fixed inset-0 z-[70] overflow-hidden ${opening ? "pointer-events-none [&_.limas-sway]:[animation-play-state:paused]" : ""}`}
      style={{
        backgroundColor: PAPER,
        backgroundImage: `url(${ART.damask})`,
        backgroundSize: "300px 300px",
      }}
      variants={reduce ? fadeExit : curtain}
      initial={reduce ? false : "hidden"}
      animate={opening ? "leaving" : "show"}
      exit="exit"
    >
      {/* Panggung potret: memenuhi layar ponsel; di layar lebar tetap berproporsi lukisan di
          tengah, sisi kiri-kanannya kertas krem bermotif. Ukuran lapisan dalam cqw/cqh panggung. */}
      <div
        className="absolute inset-y-0 left-1/2 w-[min(100vw,62svh)] -translate-x-1/2 overflow-hidden [container-type:size] lg:shadow-[0_0_70px_rgba(90,35,20,0.22)]"
        style={{ backgroundColor: PAPER }}
      >
        {/* A + B. Latar & rumah limas: diperbesar saat diam, mundur ke 1× saat dibuka */}
        <motion.div variants={scene} className="absolute inset-0 z-10" style={{ transformOrigin: "50% 50%" }}>
          <motion.img variants={backdrop} src={ART.backdrop} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <LimasHouse />
        </motion.div>

        {/* C. Pita songket & bunga sudut atas: pita & bunga sepatu diam, daun palem di bawahnya bergoyang */}
        <motion.div variants={top} className="pointer-events-none absolute top-0 left-1/2 z-20 aspect-[1800/1013] w-[115cqw] -translate-x-1/2">
          {TOP_PIECES.map((piece, i) => (
            <Piece key={i} src={ART.top} {...piece} />
          ))}
        </motion.div>

        {/* D. Bunga & daun latar depan: rumpun kiri & kanan bergoyang; di tengah hanya hamparan rendah
            agar tidak menumpuk di balik kartu tamu */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-[15cqw] z-30 flex justify-center">
          <motion.div variants={bottom} className="relative aspect-[1800/1013] w-[125cqw] shrink-0">
            {BOTTOM_PIECES.map((piece, i) => (
              <Piece key={i} src={ART.bottom} {...piece} />
            ))}
          </motion.div>
        </div>

        {/* E. Gerbang janur kuning: bergoyang pelan dari pangkal atasnya, membelah keluar saat dibuka */}
        <motion.div variants={janurLeft} className="pointer-events-none absolute inset-0 z-[35]">
          <img
            src={ART.janurLeft}
            alt=""
            draggable={false}
            className="limas-sway h-full w-full object-cover"
            style={{ transformOrigin: "8% 0%", animationDuration: "8s", "--sway": "0.6deg" } as CSSProperties}
          />
        </motion.div>
        <motion.div variants={janurRight} className="pointer-events-none absolute inset-0 z-[35]">
          <img
            src={ART.janurRight}
            alt=""
            draggable={false}
            className="limas-sway h-full w-full object-cover"
            style={{ transformOrigin: "92% 0%", animationDuration: "8.6s", animationDelay: "-4s", "--sway": "0.6deg" } as CSSProperties}
          />
        </motion.div>

        {/* UI */}
        <motion.div variants={ui} className="absolute inset-0 z-40">
          {/* Cahaya krem lembut di balik judul agar tetap terbaca di atas lengkung janur */}
          <div className="absolute inset-x-0 top-[max(4.5rem,9cqh)] h-[30cqh] bg-[radial-gradient(ellipse_46%_50%_at_50%_50%,rgba(250,246,240,0.92)_0%,rgba(250,246,240,0.6)_55%,transparent_100%)]" />
          <header className="absolute inset-x-0 top-[max(5.5rem,11.5cqh)] flex flex-col items-center px-6 text-center">
            <motion.div variants={rise}>
              <Monogram first={first} second={second} />
            </motion.div>
            <motion.p variants={rise} className={`mt-3 font-display text-[13px] font-semibold tracking-[0.22em] uppercase ${GOLD_TEXT}`}>
              The Wedding of
            </motion.p>
            <motion.h1
              variants={rise}
              className={`font-script text-[clamp(2.2rem,11cqw,3.6rem)] leading-[1.25] font-normal text-balance ${GOLD_TEXT} px-2 drop-shadow-[0_1px_0_rgba(255,250,240,0.6)]`}
            >
              {first} &amp; {second}
            </motion.h1>
            <motion.p variants={rise} className="flex items-center gap-2 font-display text-[16px] font-medium tracking-wide text-[#5E4524]">
              <Flourish flip />
              {dateLabel}
              <Flourish />
            </motion.p>
          </header>

          <motion.section
            variants={rise}
            className="absolute bottom-[max(6.5rem,13cqh)] left-1/2 flex w-[min(76cqw,330px)] -translate-x-1/2 flex-col items-center gap-1 rounded-2xl border border-[#C7A462]/80 bg-[#FBF6EE]/65 px-5 pt-5 pb-5 text-center shadow-[0_12px_32px_-10px_rgba(70,20,15,0.45)] ring-1 ring-white/50 ring-inset backdrop-blur-md"
          >
            <span className="font-sans text-[12px] leading-[18px] text-[#6B5236]">Kepada Yth. Bapak/Ibu/Saudara/i</span>
            <p className="min-h-[1lh] font-display text-[24px] leading-8 font-semibold text-[#8A6327] italic">{guestName}</p>
            <button
              type="button"
              onClick={onOpen}
              aria-label="Buka undangan"
              style={{ animation: "opening-float 3.5s ease-in-out infinite" }}
              className="mt-3 inline-flex items-center gap-2.5 rounded-full bg-[linear-gradient(180deg,#9A2328_0%,#6E1418_100%)] px-6 py-2.5 font-display text-[17px] font-semibold text-[#F7E9CC] shadow-[0_6px_16px_-6px_rgba(90,15,15,0.7)] ring-2 ring-[#D4AE63] ring-offset-2 ring-offset-[#F3E7D3]/60 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            >
              Buka Undangan
              <MailOpen className="size-[18px]" strokeWidth={1.6} />
            </button>
          </motion.section>
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Gambar yang ditunggu layar muat (lapisan sampul + mahkota monogram). */
const PRELOAD = [ART.backdrop, ART.limas, ART.top, ART.bottom, ORN.aesanCrown.src];

/**
 * Layar muat: rumah limas pudar di atas kertas, terisi warna dari bawah ke atas mengikuti
 * progres. Posisi & ukuran rumahnya sama persis dengan sampul, jadi saat layar ini memudar
 * rumahnya tetap diam di tempat.
 */
function Loader({ progress }: { progress: number }) {
  const { config } = useWedding();
  const pct = Math.round(progress * 100);
  const fill = { transition: "clip-path 0.3s ease-out" };
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Memuat undangan ${pct}%`}
      className="fixed inset-0 z-[71] overflow-hidden"
      style={{ backgroundColor: PAPER, backgroundImage: `url(${ART.damask})`, backgroundSize: "300px 300px" }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
    >
      <div
        className="absolute inset-y-0 left-1/2 w-[min(100vw,62svh)] -translate-x-1/2 overflow-hidden [container-type:size] lg:shadow-[0_0_70px_rgba(90,35,20,0.22)]"
        style={{ backgroundColor: PAPER }}
      >
        {/* Ukuran, posisi & skala sama dengan LimasHouse di sampul */}
        <div className="absolute inset-0" style={{ transform: `scale(${SCENE_ZOOM})` }}>
          <div className="absolute inset-x-0 bottom-[18cqh] flex justify-center">
            <div className="relative" style={{ animation: "opening-loader-in 0.9s ease-out both" }}>
              {/* Rumah pudar (sketsa) + rumah berwarna yang terisi dari bawah */}
              <img
                src={ART.limas}
                alt=""
                width={1100}
                height={1467}
                draggable={false}
                className="h-[min(50cqh,110cqw)] w-auto max-w-none opacity-30 grayscale-[0.85] sepia-[0.35]"
              />
              <img
                src={ART.limas}
                alt=""
                width={1100}
                height={1467}
                draggable={false}
                className="absolute inset-0 h-full w-full"
                style={{ ...fill, clipPath: `inset(${100 - pct}% 0 0 0)` }}
              />
            </div>
          </div>
        </div>

        <div
          className="absolute inset-x-0 bottom-[max(3.5rem,8cqh)] flex flex-col items-center gap-3 px-6 text-center"
          style={{ animation: "opening-loader-in 1s 0.3s ease-out both" }}
        >
          <p className={`font-script text-[clamp(1.9rem,9cqw,2.6rem)] leading-tight ${GOLD_TEXT} px-2`}>
            {config.brideNickname} &amp; {config.groomNickname}
          </p>
          <div className="h-[2px] w-40 overflow-hidden rounded-full bg-[#C7A462]/25">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#C9A458,#8C6A2A)]" style={{ width: `${pct}%`, transition: "width 0.3s ease-out" }} />
          </div>
          <p className="font-sans text-[11px] tracking-[0.25em] text-[#7A5C33] uppercase tabular-nums">Memuat undangan · {pct}%</p>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Progres muat 0–1: menunggu gambar sampul & huruf, tapi tidak lebih cepat dari LOADER_MIN
 * (agar pembukaan tidak terburu-buru) dan tidak lebih lama dari LOADER_MAX.
 */
function useLoadProgress(minSeconds: number) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let done = 0;
    let raf = 0;
    const total = PRELOAD.length + 1;
    const count = () => {
      done += 1;
    };
    for (const src of PRELOAD) {
      const img = new Image();
      img.src = src;
      img.decode().then(count, count);
    }
    document.fonts.ready.then(count, count);
    const t0 = performance.now();
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      const time = Math.min(1, t / minSeconds);
      const eased = 1 - (1 - time) ** 2;
      const p = t > LOADER_MAX ? eased : Math.min(done / total, eased);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [minSeconds]);
  return progress;
}

/**
 * `onStart` dipanggil langsung di dalam klik (musik harus dimulai dari gesture pengguna).
 * `onDone` membuka undangan (`opened`) begitu tombol ditekan; sampul lalu keluar dengan animasi
 * tirai (exit) sesaat kemudian, saat halaman pertama sudah siap & animasi pembukanya berjalan.
 */
export function OpeningCover({ onStart, onDone }: { onStart: () => void; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const [lifted, setLifted] = useState(false);
  const progress = useLoadProgress(reduce ? 1.2 : LOADER_MIN);
  const [loaded, setLoaded] = useState(false);

  // Berhenti sejenak di 100% sebelum layar muat memudar ke sampul.
  useEffect(() => {
    if (progress < 1) return;
    const timer = window.setTimeout(() => setLoaded(true), 350);
    return () => window.clearTimeout(timer);
  }, [progress]);

  // Kunci gulir selama layar muat (sampul memasang kuncinya sendiri saat tampil).
  useEffect(() => {
    if (loaded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [loaded]);

  // Undangan dibuka (`onDone`) sesaat setelah tombol ditekan, ketika di layar hanya teks yang
  // memudar; pekerjaan berat halaman pertama selesai di balik sampul. Tirai baru naik sesudahnya,
  // jadi tirai tidak tersendat dan animasi halaman pertama sedang berjalan saat tersingkap.
  useEffect(() => {
    if (!opening) return;
    const done = window.setTimeout(onDone, (reduce ? 0 : OPEN_AT) * 1000);
    const lift = window.setTimeout(() => setLifted(true), (reduce ? 0 : CURTAIN_AT) * 1000);
    return () => {
      window.clearTimeout(done);
      window.clearTimeout(lift);
    };
  }, [opening, reduce, onDone]);

  const open = () => {
    if (opening) return;
    onStart();
    setOpening(true);
  };

  return (
    <>
      <AnimatePresence>{!loaded && <Loader key="loader" progress={progress} />}</AnimatePresence>
      <AnimatePresence>{loaded && !lifted && <CoverScreen key="cover" opening={opening} onOpen={open} />}</AnimatePresence>
    </>
  );
}
