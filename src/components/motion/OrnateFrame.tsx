"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { FRAMES, type FrameKey } from "@/config/frames";
import { zoomInTarget, zoomInTransition } from "@/lib/zoomIn";

/**
 * Bingkai ukir emas tradisional dengan foto/video/teks di dalam lubangnya.
 * - Foto dipotong persis mengikuti bentuk lubang (mask PNG) dan "mengendap" dari 1.08 → 1.
 * - Bingkai mekar lembut (pegas), lalu kilau emas melintas sesekali di atas ukirannya.
 * - `mirror` membalik bingkai (mis. buket bunga pindah ke kanan) tanpa membalik fotonya.
 * - `bloom` (bingkai yang punya lapis buket terpisah): false = bingkai polos tanpa buket;
 *   true = buket muncul membesar sambil memantul, lalu menyatu kembali dengan bingkai aslinya.
 */
export function OrnateFrame({
  frame,
  photo,
  video,
  alt = "",
  eager = false,
  mirror = false,
  active,
  delay = 0,
  fill,
  walk,
  bloom,
  children,
  className = "",
}: {
  frame: FrameKey;
  photo?: string;
  video?: string;
  alt?: string;
  eager?: boolean;
  mirror?: boolean;
  /** Dipicu dari luar (mis. gerbang dibuka); bila kosong, mekar saat masuk layar. */
  active?: boolean;
  delay?: number;
  /** Warna isi lubang bila tanpa foto (kelas Tailwind), mis. "bg-bg2/70". */
  fill?: string;
  /** Foto memperbesar perlahan ke `origin` (posisi wajah, mis. "46% 33%") hingga skala `zoom`. */
  walk?: { origin: string; zoom: number };
  /** Buket bunga bingkai: false = belum muncul, true = mekar (pop up). Kosong = bingkai utuh biasa. */
  bloom?: boolean;
  /** Konten di dalam lubang (mis. teks ayat). */
  children?: ReactNode;
  className?: string;
}) {
  const f = FRAMES[frame];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduce = useReducedMotion();
  const on = (active ?? true) && inView;

  const left = mirror ? 100 - f.hole.left - f.hole.width : f.hole.left;
  const layers = "bloom" in f ? f.bloom : undefined;
  const split = layers && bloom !== undefined && !reduce;
  const frameSrc = split ? layers.plain : f.src;
  const holeMask = split ? layers.mask : f.mask;
  const holeBox: CSSProperties = { left: `${left}%`, top: `${f.hole.top}%`, width: `${f.hole.width}%`, height: `${f.hole.height}%` };
  const maskStyle: CSSProperties = {
    WebkitMaskImage: `url(${holeMask})`,
    maskImage: `url(${holeMask})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
  const flip = mirror ? { transform: "scaleX(-1)" } : undefined;

  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : {};

  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      style={{ aspectRatio: `${f.w} / ${f.h}` }}
      initial={reduce ? false : { opacity: 0, scale: 0.95, y: 12 }}
      animate={on || reduce ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
      transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Isi lubang: dipotong bentuk lubang (dibalik ganda saat mirror agar foto tetap lurus) */}
      {(photo || video || fill) && (
        <div className="absolute overflow-hidden" style={holeBox}>
          <div className={`absolute inset-0 ${fill ?? ""}`} style={{ ...maskStyle, ...flip }}>
            {(photo || video) && (
              // Balik-ulang di lapisan sendiri: transform milik motion.div (zoom) akan menimpa style transform
              <div className="absolute inset-0" style={flip}>
              {walk && !reduce ? (
                // Foto memperbesar perlahan ke wajah pasangan
                <motion.div
                  className="absolute inset-0 will-change-transform"
                  style={{ transformOrigin: walk.origin }}
                  initial={{ scale: 1 }}
                  animate={on ? zoomInTarget(walk.zoom) : { scale: 1 }}
                  transition={zoomInTransition(delay + 0.35)}
                >
                  {photo && <Image src={photo} alt={alt} fill sizes="360px" className="object-cover" {...load} />}
                </motion.div>
              ) : (
              <motion.div
                className="absolute inset-0 will-change-transform"
                initial={reduce ? false : { scale: 1.08 }}
                animate={on || reduce ? { scale: 1 } : { scale: 1.08 }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: delay + 0.1 }}
              >
                {video ? (
                  <video src={video} poster={photo} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
                ) : (
                  photo && <Image src={photo} alt={alt} fill sizes="360px" className="object-cover" {...load} />
                )}
              </motion.div>
              )}
              <span className="photo-film" aria-hidden />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bingkai ukir + kilau emas yang melintas (hanya di atas bagian emasnya) */}
      <div className="pointer-events-none absolute inset-0" style={flip} aria-hidden>
        <Image src={frameSrc} alt="" fill sizes="(max-width: 500px) 90vw, 440px" className="object-contain drop-shadow-[0_14px_22px_rgba(61,43,31,0.22)]" {...load} />
        {split && (
          <>
            {/* Buket mekar dari tangkainya, lalu terus bergoyang lembut mengikuti napas bingkai */}
            <motion.div
              className="absolute inset-0"
              style={{ transformOrigin: layers.origin }}
              initial={false}
              animate={bloom ? "open" : "closed"}
              variants={{
                closed: { opacity: 0, scale: 0.15, rotate: -28, transition: { duration: 0 } },
                open: {
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                  transition: {
                    opacity: { duration: 0.35, ease: "easeOut" },
                    scale: { type: "spring", stiffness: 150, damping: 11 },
                    rotate: { type: "spring", stiffness: 110, damping: 12 },
                  },
                },
              }}
            >
              <motion.div
                className="relative size-full will-change-transform"
                style={{ transformOrigin: layers.origin }}
                animate={
                  bloom && !reduce
                    ? { rotate: [-0.9, 0.9, -0.9], scale: [1, 1.015, 1] }
                    : undefined
                }
                transition={{ duration: 7.2, delay: 1.05, ease: "easeInOut", repeat: Infinity }}
              >
                <Image src={layers.bouquet} alt="" fill sizes="(max-width: 500px) 90vw, 440px" className="object-contain" {...load} />
              </motion.div>
            </motion.div>
            {reduce && (
              <motion.div
                className="absolute inset-0"
                initial={false}
                animate={bloom ? { opacity: 1, transition: { duration: 0.2 } } : { opacity: 0, transition: { duration: 0 } }}
              >
                <Image src={f.src} alt="" fill sizes="(max-width: 500px) 90vw, 440px" className="object-contain" {...load} />
              </motion.div>
            )}
          </>
        )}
        <div
          className="frame-glint absolute inset-0"
          style={{
            WebkitMaskImage: `url(${frameSrc})`,
            maskImage: `url(${frameSrc})`,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
          }}
        />
      </div>

      {children && (
        <div className="@container absolute flex flex-col items-center justify-center" style={holeBox}>
          {children}
        </div>
      )}
    </motion.div>
  );
}
