"use client";

/* eslint-disable @next/next/no-img-element -- lapisan lukisan sampul: gambar statis yang dianimasikan */
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useState } from "react";
import { PaperCard } from "@/components/ui/PaperCard";
import { MonogramCrest } from "@/components/ui/Songket";
import { SongketButton } from "@/components/ui/SongketButton";
import { useWedding } from "@/context/WeddingContext";
import { ribbonDate } from "@/lib/format";
import { ART, BACKDROP_FIT, PAPER, SCENE_PRELOAD } from "./OpeningScene";

/**
 * Layar muat + teks, kartu tamu & tombol "Buka Undangan" di atas adegan pembuka (OpeningScene),
 * yang melukis seluruh latarnya. Tombol ditekan: teks naik sambil memudar dan adegan berjalan
 * di bawahnya tanpa pergantian gambar, jadi tidak ada sambungan yang terlihat.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
/** Kapan undangan di balik sampul mulai dibuka (teks panel foto desktop dll.). */
const OPEN_AT = 0.3;
/** Layar muat tampil minimal sekian detik (dan paling lama menunggu gambar sekian detik). */
const LOADER_MIN = 2.6;
const LOADER_MAX = 9;

/**
 * Panggung sampul menempati tempat yang sama dengan kolom isi undangan (InvitationContent):
 * memenuhi layar ponsel; di tablet kolom 500px di tengah; di desktop kolom kanan 480/500px.
 */
const STAGE =
  "absolute inset-y-0 left-1/2 w-full max-w-[500px] -translate-x-1/2 overflow-hidden [container-type:size] " +
  "lg:right-0 lg:left-auto lg:w-[480px] lg:max-w-none lg:translate-x-0 xl:w-[500px]";

const ui: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.2, delayChildren: 1.3 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
};

/** Teks emas bergradasi (seperti tinta emas pada lukisan). */
const GOLD_TEXT = "bg-[linear-gradient(180deg,#C9A458_0%,#A47C34_55%,#7E5B22_100%)] bg-clip-text text-transparent";

function Flourish({ flip }: { flip?: boolean }) {
  return (
    <svg width="44" height="10" viewBox="0 0 44 10" fill="none" aria-hidden className={flip ? "-scale-x-100" : undefined}>
      <path d="M0 5h30" stroke="#A47C34" strokeWidth="0.8" />
      <path d="M33 5l4-3.5L41 5l-4 3.5z" stroke="#A47C34" strokeWidth="0.8" />
    </svg>
  );
}

function CoverScreen({ onOpen }: { onOpen: () => void }) {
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

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sampul undangan"
      data-lenis-prevent
      className="fixed inset-0 z-[70] overflow-hidden"
      initial={reduce ? false : "hidden"}
      animate="show"
      exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-16%)", pointerEvents: "none" }}
      transition={{ duration: 1.1, ease: [0.5, 0, 0.3, 1], opacity: { duration: 0.7, ease: "easeOut" } }}
    >
      <div className={STAGE}>
        {/* UI */}
        <motion.div variants={ui} className="absolute inset-0 z-40">
          {/* Cahaya krem lembut di balik judul agar tetap terbaca di atas langit lukisan */}
          <div className="absolute inset-x-0 top-[max(3.75rem,9cqh,17cqw)] h-[30cqh] bg-[radial-gradient(ellipse_46%_50%_at_50%_50%,rgba(250,246,240,0.92)_0%,rgba(250,246,240,0.6)_55%,transparent_100%)]" />
          <header className="absolute inset-x-0 top-[max(3.75rem,9cqh,17cqw)] flex flex-col items-center px-6 text-center">
            <motion.div variants={rise}>
              <MonogramCrest a={first.charAt(0)} b={second.charAt(0)} ribbon={ribbonDate(config.eventDateIso)} className="h-[14.5cqh] w-auto" />
            </motion.div>
            <motion.p variants={rise} className={`mt-1.5 font-display text-[13px] font-semibold tracking-[0.22em] uppercase ${GOLD_TEXT}`}>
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
            className="absolute bottom-[max(6.5rem,13cqh)] left-1/2 flex w-[min(76cqw,330px)] -translate-x-1/2 isolate flex-col items-center gap-1 px-5 pt-6 pb-6 text-center"
          >
            <PaperCard />
            <span className="font-sans text-[12px] leading-[18px] text-[#6B5236]">Kepada Yth. Bapak/Ibu/Saudara/i</span>
            <p className="min-h-[1lh] font-display text-[24px] leading-8 font-semibold text-[#8A6327] italic">{guestName}</p>
            <SongketButton onClick={onOpen} ariaLabel="Buka undangan" className="mt-3">
              Buka Undangan
            </SongketButton>
          </motion.section>
        </motion.div>
      </div>
    </motion.div>
  );
}

/**
 * Layar muat: lukisan Ampera pudar di atas kertas, terisi warna dari bawah ke atas mengikuti
 * progres. Letaknya sama persis dengan sampul, jadi saat layar ini memudar lukisannya tetap diam.
 */
function Loader({ progress }: { progress: number }) {
  const { config } = useWedding();
  const pct = Math.round(progress * 100);
  // Batas warnanya dibuat lembut seperti cat air yang merembes naik.
  const edge = progress * 125;
  const fill = `linear-gradient(to top, #000 ${edge - 25}%, transparent ${edge}%)`;
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Memuat undangan ${pct}%`}
      className="fixed inset-0 z-[71] overflow-hidden"
      style={{ backgroundColor: PAPER }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
    >
      <div className={STAGE}>
        {/* Lukisan pudar (sketsa) + lukisan berwarna yang terisi dari bawah, di letak yang sama dengan sampul */}
        <div className="absolute inset-0" style={{ animation: "opening-loader-in 0.9s ease-out both" }}>
          <img src={ART.backdrop} alt="" draggable={false} className={`${BACKDROP_FIT} opacity-25 grayscale-[0.85] sepia-[0.35]`} />
          <img src={ART.backdrop} alt="" draggable={false} className={BACKDROP_FIT} style={{ WebkitMaskImage: fill, maskImage: fill }} />
        </div>

        <div
          className="absolute inset-x-0 top-[22cqh] flex flex-col items-center gap-3 px-6 text-center"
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
    const total = SCENE_PRELOAD.length + 1;
    const count = () => {
      done += 1;
    };
    for (const src of SCENE_PRELOAD) {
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
 * `onDone` membuka undangan (`opened`) sesaat setelah adegan pembuka mulai berjalan.
 */
export function OpeningCover({ onStart, onDone }: { onStart: () => void; onDone: () => void }) {
  const reduce = useReducedMotion();
  const { phase, setPhase } = useWedding();
  const progress = useLoadProgress(reduce ? 1.2 : LOADER_MIN);

  // Berhenti sejenak di 100% sebelum layar muat memudar ke sampul.
  useEffect(() => {
    if (progress < 1) return;
    const timer = window.setTimeout(() => setPhase("cover"), 350);
    return () => window.clearTimeout(timer);
  }, [progress, setPhase]);

  useEffect(() => {
    if (phase !== "play") return;
    const done = window.setTimeout(onDone, reduce ? 0 : OPEN_AT * 1000);
    return () => window.clearTimeout(done);
  }, [phase, reduce, onDone]);

  const open = () => {
    if (phase !== "cover") return;
    onStart();
    setPhase("play");
  };

  return (
    <>
      <AnimatePresence>{phase === "loading" && <Loader key="loader" progress={progress} />}</AnimatePresence>
      <AnimatePresence>{phase === "cover" && <CoverScreen key="cover" onOpen={open} />}</AnimatePresence>
    </>
  );
}
