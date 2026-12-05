"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { GildedFrame } from "@/components/ui/GildedFrame";

export type CarouselSlide = { id: string; src: string; caption: string };

/** Lebar satu bingkai (px) & jumlah slot minimum di lingkaran (slide diulang agar sudutnya landai). */
const SLIDE_W = 216;
/** Tinggi bingkai lengkung (rasio potret 3:4.3). */
const SLIDE_H = Math.round((SLIDE_W * 4.3) / 3);
const MIN_SLOTS = 8;
/** Batas jumlah bingkai di lingkaran: bila foto lebih banyak, bingkai di belakang berganti foto diam-diam. */
const MAX_SLOTS = 10;
/** Di atas jumlah ini, titik penanda diganti garis progres. */
const MAX_DOTS = 12;
const AUTO_MS = 3400;
/** Ruang di bawah bingkai untuk pantulan "lantai mengilap". */
const FLOOR = 74;
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Sudut ke rentang -180..180 */
const wrapDeg = (d: number) => mod(d + 180, 360) - 180;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Debu emas yang melayang naik di panggung (posisi tetap agar render deterministik). */
const DUST = [
  { x: 8, s: 3, d: 0, t: 7.5 },
  { x: 18, s: 2, d: 2.4, t: 9 },
  { x: 27, s: 4, d: 4.1, t: 8 },
  { x: 38, s: 2, d: 1.2, t: 10 },
  { x: 47, s: 3, d: 5.6, t: 7 },
  { x: 56, s: 2, d: 3.3, t: 9.5 },
  { x: 64, s: 4, d: 0.8, t: 8.5 },
  { x: 73, s: 2, d: 6.2, t: 7.8 },
  { x: 82, s: 3, d: 2.9, t: 9.2 },
  { x: 92, s: 2, d: 4.8, t: 8.2 },
];

/** Satu bingkai di lingkaran 3D: posisinya dihitung dari `pos` (indeks slot yang sedang di depan). */
function Slot({
  slides,
  slots,
  slot,
  step,
  radius,
  pos,
  swing,
  onSelect,
}: {
  slides: CarouselSlide[];
  slots: number;
  slot: number;
  step: number;
  radius: number;
  pos: MotionValue<number>;
  /** Ayunan bingkai (derajat) mengikuti laju putaran — seperti daun pintu terdorong angin. */
  swing: MotionValue<number>;
  onSelect: (slot: number, front: boolean, index: number) => void;
}) {
  // Foto yang dipajang slot ini: putaran ke-k dari slot ini yang paling dekat dengan posisi sekarang
  const n = slides.length;
  const indexAt = (p: number) => mod(slot + slots * Math.round((p - slot) / slots), n);
  const [index, setIndex] = useState(() => indexAt(pos.get()));
  useMotionValueEvent(pos, "change", (p) => setIndex(indexAt(p)));
  const slide = slides[index];
  const angle = useTransform(pos, (p) => wrapDeg((slot - p) * step));
  const facing = useTransform(angle, (a) => Math.cos((a * Math.PI) / 180));
  // Bingkai depan sedikit maju & membesar; yang lain mengecil ke belakang
  const transform = useTransform([angle, swing, facing], ([a, w, c]: number[]) => {
    const lift = Math.max(0, c - 0.75) * 4 * 26;
    const scale = 0.9 + 0.14 * Math.pow(Math.max(0, c), 6);
    return `translateZ(${-radius}px) rotateY(${a}deg) translateZ(${radius + lift}px) rotateY(${w}deg) scale(${scale.toFixed(4)})`;
  });
  const opacity = useTransform(facing, (c) => (c <= 0.05 ? 0 : Math.min(1, 0.2 + c * c * 0.9)));
  // Bingkai yang menyamping/menjauh meredup agar kedalamannya terasa
  const filter = useTransform(facing, (c) => `brightness(${(0.35 + 0.65 * Math.max(0, c)).toFixed(3)})`);
  const zIndex = useTransform(facing, (c) => Math.round(c * 100) + 100);
  const pointerEvents = useTransform(facing, (c) => (c > 0.5 ? "auto" : "none"));
  // Paralaks: foto bergeser berlawanan arah putaran di dalam bingkainya
  const photoX = useTransform(angle, (a) => `${clamp(-a * 0.22, -9, 9)}%`);

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(slot, Math.abs(angle.get()) < step / 2, index)}
      aria-label={`Lihat foto: ${slide.caption}`}
      className="group absolute inset-x-0 top-0 block [backface-visibility:hidden] focus-visible:outline-none"
      style={{
        transform,
        opacity,
        zIndex,
        pointerEvents,
        filter,
        // Pantulan di lantai mengilap (Chrome/Safari; peramban lain cukup tanpa pantulan)
        WebkitBoxReflect: "below 6px linear-gradient(transparent 66%, rgba(255,255,255,0.42))",
      }}
    >
      <GildedFrame shape="arch" style={{ height: SLIDE_H }}>
        <motion.div className="absolute inset-y-0 -inset-x-[12%]" style={{ x: photoX }}>
          <Image src={slide.src} alt={slide.caption} fill sizes="280px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        </motion.div>
        <span className="photo-film" aria-hidden />
        <span className="absolute inset-x-0 bottom-0 z-[2] h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <span className="absolute bottom-4 left-1/2 z-[3] grid size-8 -translate-x-1/2 place-items-center rounded-full border border-white/50 bg-black/25 text-white backdrop-blur-sm transition group-hover:scale-110">
          <Expand className="size-3.5" />
        </span>
      </GildedFrame>
    </motion.button>
  );
}

