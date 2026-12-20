"use client";

/* eslint-disable @next/next/no-img-element -- lapisan lukisan adegan pembuka: gambar statis yang dianimasikan */
import { motion, MotionConfig, useInView, useReducedMotion, type Variants } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { WaterCanvas } from "@/components/motion/WaterCanvas";
import { GOLD_BORDER } from "@/components/ui/GoldBorder";
import { MonogramCrest, SONGKET } from "@/components/ui/Songket";
import { useWedding } from "@/context/WeddingContext";
import { asset } from "@/lib/asset";
import { ribbonDate } from "@/lib/format";

/**
 * Adegan pembuka: satu panggung setinggi layar yang dipakai dua kali.
 *
 *   phase "cover": diam sebagai latar sampul "Buka Undangan" (teks & kartunya di OpeningCover).
 *   phase "play" : tombol ditekan → kamera mendekat ke Jembatan Ampera, lalu dekor tumbuh
 *                  bergiliran dan panel marun membesar dari tengah membawa nama mempelai.
 *   phase "done" : sama dengan akhir "play"; gulir dibuka.
 *
 * Detik ke- (sejak tombol ditekan):
 *   0.0  kamera berjalan melewati gapura ukir; Jembatan Ampera mendekat
 *   1.3  bunga ukir mekar dari keempat sudut: bawah (1.3) lalu atas (1.8)
 *   3.3  panel berpucuk membesar dari tengah, garis emasnya tergambar (4.2)
 *   4.4  monogram, nama & tanggal; lalu kelopak melati berjatuhan pelan
 *
 * Gerak memakai string `transform` agar dijalankan GPU (WAAPI).
 */

export const ART = {
  /** Jembatan Ampera di atas Sungai Musi, semarun halaman isi: satu lukisan utuh setinggi layar, dan bidang airnya (scripts/ampera-marun.cjs). */
  backdrop: asset("/images/cover/ampera-marun.webp?v=1"),
  water: asset("/images/cover/ampera-water-mask.webp?v=1"),
  /** Gapura ukir & bunga sudut, senada dengan bingkai isi undangan (scripts/opening-gate.cjs). */
  gate: asset("/images/cover/gate.webp?v=1"),
  peony: asset("/images/cover/peony.webp?v=1"),
};
/** Gambar yang ditunggu layar muat. */
export const SCENE_PRELOAD = [...Object.values(ART), SONGKET.cartouche, GOLD_BORDER];
/** Warna langitnya, tampil sebelum gambar latar termuat. */
export const SKY = "#4A1A20";
/** Letak lukisan di panggung (dipakai juga oleh layar muat agar sambungannya tak terlihat). */
export const BACKDROP_FIT = "absolute inset-0 h-full w-full object-cover object-[42%_38%]";
/** Panel sudah memenuhi layar & nama terbaca: gulir dibuka. */
const READY_AT = 5.2;

const OUT = [0.22, 1, 0.36, 1] as const;
const PUSH = [0.5, 0, 0.2, 1] as const;
type Ease = readonly [number, number, number, number];
type Frame = { opacity?: number; transform?: string };

/** Lapisan yang sudah ada di sampul: hadir setelah layar muat, lalu bergerak saat dibuka. */
function coverLayer(from: Frame, cover: Frame, enter: { duration: number; delay: number }, play: Frame, t: { duration: number; delay?: number; ease?: Ease }): Variants {
  return {
    loading: from,
    cover: { ...cover, transition: { ease: OUT, ...enter } },
    play: { ...cover, ...play, transition: { ease: PUSH, ...t } },
  };
}
/** Dekor baru: tersembunyi di sampul, tumbuh pada detik `delay`. */
function growLayer(from: Frame, to: Frame, delay: number, duration: number, ease: Ease = OUT): Variants {
  const hidden = { opacity: 0, ...from };
  return { loading: hidden, cover: hidden, play: { opacity: 1, ...to, transition: { delay, duration, ease, opacity: { delay, duration: duration * 0.45, ease: "easeOut" } } } };
}

const backdrop = coverLayer({ opacity: 0 }, { opacity: 1 }, { duration: 1.4, delay: 0.1 }, {}, { duration: 0 });
// Kamera mendekat ke menara Ampera.
const still: Frame = { transform: "scale(1)" };
const far = coverLayer(still, still, { duration: 0, delay: 0 }, { transform: "scale(1.16)" }, { duration: 4.4 });
/** Gapura sampul: pintu masuk yang dilewati kamera. Di akhir geraknya sisa tepi yang masih tampak memudar. */
const gate: Variants = {
  loading: { opacity: 0, transform: "scale(1.07)" },
  cover: { opacity: 1, transform: "scale(1)", transition: { duration: 1.5, delay: 0.35, ease: OUT } },
  play: { opacity: [1, 1, 0], transform: "scale(1.85)", transition: { duration: 3, ease: [0.45, 0, 0.5, 1], opacity: { duration: 3, times: [0, 0.75, 1] } } },
};
/** Lebar gambar 1170px = lebar panggung; hanya batang tiang yang memanjang mengikuti tinggi layar. */
const GATE_STYLE: CSSProperties = {
  transformOrigin: "50% 45%",
  borderStyle: "solid",
  borderWidth: 0,
  borderImageSource: `url(${ART.gate})`,
  borderImageSlice: "820 0 579 0 fill",
  borderImageWidth: "70.1cqw 0 49.5cqw 0",
  borderImageRepeat: "stretch",
};

