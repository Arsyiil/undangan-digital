"use client";

/* eslint-disable @next/next/no-img-element -- bunga sudut sampul: gambar statis, dianimasikan */
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { DoorOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { FlowerSweep } from "@/components/motion/FlowerSweep";
import { GateArt } from "@/components/motion/GateArt";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { LIMAS_GATE } from "@/config/limasGate";
import { useWedding } from "@/context/WeddingContext";
import { asset } from "@/lib/asset";

/**
 * Sampul pembuka bergaya "Crimson": lukisan rumah limas dengan ornamen yang bergoyang (GateArt)
 * dan kartu tamu bersegel lilin. Saat dibuka, ornamen terbang melewati kamera, lalu kamera mulai
 * dekat di pintu rumah limas dan mundur sementara ornamen kembali ke tempatnya.
 * Warna & huruf mengikuti tema undangan ini (config.theme), tombolnya tombol bawaan tema.
 */

const SOFT = [0.22, 1, 0.36, 1] as const;
/** Kamera mundur: lepas landas lembut, lalu melambat panjang hingga diam. */
const PULL_BACK = [0.3, 0, 0.25, 1] as const;

/** Kamera maju menembus sampul: makin cepat. */
const PUSH_IN = [0.5, 0, 0.75, 0] as const;

/** Urutan buka (detik sejak tombol ditekan). */
const T = {
  /** Kamera maju menembus sampul, sampul memudar. */
  push: 0.9,
  /** Bunga & daun menyapu masuk lalu melesat keluar melewati kamera. */
  sweepAt: 0.05,
  sweep: 2.0,
  /** Rumah limas (posisi dekat) muncul di balik bunga yang sedang menutupi layar. */
  houseAt: 0.55,
  houseIn: 0.45,
  /** Kamera mundur dari pintu ke seluruh rumah, mulai saat bunga melesat keluar. */
  zoomAt: 1.0,
  zoom: 2.2,
  /** Undangan mulai terlihat (sebelum kamera benar-benar diam agar menyambung). */
  reveal: 2.75,
  /** Lapisan sampul larut ke undangan. */
  exit: 0.8,
};
/** Skala awal (dekat) & titik fokus kamera: pintu & tangga rumah limas. */
const ZOOM_FROM = 2.4;
const FOCUS = LIMAS_GATE.door;
/** Warna kertas langit lukisan, agar tepi gambar menyatu dengan latar. */
const PAPER = LIMAS_GATE.paper;

// Lukisan rumah limas & ornamennya ada di GateArt / src/config/limasGate.ts.
const ART = {
  floralCorner: asset("/images/floral_corner_crimson.webp"),
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: SOFT } },
};
/** Segel lilin "dicap": jatuh dari atas, berputar, lalu memantul. */
const seal: Variants = {
  hidden: { opacity: 0, scale: 2.2, rotate: -40 },
  show: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 240, damping: 13, delay: 0.9 } },
};
/** Ilustrasi rumah limas: perlahan mendekat. */
const house: Variants = {
  hidden: { opacity: 0, scale: 1.08 },
  show: { opacity: 1, scale: 1, transition: { duration: 2.2, ease: SOFT } },
};

/* ---------- Ornamen ---------- */

function WaxSeal({ size, monogram }: { size: number; monogram: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 3C36 3 39 5.5 42.5 6.5C46 7.5 50 6.5 52.5 9C55 11.5 54.5 15.5 56 19C57.5 22.5 60.5 25.5 60.5 29.5C60.5 33.5 58 36.5 57.5 40.5C57 44.5 58 48.5 55.5 51.5C53 54.5 48.5 54.5 45 56.5C41.5 58.5 38.5 61 34.5 61C30.5 61 27.5 58.5 24 57.5C20.5 56.5 16 57 13 54.5C10 52 10.5 47.5 9 44C7.5 40.5 4.5 37.5 4.5 33.5C4.5 29.5 7 26.5 7.5 22.5C8 18.5 6.5 14.5 9 11.5C11.5 8.5 16 9 19.5 7C23 5 28 3 32 3Z"
        style={{ fill: "var(--btn-primary-bg)" }}
        stroke="#C59B5F"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="21" stroke="#C59B5F" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.85" />
      <circle cx="32" cy="32" r="18" style={{ fill: "color-mix(in srgb, var(--btn-primary-bg) 82%, white)" }} stroke="#C59B5F" strokeWidth="1" />
      <text
        x="32"
        y="36"
        textAnchor="middle"
        fill="#FECF8F"
        style={{ fontFamily: "var(--font-heading), Georgia, serif" }}
        fontSize="13"
        fontWeight="700"
        letterSpacing="1"
      >
        {monogram}
      </text>
    </svg>
  );
}

