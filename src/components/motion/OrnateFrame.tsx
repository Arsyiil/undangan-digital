"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { FRAMES, type FrameKey } from "@/config/frames";
import { walkInTarget, walkInTransition } from "@/lib/walkIn";

/**
 * Bingkai ukir emas tradisional dengan foto/video/teks di dalam lubangnya.
 * - Foto dipotong persis mengikuti bentuk lubang (mask PNG) dan "mengendap" dari 1.08 → 1.
 * - Bingkai mekar lembut (pegas), lalu kilau emas melintas sesekali di atas ukirannya.
 * - `mirror` membalik bingkai (mis. buket bunga pindah ke kanan) tanpa membalik fotonya.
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
  /** Foto "berjalan" mendekat lalu memperbesar ke `origin` (posisi wajah, mis. "46% 33%") hingga skala `zoom`. */
  walk?: { origin: string; zoom: number };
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
  const holeBox: CSSProperties = { left: `${left}%`, top: `${f.hole.top}%`, width: `${f.hole.width}%`, height: `${f.hole.height}%` };
  const maskStyle: CSSProperties = {
    WebkitMaskImage: `url(${f.mask})`,
    maskImage: `url(${f.mask})`,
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
                // Kamera "berjalan" mendekat beberapa langkah lalu memperbesar ke wajah
                <motion.div
                  className="absolute inset-0 will-change-transform"
                  style={{ transformOrigin: walk.origin }}
                  initial={{ scale: 1 }}
                  animate={on ? walkInTarget(walk.zoom) : { scale: 1 }}
                  transition={walkInTransition(delay + 0.35)}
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
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bingkai ukir + kilau emas yang melintas (hanya di atas bagian emasnya) */}
      <div className="pointer-events-none absolute inset-0" style={flip} aria-hidden>
        <Image src={f.src} alt="" fill sizes="(max-width: 500px) 90vw, 440px" className="object-contain drop-shadow-[0_14px_22px_rgba(61,43,31,0.22)]" {...load} />
        <div
          className="frame-glint absolute inset-0"
          style={{
            WebkitMaskImage: `url(${f.src})`,
            maskImage: `url(${f.src})`,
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
