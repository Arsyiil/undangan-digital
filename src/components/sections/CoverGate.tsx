"use client";

/* eslint-disable @next/next/no-img-element -- ilustrasi & bunga sampul: gambar statis, animasi via motion.img */
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { DoorOpen } from "lucide-react";
import type { ReactNode } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useWedding } from "@/context/WeddingContext";
import { asset } from "@/lib/asset";

/**
 * Sampul pembuka bergaya "Crimson": ilustrasi rumah limas, kartu tamu dengan segel lilin,
 * bunga yang tumbuh di sudut, dan sampul yang terbelah dua saat dibuka.
 * Warna & huruf mengikuti tema undangan ini (config.theme), tombolnya tombol bawaan tema.
 */

/** Kurva buka gerbang: mulai lembut, melaju stabil, lalu melambat panjang (tanpa sentakan di tengah). */
const LUXE = [0.6, 0.04, 0.28, 1] as const;
const SOFT = [0.22, 1, 0.36, 1] as const;

/** Urutan buka (detik): garis cahaya → sampul terbelah → lapisan memudar. */
const T = { split: 0.3, splitDur: 2.0, end: 2.3 };

const ART = {
  // Satu ilustrasi rumah limas untuk ponsel & desktop.
  house: asset("/images/rumah-limas-cover.webp"),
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

function Cover({ onOpen, decorative = false }: { onOpen: () => void; decorative?: boolean }) {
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
        tabIndex={decorative ? -1 : undefined}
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
    <div aria-hidden={decorative || undefined}>
      {/* ---------- Ponsel / tablet ---------- */}
      <motion.div {...anim} className="relative mx-auto flex min-h-svh w-full max-w-md flex-col justify-between overflow-hidden bg-bg1 lg:hidden">
        <motion.img
          variants={house}
          alt="Ilustrasi Rumah Adat Limas Palembang"
          src={ART.house}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-bg1/40 via-transparent to-bg1/50" />
        {/* Pudar krem di atas agar nama & tanggal tetap terbaca di depan atap rumah */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-linear-to-b from-bg1 via-bg1/85 to-transparent" />

        <motion.header variants={stagger} className="relative z-10 flex flex-col items-center gap-1 px-6 pt-12 text-center">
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
          <motion.p variants={item} className="font-sans text-[11px] text-ink2">
            {config.hashtag}
          </motion.p>
        </motion.section>

        <FloralBlooms delay={0.6} left="bottom-16 -left-4 h-32 w-32" right="bottom-16 -right-4 h-32 w-32" />
      </motion.div>

      {/* ---------- Desktop ---------- */}
      <motion.div {...anim} className="relative hidden min-h-svh w-full items-center justify-center overflow-hidden bg-bg1 px-8 py-12 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-bg1 via-bg2/40 to-bg1" />
        <div className="relative z-10 grid w-full max-w-5xl grid-cols-12 items-center gap-8">
          <motion.figure variants={item} className="col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md rounded-t-full rounded-b-3xl border-2 border-gold/70 bg-bg2 p-2 shadow-xl ring-1 ring-gold/30 ring-inset">
              <div className="overflow-hidden rounded-t-full rounded-b-[20px] border border-gold/40 bg-bg1">
                <motion.img
                  variants={house}
                  alt="Ilustrasi Rumah Adat Limas Palembang"
                  src={ART.house}
                  className="aspect-3/4 max-h-[70svh] w-full object-cover object-center"
                />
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

/* ---------- Gerbang: sampul terbelah dua ---------- */

function Half({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  const left = side === "left";
  return (
    <motion.div
      className="relative bg-bg1 will-change-transform [grid-area:1/1]"
      style={{
        clipPath: left ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
        transformOrigin: left ? "left center" : "right center",
      }}
      initial={{ x: 0, rotateY: 0, opacity: 1 }}
      exit={{
        x: left ? "-52%" : "52%",
        rotateY: left ? 12 : -12,
        // Menipis di akhir agar tidak ada potongan saat sampul hilang
        opacity: [1, 1, 0],
        transition: {
          x: { duration: T.splitDur, delay: T.split, ease: LUXE },
          rotateY: { duration: T.splitDur, delay: T.split, ease: LUXE },
          opacity: { duration: T.splitDur, delay: T.split, times: [0, 0.65, 1], ease: "easeIn" },
        },
      }}
    >
      {children}
      {/* bayangan halus di tepi belahan — hanya muncul saat sampul terbelah */}
      <motion.div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 w-10 from-black/25 to-transparent ${
          left ? "left-[calc(50%-2.5rem)] bg-linear-to-l" : "left-1/2 bg-linear-to-r"
        }`}
        initial={{ opacity: 0 }}
        exit={{ opacity: 1, transition: { duration: 0.3, delay: T.split } }}
      />
    </motion.div>
  );
}

/**
 * Menutupi undangan sampai tombol ditekan. Dua salinan sampul dipotong di garis tengah;
 * saat dibuka, garis cahaya emas muncul lalu kedua belahan berayun menjauh.
 */
export function CoverGate({ onOpen }: { onOpen: () => void }) {
  const { opened } = useWedding();
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {!opened && (
        <motion.div
          key="gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul undangan"
          data-lenis-prevent
          className="fixed inset-0 z-[70] overflow-x-hidden overflow-y-auto"
          style={{ perspective: "1600px" }}
          exit={reduce ? { opacity: 0, transition: { duration: 0.4 } } : { opacity: 0, transition: { delay: T.end - 0.3, duration: 0.5, ease: "easeOut" } }}
        >
          {/* Cahaya keemasan dari celah tengah */}
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0"
            style={{
              background:
                "radial-gradient(ellipse 45% 65% at 50% 50%, rgba(255,240,205,0.95) 0%, rgba(254,207,143,0.5) 35%, transparent 72%)",
            }}
            initial={{ opacity: 0 }}
            exit={reduce ? undefined : { opacity: [0, 1, 0], scaleX: [0.15, 1, 1.6], transition: { duration: 2.1, delay: T.split - 0.1, times: [0, 0.35, 1], ease: "easeInOut" } }}
          />

          <div className="grid">
            <Half side="left">
              <Cover onOpen={onOpen} />
            </Half>
            <Half side="right">
              <Cover onOpen={onOpen} decorative />
            </Half>
          </div>

          {/* Garis cahaya di belahan, tepat sebelum terbuka */}
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-y-0 left-1/2 z-10 w-[2px] -translate-x-1/2 bg-[rgba(255,236,190,0.95)] shadow-[0_0_24px_6px_rgba(254,207,143,0.7)]"
            initial={{ opacity: 0, scaleY: 0 }}
            exit={reduce ? undefined : { opacity: [0, 1, 0], scaleY: [0, 1, 1], transition: { duration: 0.8, times: [0, 0.5, 1] } }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