/** Bunga: pop up memantul, lalu bergoyang & "bernapas" perlahan. */
function Bloom({
  src,
  className,
  delay,
  origin,
  mirror = false,
  sway,
  duration,
  cover = false,
}: {
  src: string;
  className: string;
  delay: number;
  origin: string;
  mirror?: boolean;
  sway: number;
  duration: number;
  cover?: boolean;
}) {
  const reduce = useReducedMotion();
  const hidden = { opacity: 0, scale: 0.94, y: 8 };
  const clampedSway = Math.min(Math.abs(sway), 1.4);
  const angleKeyframes = mirror ? [clampedSway, -clampedSway, clampedSway] : [-clampedSway, clampedSway, -clampedSway];

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute z-0 select-none will-change-transform ${className}`}
      style={{ transformOrigin: origin }}
      initial={reduce ? false : hidden}
      animate={{ opacity: 0.95, scale: 1, y: 0 }}
      transition={{ duration: 1.05, delay, ease: SOFT }}
    >
      <motion.div
        className="h-full w-full"
        style={{ transformOrigin: origin }}
        animate={reduce ? undefined : { rotate: angleKeyframes, scale: [1, 1.016, 1], y: [0, -2, 0] }}
        transition={{ duration, ease: "easeInOut", repeat: Infinity }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          className={`h-full w-full ${cover ? "object-cover object-bottom" : "object-contain"}`}
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        />
      </motion.div>
    </motion.div>
  );
}

function FloralBlooms({ delay, left, right }: { delay: number; left: string; right: string }) {
  return (
    <>
      <Bloom src={ART.floralCorner} origin="0% 100%" sway={1.2} duration={7.2} delay={delay} className={left} />
      <Bloom src={ART.floralCorner} mirror origin="100% 100%" sway={1.2} duration={7.2} delay={delay + 0.22} className={right} />
    </>
  );
}

/* ---------- Sampul ---------- */

function Cover({ onOpen, opening }: { onOpen: () => void; opening: boolean }) {
  const { config, guestName } = useWedding();
  const reduce = useReducedMotion();
  const anim = reduce ? {} : { initial: "hidden", animate: "show" };
  const first = config.brideNickname;
  const second = config.groomNickname;
  const monogram = `${first.charAt(0)}&${second.charAt(0)}`.toUpperCase();
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(config.eventDateIso));
  const region = (config.events[0]?.city ?? "").replace(/^Kota\s+/i, ""); // "Palembang, Sumatera Selatan"
  const city = region.split(",")[0]; // "Palembang"

  // Tombol bawaan tema undangan ini (bukan tombol Crimson).
  const button = (
    <motion.div variants={item}>
      <MagneticButton
        onClick={onOpen}
        className="btn btn-primary relative overflow-hidden ring-1 ring-gold/60"
        ariaLabel="Buka undangan"
      >
        <DoorOpen className="size-4" />
        Open Invitation
      </MagneticButton>
    </motion.div>
  );

  const guestLine = (
    <>
      <span className="font-sans text-[12px] leading-[18px] text-ink2">Kepada Yth. Bapak/Ibu/Saudara/i</span>
      <p className="min-h-[1lh] font-sans text-[18px] leading-6 text-ink">{guestName}</p>
    </>
  );

  return (
    <div>
      {/* ---------- Ponsel / tablet ---------- */}
      <motion.div {...anim} className="relative mx-auto flex min-h-svh w-full max-w-md flex-col justify-between overflow-hidden bg-bg1 lg:hidden">
        <motion.div variants={house} className="pointer-events-none absolute inset-0" style={{ background: PAPER }}>
          <GateArt mode={opening ? "out" : "idle"} timing={{ delay: 0, duration: T.push * 1.1 }} className="absolute inset-0" />
        </motion.div>
        {/* Cahaya krem lembut di balik nama & tanggal, tanpa menutupi pita songket & dedaunan */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse 58% 17% at 50% 17%, color-mix(in srgb, ${PAPER} 88%, transparent) 0%, transparent 100%)` }}
        />

        <motion.header variants={stagger} className="relative z-10 flex flex-col items-center gap-1 px-6 pt-16 text-center">
          <motion.span variants={item} className="font-sans text-[12px] tracking-widest text-gold uppercase">
            Undangan Pernikahan
          </motion.span>
          <h1 className="font-display text-[34px] leading-[40px] font-semibold text-balance text-ink">
            <motion.span variants={item} className="block">{first}</motion.span>
            <motion.span variants={item} className="block font-script font-normal text-gold">&amp;</motion.span>
            <motion.span variants={item} className="block">{second}</motion.span>
          </h1>
          <motion.p variants={item} className="font-sans text-[12px] leading-[18px] tracking-wide text-ink2">
            {dateLabel} • {city}
          </motion.p>
        </motion.header>

        <motion.section variants={stagger} className="relative z-10 flex flex-col items-center gap-4 px-6 pb-24 text-center">
          <motion.div
            variants={item}
            className="relative flex w-full flex-col items-center gap-1 rounded-3xl border border-gold bg-bg2/95 p-6 pt-8 shadow-md ring-1 ring-gold/40 ring-inset"
          >
            <motion.div variants={seal} className="absolute -top-7 left-1/2 -ml-7">
              <WaxSeal size={56} monogram={monogram} />
            </motion.div>
            {guestLine}
            <span className="font-sans text-[11px] text-ink2/80 italic">Mohon maaf apabila ada kesalahan penulisan nama atau gelar.</span>
          </motion.div>
          {button}
          <motion.p variants={item} className="rounded-full bg-bg2/85 px-3 py-0.5 font-sans text-[11px] text-ink2 shadow-sm">
            {config.hashtag}
          </motion.p>
        </motion.section>

      </motion.div>

      {/* ---------- Desktop ---------- */}
      <motion.div {...anim} className="relative hidden min-h-svh w-full items-center justify-center overflow-hidden bg-bg1 px-8 py-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-bg1 via-bg2/40 to-bg1" />
        <div className="relative z-10 grid w-full max-w-5xl grid-cols-12 items-center gap-8">
          <motion.figure variants={item} className="col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md rounded-t-full rounded-b-3xl border-2 border-gold/70 bg-bg2 p-2 shadow-xl ring-1 ring-gold/30 ring-inset">
              <div className="overflow-hidden rounded-t-full rounded-b-[20px] border border-gold/40 bg-bg1">
                <motion.div variants={house} className="relative aspect-3/4 max-h-[70svh] w-full">
                  <GateArt fit="cover" className="absolute inset-0" />
                </motion.div>
              </div>
            </div>
          </motion.figure>

          <motion.section
            variants={stagger}
            className="col-span-6 mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-3xl border-2 border-gold bg-bg2/95 p-12 text-center shadow-xl ring-1 ring-gold/40 ring-inset"
          >
            <motion.div variants={seal}>
              <WaxSeal size={60} monogram={monogram} />
            </motion.div>
            <motion.span variants={item} className="font-sans text-[12px] tracking-widest text-gold uppercase">
              Undangan Pernikahan
            </motion.span>
            <motion.h1 variants={item} className="font-display text-[56px] leading-[62px] font-semibold tracking-[-0.5px] text-balance text-ink">
              {first} <span className="font-script font-normal text-gold">&amp;</span> {second}
            </motion.h1>
            <motion.div variants={item} className="flex flex-col items-center gap-1">
              <p className="font-sans text-[16px] leading-6 font-bold text-ink">{dateLabel}</p>
              <p className="font-sans text-[14px] leading-[21px] text-ink2">{region}</p>
            </motion.div>
            <motion.div variants={item} className="flex w-full flex-col items-center gap-1 border-t border-gold/30 pt-4">
              {guestLine}
            </motion.div>
            {button}
            <motion.span variants={item} className="font-sans text-[11px] text-gold">
              {config.hashtag}
            </motion.span>
          </motion.section>
        </div>

        <FloralBlooms
          delay={0.8}
          left="bottom-0 -left-4 h-56 w-56"
          right="bottom-0 -right-4 h-56 w-56"
        />
      </motion.div>
    </div>
  );
}