/** Bunga sudut; gambarnya untuk kiri atas, sudut lain dicerminkan. */
const CORNERS = [
  { flip: "-scale-y-100", at: 1.3 },
  { flip: "-scale-100", at: 1.5 },
  { flip: "", at: 1.8 },
  { flip: "-scale-x-100", at: 2 },
].map((c) => ({ ...c, variants: growLayer({ transform: "rotate(-38deg) scale(0.25)" }, { transform: "rotate(0deg) scale(1)" }, c.at, 2) }));

const panel = growLayer({ transform: "scale(0.3, 0.22)" }, { transform: "scale(1, 1)" }, 3.3, 1.5, [0.3, 0, 0.1, 1]);
const line: Variants = {
  loading: { pathLength: 0, opacity: 0 },
  cover: { pathLength: 0, opacity: 0 },
  play: { pathLength: 1, opacity: 1, transition: { pathLength: { delay: 4.2, duration: 2.2, ease: [0.4, 0, 0.2, 1] }, opacity: { delay: 4.2, duration: 0.2 } } },
};
const text = (order: number) => growLayer({ transform: "translateY(14px)" }, { transform: "translateY(0px)" }, 4.4 + order * 0.2, 1.2);

function swayStyle(origin: string, sway: number, duration: number, delay: number) {
  return { transformOrigin: origin, animationDuration: `${duration}s`, animationDelay: `${delay}s`, "--sway": `${sway}deg` } as CSSProperties;
}

function CornerFlowers() {
  return CORNERS.map(({ flip, variants }, i) => (
    <div key={i} aria-hidden className={`pointer-events-none absolute inset-0 z-[35] ${flip}`}>
      <motion.div variants={variants} className="absolute top-[2.6cqw] left-[0.8cqw] w-[min(42cqw,25cqh)]" style={{ transformOrigin: "0% 0%" }}>
        <img src={ART.peony} alt="" width={474} height={522} draggable={false} className="limas-sway h-auto w-full" style={swayStyle("0% 0%", 1.1, 6.6 + i * 0.6, -1.9 * i)} />
      </motion.div>
    </div>
  ));
}

/**
 * Bidang panel berpucuk seperti pedimen songket: pucuk lancip di tengah, dua lengkung bahu,
 * dan sudut cekung yang sama dengan kartu nama tamu. `i` = jarak masuk untuk garis emas.
 */
function panelPath(width: number, height: number, i: number) {
  const w = width - i * 2;
  const x = (v: number) => (i + v * w).toFixed(1);
  const y = (v: number) => (i * 1.4 + v * w).toFixed(1);
  const bottom = height - i;
  const n = w * 0.07;
  const left = `L${x(0)} ${y(0.36)}Q${x(0.07)} ${y(0.36)} ${x(0.07)} ${y(0.29)}C${x(0.07)} ${y(0.19)} ${x(0.15)} ${y(0.155)} ${x(0.23)} ${y(0.155)}C${x(0.25)} ${y(0.09)} ${x(0.36)} ${y(0.085)} ${x(0.41)} ${y(0.07)}Q${x(0.47)} ${y(0.05)} ${x(0.5)} ${y(0)}`;
  const right = `Q${x(0.53)} ${y(0.05)} ${x(0.59)} ${y(0.07)}C${x(0.64)} ${y(0.085)} ${x(0.75)} ${y(0.09)} ${x(0.77)} ${y(0.155)}C${x(0.85)} ${y(0.155)} ${x(0.93)} ${y(0.19)} ${x(0.93)} ${y(0.29)}Q${x(0.93)} ${y(0.36)} ${x(1)} ${y(0.36)}`;
  return `M${x(0.5)} ${bottom}L${(i + n).toFixed(1)} ${bottom}Q${(i + n).toFixed(1)} ${bottom - n} ${x(0)} ${bottom - n}${left}${right}L${x(1)} ${bottom - n}Q${(i + w - n).toFixed(1)} ${bottom - n} ${(i + w - n).toFixed(1)} ${bottom}Z`;
}

const GOLD_LIGHT = "bg-[linear-gradient(180deg,#F6E3B0_0%,#DDB96D_60%,#C49A4C_100%)] bg-clip-text text-transparent";

