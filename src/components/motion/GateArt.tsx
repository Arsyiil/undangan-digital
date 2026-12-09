"use client";

/* eslint-disable @next/next/no-img-element -- lapisan lukisan statis yang dianimasikan */
import { motion, useReducedMotion, type Transition } from "framer-motion";
import type { CSSProperties } from "react";
import { LIMAS_GATE, LIMAS_GATE_LAYERS, type GateLayer } from "@/config/limasGate";

const AR = LIMAS_GATE.w / LIMAS_GATE.h;

/** Warna garis bingkai lukisan. */
const FRAME_RED = "#781311";

/** Potongan bingkai merah dari lukisan dasar: sisi kiri-kanan-bawah + takik di kedua sisi. */
const FRAME_CLIPS = (() => {
  const { left: l, right: r, bottom: b, notch: n } = LIMAS_GATE.frame;
  return [
    `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}% 0, ${l}% ${100 - b}%, ${100 - r}% ${100 - b}%, ${100 - r}% 0, ${l}% 0)`,
    `inset(${n.top}% ${100 - n.left}% ${100 - n.bottom}% 0)`,
    `inset(${n.top}% 0 ${100 - n.bottom}% ${100 - n.right}%)`,
  ];
})();

/**
 * - idle: ornamen bergoyang pelan (CSS, GPU).
 * - out:  ornamen terbang menjauh melewati kamera (kamera maju menembus taman).
 * - in:   ornamen terbang masuk dari luar layar ke tempatnya (kamera mundur); lukisan dasar
 *         dilubangi di bawah ornamen yang terbang agar tidak tampak dobel.
 */
export type GateMode = "idle" | "out" | "in";

const off = (l: GateLayer, k: number, scale: number) =>
  l.fly ? `translate3d(${l.fly[0] * k}%, ${l.fly[1] * k}%, 0) scale(${scale})` : "none";

function flyProps(l: GateLayer, i: number, mode: GateMode, timing: { delay: number; duration: number }) {
  if (!l.fly || mode === "idle") return {};
  const delay = timing.delay + (i % 3) * 0.05;
  if (mode === "out") {
    return {
      initial: { opacity: 1, transform: "translate3d(0%, 0%, 0) scale(1)" },
      animate: { opacity: 0, transform: off(l, 70, 1.7) },
      transition: {
        duration: timing.duration,
        delay,
        ease: [0.5, 0, 0.75, 0],
        opacity: { duration: timing.duration, delay, ease: [0.6, 0, 1, 1] },
      } satisfies Transition,
    };
  }
  return {
    initial: { opacity: 0, transform: off(l, 80, 1.7) },
    animate: { opacity: 1, transform: "translate3d(0%, 0%, 0) scale(1)" },
    transition: {
      duration: timing.duration,
      delay,
      ease: [0.3, 0, 0.25, 1],
      opacity: { duration: timing.duration * 0.45, delay, ease: "easeOut" },
    } satisfies Transition,
  };
}

/**
 * Lukisan sampul rumah limas dengan ornamen yang hidup. Mengisi kotak induknya setinggi penuh
 * (lebar mengikuti rasio lukisan, sisi kiri-kanan terpotong di ponsel), atau `fit="cover"`
 * untuk menutupi kotak seperti object-cover.
 */
export function GateArt({
  mode = "idle",
  fit = "height",
  timing = { delay: 0, duration: 1 },
  alt = "Ilustrasi Rumah Adat Limas Palembang",
  className = "",
}: {
  mode?: GateMode;
  fit?: "height" | "cover";
  /** Waktu terbang ornamen (detik) untuk mode out/in. */
  timing?: { delay: number; duration: number };
  alt?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const m: GateMode = reduce ? "idle" : mode;
  const width = fit === "cover" ? `max(100cqw, calc(100cqh * ${AR}))` : `calc(100cqh * ${AR})`;
  const holes: CSSProperties | undefined =
    m === "in"
      ? {
          WebkitMaskImage: `url(${LIMAS_GATE.holes})`,
          maskImage: `url(${LIMAS_GATE.holes})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          maskMode: "luminance",
        }
      : undefined;

  return (
    <div className={`overflow-hidden [container-type:size] ${className}`}>
      {/* overflow-hidden: ornamen yang terbang tidak keluar dari bingkai lukisan */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
        style={{ width, aspectRatio: `${LIMAS_GATE.w} / ${LIMAS_GATE.h}` }}
      >
        <img src={LIMAS_GATE.src} alt={alt} draggable={false} className="absolute inset-0 size-full" style={holes} />
        {LIMAS_GATE_LAYERS.map((l, i) => (
          <motion.div
            key={l.id}
            aria-hidden
            className="absolute will-change-transform"
            style={{
              left: `${l.box.left}%`,
              top: `${l.box.top}%`,
              width: `${l.box.width}%`,
              height: `${l.box.height}%`,
              transformOrigin: l.origin,
            }}
            {...flyProps(l, i, m, timing)}
          >
            <div
              className="limas-sway size-full"
              style={
                {
                  transformOrigin: l.origin,
                  "--sway": `${l.sway}deg`,
                  animationDuration: `${l.duration}s`,
                  animationDelay: `${l.delay}s`,
                } as CSSProperties
              }
            >
              <img src={l.src} alt="" draggable={false} className="block size-full" />
            </div>
          </motion.div>
        ))}
        {/* Bingkai merah tetap diam di atas ornamen yang bergerak */}
        {FRAME_CLIPS.map((clipPath) => (
          <img
            key={clipPath}
            src={LIMAS_GATE.src}
            alt=""
            aria-hidden
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full"
            style={{ clipPath }}
          />
        ))}
      </div>
      {/* Di ponsel sisi lukisan terpotong (lebih lebar dari layar): garis bingkai kiri-kanan
          digambar di tepi yang terlihat — tepat di garis aslinya bila lukisan muat seluruhnya. */}
      {fit === "height" && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0"
            style={{ left: `max(0px, calc((100cqw - ${width}) / 2))`, width: `calc(${width} * ${LIMAS_GATE.frame.left * 0.75} / 100)`, background: FRAME_RED }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0"
            style={{ right: `max(0px, calc((100cqw - ${width}) / 2))`, width: `calc(${width} * ${LIMAS_GATE.frame.right * 0.85} / 100)`, background: FRAME_RED }}
          />
          {/* Garis bawah: menutup baris tepi lukisan yang pucat saat diperkecil */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0"
            style={{
              left: `max(0px, calc((100cqw - ${width}) / 2))`,
              right: `max(0px, calc((100cqw - ${width}) / 2))`,
              height: `calc(100cqh * ${LIMAS_GATE.frame.bottom * 0.7} / 100)`,
              background: FRAME_RED,
            }}
          />
        </>
      )}
    </div>
  );
}