/* ---------- Gerbang: menembus taman bunga, lalu kamera mundur dari pintu rumah limas ---------- */

/**
 * Rumah limas memenuhi layar: muncul dalam posisi dekat (pintu & tangga), lalu kamera mundur
 * perlahan sampai seluruh lukisan terlihat, sementara ornamen terbang kembali ke tempatnya.
 * Lukisan diukur setinggi layar: di ponsel sisi kiri-kanan sedikit terpotong, di desktop
 * tampil utuh di tengah dengan latar sewarna kertasnya.
 * Animasi memakai string `transform` agar dikerjakan GPU dan tetap mulus.
 */
function LimasZoom() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden"
      style={{ background: PAPER }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: T.houseIn, delay: T.houseAt, ease: "easeOut" }}
    >
      {/* Lukisan setinggi layar, jadi titik fokus lukisan = titik fokus layar */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{ transformOrigin: FOCUS }}
        initial={{ transform: `scale(${ZOOM_FROM})` }}
        animate={{ transform: "scale(1)" }}
        transition={{ duration: T.zoom, delay: T.zoomAt, ease: PULL_BACK }}
      >
        <GateArt mode="in" timing={{ delay: T.zoomAt - 0.15, duration: T.zoom * 0.72 }} className="absolute inset-0" />
      </motion.div>
    </motion.div>
  );
}