/**
 * Korsel 3D: bingkai-bingkai emas lengkung berdiri melingkar (dilihat sedikit dari atas), memantul
 * di lantai mengilap, dan berputar sendiri tiap beberapa detik (berhenti saat disentuh, di luar layar,
 * atau saat `paused`). Bingkai berayun mengikuti laju putaran, foto bergeser paralaks, dan debu emas
 * melayang di bawah sorot cahaya. Geser untuk memutar; ketuk bingkai depan → `onOpen(indeks)`,
 * ketuk bingkai samping → dibawa ke depan.
 */
export function Carousel3D({
  slides,
  onOpen,
  paused = false,
}: {
  slides: CarouselSlide[];
  onOpen: (index: number) => void;
  paused?: boolean;
}) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.4 });
  const n = slides.length;
  const slots = n > MAX_SLOTS ? MAX_SLOTS : n * Math.max(1, Math.ceil(MIN_SLOTS / n));
  const step = 360 / slots;
  const radius = Math.round(SLIDE_W / 2 / Math.tan(Math.PI / slots) + 22);
  const stageH = SLIDE_H + FLOOR + 30;

  const pos = useMotionValue(0);
  const velocity = useVelocity(pos);
  const swing = useSpring(
    useTransform(velocity, (v) => (reduce ? 0 : clamp(-v * 9, -24, 24))),
    { stiffness: 120, damping: 14 },
  );
  const target = useRef(0);
  const drag = useRef({ start: 0, moved: false });
  const holdTimer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);

  useMotionValueEvent(pos, "change", (v) => setActive(mod(Math.round(v), n)));

  const goTo = useCallback(
    (t: number) => {
      target.current = t;
      animate(pos, t, reduce ? { duration: 0 } : { type: "spring", stiffness: 55, damping: 14, mass: 1 });
    },
    [pos, reduce],
  );

  /** Jeda putar-otomatis sejenak setelah tamu berinteraksi. */
  const pause = useCallback(() => {
    setHold(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setHold(false), 7000);
  }, []);
  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  useEffect(() => {
    if (reduce || !inView || hold || paused) return;
    const id = window.setInterval(() => goTo(target.current + 1), AUTO_MS);
    return () => window.clearInterval(id);
  }, [reduce, inView, hold, paused, goTo]);

  /** Bawa slide `i` ke depan lewat jalur terpendek. */
  const goToSlide = (i: number) => {
    const cur = Math.round(target.current);
    const delta = mod(i - cur + Math.floor(n / 2), n) - Math.floor(n / 2);
    pause();
    goTo(cur + delta);
  };

  const onSelect = (slot: number, front: boolean, index: number) => {
    if (drag.current.moved) return;
    if (front) return onOpen(index);
    const delta = mod(slot - pos.get() + slots / 2, slots) - slots / 2;
    pause();
    goTo(Math.round(pos.get() + delta));
  };

  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    <div>
      <motion.div
        ref={stageRef}
        className="relative touch-pan-y select-none [perspective:1100px] [perspective-origin:50%_30%]"
        style={{ height: stageH }}
        onPointerDown={() => (drag.current.moved = false)}
        onPanStart={() => {
          drag.current = { start: pos.get(), moved: true };
          pos.stop();
          pause();
        }}
        onPan={(_, info) => pos.set(drag.current.start - info.offset.x / (SLIDE_W * 0.9))}
        onPanEnd={(_, info) => goTo(Math.round(pos.get() - info.velocity.x / (SLIDE_W * 5)))}
      >
        {/* Sorot cahaya emas di belakang bingkai depan */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 rounded-full"
          style={{
            width: SLIDE_W * 1.9,
            height: SLIDE_H * 1.05,
            background: "radial-gradient(closest-side, rgba(232, 196, 118, 0.55), rgba(197, 160, 89, 0.18) 55%, transparent)",
            filter: "blur(6px)",
          }}
          animate={reduce ? undefined : { opacity: [0.75, 1, 0.75], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: 5, ease: "easeInOut", repeat: Infinity }}
        />
        {/* Lantai mengilap: garis cakrawala emas + pendar */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[4%]"
          style={{
            top: SLIDE_H + 16,
            height: FLOOR + 14,
            background: "radial-gradient(ellipse 60% 70% at 50% 0%, rgba(197, 160, 89, 0.28), transparent 75%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[10%] h-px"
          style={{ top: SLIDE_H + 16, background: "linear-gradient(90deg, transparent, rgba(197,160,89,0.7), transparent)" }}
        />

        <div
          className="absolute left-1/2 top-3 -translate-x-1/2 [transform-style:preserve-3d]"
          style={{ width: SLIDE_W, height: SLIDE_H }}
        >
          {Array.from({ length: slots }, (_, s) => (
            <Slot key={s} slot={s} slots={slots} slides={slides} step={step} radius={radius} pos={pos} swing={swing} onSelect={onSelect} />
          ))}
        </div>

        {/* Debu emas melayang */}
        {!reduce &&
          DUST.map((p, i) => (
            <motion.span
              key={i}
              aria-hidden
              className="pointer-events-none absolute rounded-full bg-[#f3d58e] shadow-[0_0_6px_2px_rgba(243,213,142,0.65)]"
              style={{ left: `${p.x}%`, bottom: FLOOR - 10, width: p.s, height: p.s, zIndex: 400 }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.9, 0.9, 0], y: -(SLIDE_H * 0.95), x: [0, 8, -6, 4] }}
              transition={{ duration: p.t, delay: p.d, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
      </motion.div>

      {/* Keterangan foto depan + penghitung */}
      <div className="relative -mt-2 flex h-12 flex-col items-center justify-center overflow-hidden text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={active}
            className="t-serif-italic text-lg text-ink"
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {slides[active]?.caption}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Tombol panah, penghitung & titik penanda */}
      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => goToSlide(active - 1)}
          aria-label="Sebelumnya"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition hover:bg-gold/10 active:scale-90"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="flex flex-col items-center gap-2">
          <p className="t-eyebrow tabular-nums text-gold">
            {pad(active + 1)} <span className="opacity-50">/ {pad(n)}</span>
          </p>
          {n > MAX_DOTS ? (
            <div className="h-0.5 w-32 overflow-hidden rounded-full bg-gold/25" aria-hidden>
              <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${((active + 1) / n) * 100}%` }} />
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              {slides.map((sl, i) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => goToSlide(i)}
                  aria-label={sl.caption}
                  aria-current={i === active}
                  className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-gold" : "w-1.5 bg-gold/35"}`}
                />
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => goToSlide(active + 1)}
          aria-label="Berikutnya"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition hover:bg-gold/10 active:scale-90"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
