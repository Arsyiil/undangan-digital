"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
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
const AUTO_MS = 3400;
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Sudut ke rentang -180..180 */
const wrapDeg = (d: number) => mod(d + 180, 360) - 180;

/** Satu bingkai di lingkaran 3D: posisinya dihitung dari `pos` (indeks slot yang sedang di depan). */
function Slot({
  slide,
  slot,
  step,
  radius,
  pos,
  onSelect,
}: {
  slide: CarouselSlide;
  slot: number;
  step: number;
  radius: number;
  pos: MotionValue<number>;
  onSelect: (slot: number, front: boolean) => void;
}) {
  const angle = useTransform(pos, (p) => wrapDeg((slot - p) * step));
  const transform = useTransform(angle, (a) => `translateZ(${-radius}px) rotateY(${a}deg) translateZ(${radius}px)`);
  const facing = useTransform(angle, (a) => Math.cos((a * Math.PI) / 180));
  const opacity = useTransform(facing, (c) => (c <= 0.05 ? 0 : Math.min(1, 0.2 + c * c * 0.9)));
  // Bingkai yang menyamping/menjauh sedikit meredup agar kedalamannya terasa
  const filter = useTransform(facing, (c) => `brightness(${(0.4 + 0.6 * Math.max(0, c)).toFixed(3)})`);
  const zIndex = useTransform(facing, (c) => Math.round(c * 100) + 100);
  const pointerEvents = useTransform(facing, (c) => (c > 0.5 ? "auto" : "none"));

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(slot, Math.abs(angle.get()) < step / 2)}
      aria-label={`Lihat foto: ${slide.caption}`}
      className="group absolute inset-x-0 top-0 block [backface-visibility:hidden] focus-visible:outline-none"
      style={{ transform, opacity, zIndex, pointerEvents, filter }}
    >
      <GildedFrame shape="arch" style={{ height: SLIDE_H }}>
        <Image src={slide.src} alt={slide.caption} fill sizes="240px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />
        <span className="absolute inset-x-3 bottom-5 flex items-center justify-center gap-1.5 text-white">
          <span className="t-small text-[0.8rem] leading-tight">{slide.caption}</span>
          <Expand className="size-3 opacity-80" />
        </span>
      </GildedFrame>
    </motion.button>
  );
}

/**
 * Korsel 3D: bingkai-bingkai emas lengkung berdiri melingkar dan berputar sendiri tiap beberapa detik
 * (berhenti saat disentuh, di luar layar, atau saat `paused`). Geser untuk memutar; ketuk bingkai
 * depan → `onOpen(indeks)`, ketuk bingkai samping → dibawa ke depan.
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
  const slots = n * Math.max(1, Math.ceil(MIN_SLOTS / n));
  const step = 360 / slots;
  const radius = Math.round(SLIDE_W / 2 / Math.tan(Math.PI / slots) + 18);
  const stageH = SLIDE_H + 40;

  const pos = useMotionValue(0);
  const target = useRef(0);
  const drag = useRef({ start: 0, moved: false });
  const holdTimer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);

  useMotionValueEvent(pos, "change", (v) => setActive(mod(Math.round(v), n)));

  const goTo = useCallback(
    (t: number) => {
      target.current = t;
      animate(pos, t, reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 15, mass: 1 });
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

  const onSelect = (slot: number, front: boolean) => {
    if (drag.current.moved) return;
    if (front) return onOpen(slot % n);
    const delta = mod(slot - pos.get() + slots / 2, slots) - slots / 2;
    pause();
    goTo(Math.round(pos.get() + delta));
  };

  return (
    <div>
      <motion.div
        ref={stageRef}
        className="relative touch-pan-y select-none [perspective:1000px]"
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
        {/* Pendar emas di "lantai" korsel */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[8%] bottom-0 h-16"
          style={{ background: "radial-gradient(ellipse at center, rgba(197, 160, 89, 0.35), transparent 70%)" }}
        />
        <div className="absolute top-0 left-1/2 h-full -translate-x-1/2 [transform-style:preserve-3d]" style={{ width: SLIDE_W }}>
          {Array.from({ length: slots }, (_, s) => (
            <Slot
              key={s}
              slot={s}
              slide={slides[s % n]}
              step={step}
              radius={radius}
              pos={pos}
              onSelect={onSelect}
            />
          ))}
        </div>
      </motion.div>

      {/* Titik penanda & tombol panah */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => goToSlide(active - 1)}
          aria-label="Sebelumnya"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition hover:bg-gold/10"
        >
          <ChevronLeft className="size-4" />
        </button>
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
        <button
          type="button"
          onClick={() => goToSlide(active + 1)}
          aria-label="Berikutnya"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition hover:bg-gold/10"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