/**
 * Menutupi undangan sampai tombol ditekan. Saat dibuka: kamera maju menembus sampul, bunga & daun
 * menyapu masuk lalu melesat keluar melewati kamera (FlowerSweep), memperlihatkan rumah limas dari
 * dekat; kamera lalu mundur ke seluruh rumah, kemudian sampul larut ke undangan.
 *
 * `onStart` dipanggil langsung di dalam klik (musik harus dimulai dari gesture pengguna);
 * `onDone` dipanggil saat kamera hampir diam — di situlah undangan dibuka (`opened`),
 * sehingga animasi pembuka di halaman pertama terlihat, bukan selesai di balik sampul.
 */
export function CoverGate({ onStart, onDone }: { onStart: () => void; onDone: () => void }) {
  const { opened } = useWedding();
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(onDone, (reduce ? 0 : T.reveal) * 1000);
    return () => window.clearTimeout(timer);
  }, [opening, reduce, onDone]);

  const open = () => {
    if (opening) return;
    onStart();
    setOpening(true);
  };

  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          key="gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul undangan"
          data-lenis-prevent
          className="fixed inset-0 z-[70] overflow-x-hidden overflow-y-auto bg-bg1"
          exit={{ opacity: 0, transition: { duration: reduce ? 0.4 : T.exit, ease: "easeOut" } }}
        >
          <motion.div
            className={opening ? "pointer-events-none" : undefined}
            style={{ transformOrigin: "50% 45%" }}
            animate={opening && !reduce ? { opacity: [1, 1, 0], transform: "scale(1.16)" } : { opacity: 1, transform: "scale(1)" }}
            transition={{ duration: T.push, ease: PUSH_IN, opacity: { duration: T.push, times: [0, 0.4, 1], ease: "easeIn" } }}
          >
            <Cover onOpen={open} opening={opening} />
          </motion.div>

          {opening && !reduce && <LimasZoom />}
          {/* Selalu dirender agar gambarnya termuat lebih dulu; bergerak hanya saat dibuka */}
          {!reduce && <FlowerSweep active={opening} delay={T.sweepAt} duration={T.sweep} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