function NamePanel() {
  const { config } = useWedding();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 320, h: 640 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const date = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(
    new Date(config.eventDateIso),
  );

  return (
    <div ref={ref} className="absolute inset-x-[8cqw] top-[7cqh] bottom-[9cqh] z-30">
      <motion.svg variants={panel} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden className="absolute inset-0 size-full overflow-visible" style={{ transformOrigin: "50% 50%" }}>
        <path d={panelPath(size.w, size.h, 0)} fill="#561A18" fillOpacity="0.88" />
      </motion.svg>
      <svg viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden className="absolute inset-0 size-full overflow-visible" fill="none">
        <motion.path variants={line} d={panelPath(size.w, size.h, 7)} stroke="#D9B66C" strokeWidth="1.4" />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center px-6 pt-[max(9cqw,5cqh)] pb-[4cqh] text-center text-[#F3E4C8]">
        <motion.div variants={text(0)}>
          <MonogramCrest a={config.brideNickname.charAt(0)} b={config.groomNickname.charAt(0)} ribbon={ribbonDate(config.eventDateIso)} className="h-[19cqh] w-auto" />
        </motion.div>
        <div className="my-auto flex flex-col items-center">
          <motion.p variants={text(1)} className="font-display text-[14px] font-semibold tracking-[0.2em] uppercase">
            The Wedding of
          </motion.p>
          <h2 className="mt-[1.5cqh] font-script text-[min(17cqw,8.6cqh)] leading-[1.15] font-normal">
            <motion.span variants={text(2)} className={`block px-3 ${GOLD_LIGHT}`}>
              {config.brideNickname}
            </motion.span>
            <motion.span variants={text(3)} className={`block px-3 text-[0.6em] ${GOLD_LIGHT}`}>
              &amp;
            </motion.span>
            <motion.span variants={text(4)} className={`block px-3 ${GOLD_LIGHT}`}>
              {config.groomNickname}
            </motion.span>
          </h2>
          <motion.p variants={text(5)} className="mt-[2.5cqh] font-display text-[18px] font-medium">
            {date}
          </motion.p>
          <motion.p variants={text(6)} className="t-serif-italic mt-1 text-[16px] text-[#E2C68F]">
            {config.hashtag}
          </motion.p>
        </div>
        <motion.a variants={text(7)} href="#home" className="flex flex-col items-center gap-0.5 font-sans text-[12px] text-[#F3E4C8]/85">
          Geser ke bawah
          <ChevronDown aria-hidden className="limas-nudge size-4 text-[#D9B66C]" />
        </motion.a>
      </div>
    </div>
  );
}

/** Kelopak melati: posisi, ukuran, lama jatuh & jeda sengaja tidak beraturan. */
const PETALS = [
  [5, 10, 12, 0],
  [14, 7, 15, 5],
  [24, 9, 13.5, 8],
  [37, 7, 16, 2.5],
  [49, 8, 13, 6.5],
  [58, 10, 15.5, 1],
  [70, 7, 14, 9.5],
  [79, 9, 12.5, 4],
  [88, 8, 15, 7],
  [96, 10, 13, 2],
] as const;

export function OpeningScene() {
  const { phase, setPhase } = useWedding();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const playing = phase === "play" || phase === "done";

  // Gulir dikunci sejak layar muat sampai nama di panel terbaca.
  const locked = phase !== "done";
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
  useEffect(() => {
    if (phase !== "play") return;
    const timer = window.setTimeout(() => setPhase("done"), reduce ? 0 : READY_AT * 1000);
    return () => window.clearTimeout(timer);
  }, [phase, reduce, setPhase]);


  return (
    // Gerak dikurangi: langsung ke susunan akhir tanpa perjalanan kamera.
    <MotionConfig skipAnimations={!!reduce}>
      <motion.section
        ref={ref}
        id="opening"
        aria-label="Pembuka undangan"
        className={`relative isolate h-svh overflow-hidden [container-type:size] ${inView ? "" : "[&_*]:[animation-play-state:paused]!"}`}
        style={{ backgroundColor: SKY }}
        initial="loading"
        animate={playing ? "play" : phase}
      >
        {/* Jembatan Ampera */}
        <motion.div variants={far} className="absolute inset-0" style={{ transformOrigin: "44% 62%" }}>
          <motion.img variants={backdrop} src={ART.backdrop} alt="Jembatan Ampera di atas Sungai Musi" draggable={false} className={BACKDROP_FIT} />
          <motion.div variants={backdrop} className="absolute inset-0">
            <WaterCanvas art={ART.backdrop} mask={ART.water} active={inView && !reduce} />
          </motion.div>
        </motion.div>

        <NamePanel />
        <CornerFlowers />
        {playing && !reduce && (
          <div aria-hidden className="pointer-events-none absolute inset-0 z-40">
            {PETALS.map(([left, size, duration, delay]) => (
              <span key={left} className="scene-petal" style={{ left: `${left}%`, width: size, height: size * 1.35, animationDuration: `${duration}s`, animationDelay: `${4.8 + delay}s` }} />
            ))}
          </div>
        )}

        <motion.div aria-hidden variants={gate} className="pointer-events-none absolute inset-0 z-50" style={GATE_STYLE} />
      </motion.section>
    </MotionConfig>
  );
}
