"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useId, useRef } from "react";

/** Kurva ease-out tenang untuk suasana pernikahan (durasi 0.8s – 1.5s). */
const CALM_EASE = [0.22, 1, 0.36, 1] as const;

const L1_DUR = 0.95; // Layer 1: daun, ranting, sulur rangka
const L2_DUR = 1.1;  // Layer 2: bunga utama (teratai, mawar, bunga tanjung)
const L3_DUR = 0.95; // Layer 3: kuntum kecil, melati & titik emas
const STAGGER_STEP = 0.22; // Jeda 220ms antar-lapisan (dalam rentang 150-300ms)
const BREATH_DUR = 7.2;

function layerMotion(show: boolean, reduce: boolean | null, delay: number, duration: number, initialScale = 0.94, initialY = 0) {
  if (reduce) return {};
  return {
    initial: { opacity: 0, scale: initialScale, y: initialY },
    animate: show ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: initialScale, y: initialY },
    transition: { duration, delay, ease: CALM_EASE },
  };
}

/**
 * Ornamen sudut atas Hero & Closing: lengkung emas sulur + teratai/mawar Palembang + melati.
 * Muncul bertahap: Layer 1 (daun & ranting) -> Layer 2 (bunga utama) -> Layer 3 (kuntum kecil).
 */
export function PalembangCornerBloom({
  mirror = false,
  active,
  baseDelay = 0.15,
  className = "",
  sway = 0.9,
}: {
  mirror?: boolean;
  active?: boolean;
  baseDelay?: number;
  className?: string;
  sway?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });
  const reduce = useReducedMotion();
  const show = active ?? inView;
  const uid = useId().replace(/:/g, "");
  const angle = mirror ? [sway, -sway, sway] : [-sway, sway, -sway];

  return (
    <div ref={ref} aria-hidden className={`pointer-events-none select-none ${className}`}>
      <motion.div
        style={{ transformOrigin: mirror ? "100% 0%" : "0% 0%" }}
        animate={reduce ? undefined : { rotate: angle, scale: [1, 1.012, 1] }}
        transition={{ duration: BREATH_DUR, ease: "easeInOut", repeat: Infinity }}
      >
        <svg
          viewBox="0 0 240 420"
          fill="none"
          className="h-auto w-full"
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        >
          <defs>
            <linearGradient id={`pcb-gold-${uid}`} x1="0" y1="0" x2="220" y2="380" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D8B874" />
              <stop offset="55%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#9A7839" />
            </linearGradient>
            <radialGradient id={`pcb-lotus-${uid}`} cx="44%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#D4846E" />
              <stop offset="55%" stopColor="#9E4A42" />
              <stop offset="100%" stopColor="#722B2B" />
            </radialGradient>
            <radialGradient id={`pcb-blush-${uid}`} cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#F6E5DE" />
              <stop offset="60%" stopColor="#E3BDB6" />
              <stop offset="100%" stopColor="#C8918C" />
            </radialGradient>
            <radialGradient id={`pcb-jasmine-${uid}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="70%" stopColor="#F6EDE1" />
              <stop offset="100%" stopColor="#E4D2BA" />
            </radialGradient>
            <linearGradient id={`pcb-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#96A582" />
              <stop offset="100%" stopColor="#5D6D4E" />
            </linearGradient>
          </defs>

          {/* LAYER 1: Daun, ranting pakis lembut & sulur emas */}
          <motion.g
            style={{ transformOrigin: "20px 20px" }}
            {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.94)}
          >
            <path
              d="M0 0 H205 C148 26 108 64 76 128 C50 182 42 256 14 334 L0 364 Z"
              fill="#E6D5C1"
              fillOpacity="0.2"
            />
            <path d="M12 396 V86 C12 40 42 12 88 12 H224" stroke={`url(#pcb-gold-${uid})`} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M20 364 V92 C20 50 48 20 92 20 H198" stroke={`url(#pcb-gold-${uid})`} strokeWidth="0.7" strokeOpacity="0.75" strokeLinecap="round" />
            <path d="M108 12 L114 20 L120 12 L126 20 L132 12 L138 20 L144 12 L150 20 L156 12" stroke={`url(#pcb-gold-${uid})`} strokeWidth="0.8" strokeOpacity="0.7" strokeLinejoin="round" />
            <path d="M46 28 C78 26 98 44 106 66 C111 80 100 92 89 86 C80 81 84 68 94 71" stroke={`url(#pcb-gold-${uid})`} strokeWidth="1.1" strokeLinecap="round" />
            <path d="M26 78 C24 114 42 140 66 150 C79 155 90 144 83 134 C77 126 66 132 70 140" stroke={`url(#pcb-gold-${uid})`} strokeWidth="1.05" strokeLinecap="round" />
            <path d="M22 184 C44 198 58 222 50 246 C44 262 28 258 32 246" stroke={`url(#pcb-gold-${uid})`} strokeWidth="0.95" strokeLinecap="round" />

            <g fill={`url(#pcb-leaf-${uid})`} fillOpacity="0.86">
              <path d="M98 46 C118 34 142 36 154 48 C134 58 112 56 98 46 Z" />
              <path d="M126 30 C142 18 164 16 174 26 C158 36 138 36 126 30 Z" fillOpacity="0.74" />
              <path d="M52 104 C74 96 92 106 100 124 C78 128 60 120 52 104 Z" />
              <path d="M28 156 C48 148 68 160 72 180 C50 182 34 172 28 156 Z" fillOpacity="0.8" />
              <path d="M36 226 C56 220 72 234 74 252 C52 252 38 242 36 226 Z" fillOpacity="0.78" />
              <path d="M18 286 C36 284 48 298 46 316 C28 312 18 302 18 286 Z" fillOpacity="0.7" />
            </g>
            <g stroke="#E6D5C1" strokeWidth="0.6" strokeOpacity="0.7" strokeLinecap="round">
              <path d="M100 46 Q126 44 149 47" />
              <path d="M54 105 Q76 112 96 122" />
              <path d="M30 158 Q50 166 68 177" />
              <path d="M38 228 Q54 236 70 249" />
            </g>
          </motion.g>

          {/* LAYER 2: Bunga utama (teratai / mawar burgundi & blush, plus bunga tanjung sudut) */}
          <motion.g
            style={{ transformOrigin: "54px 86px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.9)}
          >
            {/* Teratai Palembang / Mawar Utama */}
            <g transform="translate(56, 62)">
              <circle cx="0" cy="0" r="24" fill={`url(#pcb-lotus-${uid})`} fillOpacity="0.93" />
              <path d="M-18 -6 C-14 -20 4 -24 16 -14 C22 -4 18 14 4 20 C-10 22 -22 10 -18 -6 Z" fill="#7A2E2E" fillOpacity="0.68" />
              <path d="M-12 -8 C-4 -16 10 -14 14 -3 C14 8 4 15 -7 12 C-15 8 -16 -2 -12 -8 Z" fill="#A64E48" fillOpacity="0.84" />
              <path d="M-7 -4 C-2 -10 7 -8 8 0 C7 7 -1 9 -7 5 C-10 2 -9 -2 -7 -4 Z" fill="#C9766C" fillOpacity="0.88" />
              <path d="M-3 -1 C0 -4 4 -2 3 2 C2 4 -2 4 -3 1 Z" fill="#F0CFC5" fillOpacity="0.85" />
            </g>

            {/* Mawar Blush kedua */}
            <g transform="translate(46, 134)">
              <circle cx="0" cy="0" r="18" fill={`url(#pcb-blush-${uid})`} fillOpacity="0.94" />
              <path d="M-13 -4 C-8 -15 6 -16 13 -6 C16 4 8 14 -3 14 C-12 12 -16 3 -13 -4 Z" fill="#DAAFA8" fillOpacity="0.75" />
              <path d="M-7 -3 C-3 -9 5 -8 8 -1 C7 6 -1 9 -6 5 C-9 2 -9 -1 -7 -3 Z" fill="#C4837D" fillOpacity="0.8" />
              <circle cx="0" cy="0" r="3.2" fill="#8A3B3B" fillOpacity="0.65" />
            </g>

            {/* Bunga Tanjung sudut */}
            <g transform="translate(28, 28) scale(0.85)">
              <g fill={`url(#pcb-gold-${uid})`} fillOpacity="0.92">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <path key={deg} d="M0 -14 Q3 -5 0 0 Q-3 -5 0 -14 Z" transform={`rotate(${deg})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="3" fill="#7A2E2E" stroke="#E6D5C1" strokeWidth="0.7" />
            </g>
          </motion.g>

          {/* LAYER 3: Kuntum kecil, melati & titik emas */}
          <motion.g
            style={{ transformOrigin: "80px 120px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.9)}
          >
            {[
              { x: 96, y: 36, s: 1 },
              { x: 34, y: 206, s: 0.9 },
            ].map((m, idx) => (
              <g key={idx} transform={`translate(${m.x}, ${m.y}) scale(${m.s})`}>
                <g fill={`url(#pcb-jasmine-${uid})`} stroke="#C5A059" strokeWidth="0.45" strokeOpacity="0.6">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse key={deg} cx="0" cy="-9" rx="4.2" ry="7.5" transform={`rotate(${deg})`} />
                  ))}
                </g>
                <circle cx="0" cy="0" r="2.6" fill="#C5A059" />
              </g>
            ))}

            <g transform="translate(152, 24) rotate(35)">
              <path d="M0 -7 C4 -2 4 4 0 7 C-4 4 -4 -2 0 -7 Z" fill={`url(#pcb-jasmine-${uid})`} stroke="#C5A059" strokeWidth="0.4" />
            </g>
            <g transform="translate(26, 264) rotate(-18)">
              <path d="M0 -8 C4.5 -2 4.5 5 0 8 C-4.5 5 -4.5 -2 0 -8 Z" fill={`url(#pcb-blush-${uid})`} stroke="#8D3B3B" strokeWidth="0.35" />
            </g>

            <g fill={`url(#pcb-gold-${uid})`}>
              <circle cx="174" cy="34" r="1.7" fillOpacity="0.75" />
              <circle cx="192" cy="24" r="1.2" fillOpacity="0.6" />
              <circle cx="78" cy="166" r="1.5" fillOpacity="0.65" />
              <circle cx="52" cy="284" r="1.3" fillOpacity="0.6" />
              <circle cx="22" cy="332" r="1.6" fillOpacity="0.6" />
              <path d="M126 58 L128.5 62 L126 66 L123.5 62 Z" fillOpacity="0.7" />
            </g>
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Mahkota Songket puncak halaman (tepi atas):
 * Layer 1 (garis songket, pucuk rebung & sulur) -> Layer 2 (bunga tanjung pusat) -> Layer 3 (kuntum tabur & permata).
 */
export function SongketEdgeCrown({
  show,
  baseDelay = 0.05,
  opacity = 0.82,
  className = "",
}: {
  show: boolean;
  baseDelay?: number;
  opacity?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`} style={{ opacity }}>
      <svg viewBox="0 0 480 112" fill="none" className="h-auto w-full">
        <defs>
          <linearGradient id={`sec-gold-${uid}`} x1="0" y1="56" x2="480" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0.15" />
            <stop offset="20%" stopColor="#D7B772" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#B78E43" />
            <stop offset="80%" stopColor="#D7B772" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id={`sec-fade-${uid}`} x1="240" y1="0" x2="240" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7A2E2E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#7A2E2E" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* LAYER 1: Tenun garis pucuk rebung & sulur */}
        <motion.g
          style={{ transformOrigin: "240px 0px" }}
          {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.96, -8)}
        >
          <path d="M24 0 H456 C410 38 330 62 240 66 C150 62 70 38 24 0 Z" fill={`url(#sec-fade-${uid})`} />
          <path d="M24 10 H456" stroke={`url(#sec-gold-${uid})`} strokeWidth="1.2" />
          <path d="M44 16 H436" stroke={`url(#sec-gold-${uid})`} strokeWidth="0.65" strokeOpacity="0.75" />
          <g stroke={`url(#sec-gold-${uid})`} strokeWidth="0.9" strokeLinejoin="round" fill="#C5A059" fillOpacity="0.14">
            <path d="M84 16 L96 34 L108 16 L120 34 L132 16 L144 34 L156 16 L168 34 L180 16 L192 34 L204 16" />
            <path d="M276 16 L288 34 L300 16 L312 34 L324 16 L336 34 L348 16 L360 34 L372 16 L384 34 L396 16" />
          </g>
          <path d="M188 16 L240 68 L292 16" stroke={`url(#sec-gold-${uid})`} strokeWidth="1.25" fill="#7A2E2E" fillOpacity="0.08" strokeLinejoin="round" />
          <path d="M204 16 L240 54 L276 16" stroke={`url(#sec-gold-${uid})`} strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M206 38 C176 46 154 38 136 48 C122 56 126 68 138 64 C146 61 143 52 135 55" stroke={`url(#sec-gold-${uid})`} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M274 38 C304 46 326 38 344 48 C358 56 354 68 342 64 C334 61 337 52 345 55" stroke={`url(#sec-gold-${uid})`} strokeWidth="1.1" strokeLinecap="round" />
        </motion.g>

        {/* LAYER 2: Bunga Tanjung pusat */}
        <motion.g
          style={{ transformOrigin: "240px 38px" }}
          {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.86)}
        >
          <g transform="translate(240, 38)">
            <circle cx="0" cy="0" r="18" fill="#FAF6F0" fillOpacity="0.88" stroke="#C5A059" strokeWidth="0.9" />
            <g fill="#C5A059">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path key={deg} d="M0 -14 Q3 -5 0 0 Q-3 -5 0 -14 Z" transform={`rotate(${deg})`} />
              ))}
            </g>
            <circle cx="0" cy="0" r="3.6" fill="#7A2E2E" stroke="#FAF6F0" strokeWidth="0.8" />
          </g>
        </motion.g>

        {/* LAYER 3: Kuntum kecil, butir pucuk rebung & permata gantung */}
        <motion.g
          style={{ transformOrigin: "240px 48px" }}
          {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.9)}
        >
          <g fill="#7A2E2E" fillOpacity="0.45">
            {[96, 120, 144, 168, 192, 288, 312, 336, 360, 384].map((cx) => (
              <circle key={cx} cx={cx} cy="23" r="1.4" />
            ))}
          </g>
          <path d="M240 70 L245 79 L240 88 L235 79 Z" fill="#C5A059" fillOpacity="0.85" />
          <circle cx="240" cy="96" r="2" fill="#7A2E2E" fillOpacity="0.65" />
          <g fill="#C5A059" fillOpacity="0.72">
            <path d="M62 24 L65 27 L62 30 L59 27 Z" />
            <path d="M418 24 L421 27 L418 30 L415 27 Z" />
            <circle cx="164" cy="54" r="1.5" />
            <circle cx="316" cy="54" r="1.5" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Ornamen sudut tepi Songket (kiri/kanan):
 * Layer 1 (garis pucuk rebung, sulur & daun emas) -> Layer 2 (medallion bunga cina) -> Layer 3 (melati & tabur).
 */
export function SongketCornerGarland({
  show,
  mirror = false,
  baseDelay = 0.08,
  opacity = 0.72,
  sway = 0.75,
  className = "",
}: {
  show: boolean;
  mirror?: boolean;
  baseDelay?: number;
  opacity?: number;
  sway?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const angle = mirror ? [sway, -sway, sway] : [-sway, sway, -sway];

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`} style={{ opacity }}>
      <motion.div
        style={{ transformOrigin: mirror ? "100% 0%" : "0% 0%" }}
        animate={reduce ? undefined : { rotate: angle, scale: [1, 1.012, 1] }}
        transition={{ duration: BREATH_DUR, ease: "easeInOut", repeat: Infinity }}
      >
        <svg
          viewBox="0 0 180 320"
          fill="none"
          className="h-auto w-full"
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        >
          <defs>
            <linearGradient id={`scg-gold-${uid}`} x1="0" y1="0" x2="140" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DFC17D" />
              <stop offset="55%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#9A7839" />
            </linearGradient>
          </defs>

          {/* LAYER 1: Rangka garis pucuk rebung, sulur & daun */}
          <motion.g
            style={{ transformOrigin: "14px 14px" }}
            {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.94)}
          >
            <path d="M0 0 H148 C104 42 74 96 64 166 C56 226 36 276 0 308 Z" fill="#E6D5C1" fillOpacity="0.2" />
            <path d="M10 304 V22 C10 15 15 10 22 10 H164" stroke={`url(#scg-gold-${uid})`} strokeWidth="1.35" strokeLinecap="round" />
            <path d="M18 272 V26 C18 21 21 18 26 18 H142" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.7" strokeOpacity="0.75" strokeLinecap="round" />
            <path d="M18 54 L28 63 L18 72 L28 81 L18 90 L28 99 L18 108 L28 117 L18 126 L28 135 L18 144" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.85" strokeOpacity="0.75" strokeLinejoin="round" />
            <path d="M54 18 L63 28 L72 18 L81 28 L90 18 L99 28 L108 18 L117 28 L126 18" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.85" strokeOpacity="0.75" strokeLinejoin="round" />
            <path d="M46 72 C46 112 66 138 68 176 C69 198 54 214 42 204 C33 197 39 184 49 189" stroke={`url(#scg-gold-${uid})`} strokeWidth="1.15" strokeLinecap="round" />
            <path d="M72 46 C104 46 126 62 134 82 C139 95 128 106 118 99 C110 94 115 83 123 86" stroke={`url(#scg-gold-${uid})`} strokeWidth="1.05" strokeLinecap="round" />
            <path d="M48 148 C34 176 28 214 34 252" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.9" strokeOpacity="0.75" strokeLinecap="round" />
            <g fill={`url(#scg-gold-${uid})`} fillOpacity="0.55">
              <path d="M54 102 C68 94 82 98 86 110 C72 114 60 110 54 102 Z" />
              <path d="M98 48 C108 38 122 38 128 48 C116 54 104 54 98 48 Z" />
              <path d="M42 228 C54 222 64 230 64 242 C52 242 44 236 42 228 Z" />
            </g>
          </motion.g>

          {/* LAYER 2: Bunga Cina / Bunga Tanjung sudut */}
          <motion.g
            style={{ transformOrigin: "46px 46px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.86)}
          >
            <g transform="translate(46, 46)">
              <path d="M0 -24 L24 0 L0 24 L-24 0 Z" fill="#7A2E2E" fillOpacity="0.12" stroke={`url(#scg-gold-${uid})`} strokeWidth="1.1" />
              <path d="M0 -16 L16 0 L0 16 L-16 0 Z" fill="#FAF6F0" fillOpacity="0.85" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.75" />
              <g fill={`url(#scg-gold-${uid})`}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <path key={deg} d="M0 -13 Q2.8 -4.5 0 0 Q-2.8 -4.5 0 -13 Z" transform={`rotate(${deg})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="3" fill="#7A2E2E" />
            </g>
          </motion.g>

          {/* LAYER 3: Kuntum melati kecil & butir emas */}
          <motion.g
            style={{ transformOrigin: "64px 144px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.88)}
          >
            <g transform="translate(64, 144) scale(0.85)">
              <g fill="#FAF6F0" stroke={`url(#scg-gold-${uid})`} strokeWidth="0.8">
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-9" rx="3.8" ry="6.8" transform={`rotate(${deg})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="2.6" fill="#7A2E2E" />
            </g>
            <path d="M94 74 L98 78 L94 82 L90 78 Z" fill={`url(#scg-gold-${uid})`} fillOpacity="0.75" />
            <circle cx="34" cy="264" r="1.8" fill={`url(#scg-gold-${uid})`} fillOpacity="0.7" />
            <circle cx="144" cy="28" r="1.6" fill={`url(#scg-gold-${uid})`} fillOpacity="0.65" />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Deret Tumpal Pucuk Rebung Songket di tepi bawah halaman:
 * Layer 1 (segitiga pucuk rebung) -> Layer 2 (bunga tanjung pusat) -> Layer 3 (mutiara emas & mahkota).
 */
export function SongketEdgeTumpal({
  show,
  baseDelay = 0.12,
  opacity = 0.8,
  className = "",
}: {
  show: boolean;
  baseDelay?: number;
  opacity?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`} style={{ opacity }}>
      <svg viewBox="0 0 480 96" fill="none" className="h-auto w-full">
        <defs>
          <linearGradient id={`set-gold-${uid}`} x1="0" y1="48" x2="480" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0.15" />
            <stop offset="20%" stopColor="#D7B772" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#B78E43" />
            <stop offset="80%" stopColor="#D7B772" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id={`set-fade-${uid}`} x1="240" y1="96" x2="240" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7A2E2E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#7A2E2E" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* LAYER 1: Tumpal pucuk rebung & garis dasar */}
        <motion.g
          style={{ transformOrigin: "240px 96px" }}
          {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.96, 8)}
        >
          <path d="M24 96 H456 C410 62 330 42 240 38 C150 42 70 62 24 96 Z" fill={`url(#set-fade-${uid})`} />
          <path d="M24 86 H456" stroke={`url(#set-gold-${uid})`} strokeWidth="1.2" />
          <path d="M44 80 H436" stroke={`url(#set-gold-${uid})`} strokeWidth="0.65" strokeOpacity="0.75" />
          <g stroke={`url(#set-gold-${uid})`} strokeWidth="0.9" strokeLinejoin="round" fill="#C5A059" fillOpacity="0.16">
            <path d="M72 80 L84 58 L96 80 L108 58 L120 80 L132 58 L144 80 L156 58 L168 80 L180 58 L192 80 L204 58 L216 80" />
            <path d="M264 80 L276 58 L288 80 L300 58 L312 80 L324 58 L336 80 L348 58 L360 80 L372 58 L384 80 L396 58 L408 80" />
          </g>
          <path d="M196 80 L240 32 L284 80" stroke={`url(#set-gold-${uid})`} strokeWidth="1.2" fill="#7A2E2E" fillOpacity="0.1" strokeLinejoin="round" />
        </motion.g>

        {/* LAYER 2: Bunga Tanjung pusat */}
        <motion.g
          style={{ transformOrigin: "240px 62px" }}
          {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.86)}
        >
          <g transform="translate(240, 62)">
            <circle cx="0" cy="0" r="15" fill="#FAF6F0" fillOpacity="0.9" stroke="#C5A059" strokeWidth="0.9" />
            <g fill="#C5A059">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path key={deg} d="M0 -12 Q2.6 -4 0 0 Q-2.6 -4 0 -12 Z" transform={`rotate(${deg})`} />
              ))}
            </g>
            <circle cx="0" cy="0" r="3" fill="#7A2E2E" stroke="#FAF6F0" strokeWidth="0.7" />
          </g>
        </motion.g>

        {/* LAYER 3: Butir pucuk rebung & berlian puncak */}
        <motion.g
          style={{ transformOrigin: "240px 44px" }}
          {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.9)}
        >
          <g fill="#C5A059" fillOpacity="0.85">
            {[84, 108, 132, 156, 180, 204, 276, 300, 324, 348, 372, 396].map((cx) => (
              <circle key={cx} cx={cx} cy="54" r="1.4" />
            ))}
          </g>
          <path d="M240 16 L244 23 L240 30 L236 23 Z" fill="#C5A059" fillOpacity="0.85" />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Rangkaian bunga sudut bingkai foto (Teratai / Mawar & Melati Palembang):
 * Layer 1 (daun & ranting sulur) -> Layer 2 (mawar burgundi & blush) -> Layer 3 (melati & kuncup emas).
 */
export function FloralCornerCluster({
  show,
  mirror = false,
  baseDelay = 0.08,
  sway = 1,
  className = "",
}: {
  show: boolean;
  mirror?: boolean;
  baseDelay?: number;
  sway?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const angle = mirror ? [sway, -sway, sway] : [-sway, sway, -sway];

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`}>
      <motion.div
        style={{ transformOrigin: mirror ? "80% 85%" : "20% 85%" }}
        animate={reduce ? undefined : { rotate: angle, scale: [1, 1.014, 1] }}
        transition={{ duration: BREATH_DUR, ease: "easeInOut", repeat: Infinity }}
      >
        <svg
          viewBox="0 0 260 220"
          fill="none"
          className="h-auto w-full"
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        >
          <defs>
            <radialGradient id={`fcc-rose-${uid}`} cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#C9766C" />
              <stop offset="55%" stopColor="#94413B" />
              <stop offset="100%" stopColor="#692222" />
            </radialGradient>
            <radialGradient id={`fcc-blush-${uid}`} cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FAF0EA" />
              <stop offset="58%" stopColor="#E5BFB7" />
              <stop offset="100%" stopColor="#C88E89" />
            </radialGradient>
            <radialGradient id={`fcc-jasmine-${uid}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#F6EDE1" />
              <stop offset="100%" stopColor="#E3D0B6" />
            </radialGradient>
            <linearGradient id={`fcc-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#96A582" />
              <stop offset="100%" stopColor="#5C6C4D" />
            </linearGradient>
          </defs>

          {/* LAYER 1: Daun & sulur emas */}
          <motion.g
            style={{ transformOrigin: "80px 150px" }}
            {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.92)}
          >
            <path d="M48 164 C32 132 34 94 56 64" stroke="#C5A059" strokeWidth="1" strokeOpacity="0.7" strokeLinecap="round" />
            <path d="M138 176 C172 180 206 164 226 138" stroke="#C5A059" strokeWidth="0.95" strokeOpacity="0.65" strokeLinecap="round" />
            <g fill={`url(#fcc-leaf-${uid})`} fillOpacity="0.88">
              <path d="M68 124 C44 98 42 68 58 46 C76 68 78 98 68 124 Z" />
              <path d="M84 114 C72 82 82 52 104 38 C114 66 104 94 84 114 Z" fillOpacity="0.78" />
              <path d="M116 146 C144 128 174 130 198 144 C172 160 140 160 116 146 Z" />
              <path d="M134 164 C164 158 192 168 212 184 C182 192 152 184 134 164 Z" fillOpacity="0.76" />
              <path d="M58 146 C34 148 18 164 16 184 C38 180 54 166 58 146 Z" fillOpacity="0.8" />
            </g>
          </motion.g>

          {/* LAYER 2: Bunga utama (mawar burgundi & mawar blush) */}
          <motion.g
            style={{ transformOrigin: "110px 120px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.88)}
          >
            <g transform="translate(96, 126)">
              <circle cx="0" cy="0" r="34" fill={`url(#fcc-rose-${uid})`} fillOpacity="0.94" />
              <path d="M-26 -8 C-20 -28 6 -33 22 -18 C31 -5 24 20 5 28 C-14 30 -31 14 -26 -8 Z" fill="#7A2E2E" fillOpacity="0.7" />
              <path d="M-17 -11 C-6 -22 14 -19 19 -4 C19 11 5 20 -9 16 C-21 11 -22 -2 -17 -11 Z" fill="#9E4A4A" fillOpacity="0.84" />
              <path d="M-9 -6 C-2 -14 10 -11 11 0 C10 9 -1 12 -9 7 C-14 3 -12 -3 -9 -6 Z" fill="#BE6E6E" fillOpacity="0.88" />
              <path d="M-4 -2 C0 -5 5 -2 4 3 C2 5 -3 5 -4 1 Z" fill="#E9C6C0" fillOpacity="0.85" />
            </g>
            <g transform="translate(154, 102)">
              <circle cx="0" cy="0" r="24" fill={`url(#fcc-blush-${uid})`} fillOpacity="0.95" />
              <path d="M-18 -5 C-12 -20 8 -21 17 -8 C21 5 11 18 -4 18 C-16 15 -21 4 -18 -5 Z" fill="#DCB2AB" fillOpacity="0.75" />
              <path d="M-9 -4 C-4 -12 7 -10 10 -1 C9 8 -1 11 -8 6 C-12 3 -11 -1 -9 -4 Z" fill="#C4837D" fillOpacity="0.8" />
              <circle cx="0" cy="0" r="4" fill="#8A3B3B" fillOpacity="0.65" />
            </g>
          </motion.g>

          {/* LAYER 3: Kuntum melati & titik emas */}
          <motion.g
            style={{ transformOrigin: "96px 166px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.88)}
          >
            {[
              { x: 64, y: 166, s: 1 },
              { x: 128, y: 168, s: 0.82 },
            ].map((m, idx) => (
              <g key={idx} transform={`translate(${m.x}, ${m.y}) scale(${m.s})`}>
                <g fill={`url(#fcc-jasmine-${uid})`} stroke="#C5A059" strokeWidth="0.55" strokeOpacity="0.65">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse key={deg} cx="0" cy="-11" rx="4.8" ry="8.5" transform={`rotate(${deg})`} />
                  ))}
                </g>
                <circle cx="0" cy="0" r="3" fill="#C5A059" />
              </g>
            ))}
            <circle cx="50" cy="60" r="2.5" fill="#C5A059" fillOpacity="0.8" />
            <circle cx="224" cy="140" r="2.2" fill="#C5A059" fillOpacity="0.75" />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Untaian bunga melengkung di kaki bingkai foto:
 * Layer 1 (daun & ranting) -> Layer 2 (teratai/mawar pusat & samping) -> Layer 3 (kuntum melati & liontin tanjung).
 */
export function FloralBottomSwag({
  show,
  mirror = false,
  baseDelay = 0.14,
  sway = 0.55,
  className = "",
}: {
  show: boolean;
  mirror?: boolean;
  baseDelay?: number;
  sway?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const angle = mirror ? [sway, -sway, sway] : [-sway, sway, -sway];

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`}>
      <motion.div
        style={{ transformOrigin: "50% 45%" }}
        animate={reduce ? undefined : { rotate: angle, scale: [1, 1.01, 1] }}
        transition={{ duration: BREATH_DUR, ease: "easeInOut", repeat: Infinity }}
      >
        <svg
          viewBox="0 0 560 220"
          fill="none"
          className="h-auto w-full"
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        >
          <defs>
            <radialGradient id={`fbs-rose-${uid}`} cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#C8756B" />
              <stop offset="55%" stopColor="#8F3C39" />
              <stop offset="100%" stopColor="#662020" />
            </radialGradient>
            <radialGradient id={`fbs-blush-${uid}`} cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FCF2EC" />
              <stop offset="60%" stopColor="#E5C0B8" />
              <stop offset="100%" stopColor="#C68C87" />
            </radialGradient>
            <radialGradient id={`fbs-jasmine-${uid}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F6EDE1" />
              <stop offset="100%" stopColor="#E2CEB3" />
            </radialGradient>
            <linearGradient id={`fbs-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#96A682" />
              <stop offset="100%" stopColor="#5B6B4C" />
            </linearGradient>
          </defs>

          {/* LAYER 1: Lengkung ranting emas & dedaunan */}
          <motion.g
            style={{ transformOrigin: "280px 140px" }}
            {...layerMotion(show, reduce, baseDelay, L1_DUR, 0.94)}
          >
            <path d="M52 74 C122 146 210 176 280 176 C350 176 438 146 508 74" stroke="#C5A059" strokeWidth="1.15" strokeOpacity="0.8" strokeLinecap="round" />
            <path d="M78 106 C144 162 222 186 280 186 C338 186 416 162 482 106" stroke="#C5A059" strokeWidth="0.65" strokeOpacity="0.6" strokeLinecap="round" />
            <g fill={`url(#fbs-leaf-${uid})`} fillOpacity="0.88">
              <path d="M126 116 C88 94 56 68 38 42 C72 52 104 78 126 116 Z" />
              <path d="M158 134 C124 128 90 132 64 146 C96 154 130 150 158 134 Z" fillOpacity="0.78" />
              <path d="M206 144 C178 122 156 96 146 72 C176 86 196 114 206 144 Z" fillOpacity="0.82" />
              <path d="M244 156 C214 164 184 180 166 200 C198 196 226 180 244 156 Z" fillOpacity="0.75" />
              <path d="M434 116 C472 94 504 68 522 42 C488 52 456 78 434 116 Z" />
              <path d="M402 134 C436 128 470 132 496 146 C464 154 430 150 402 134 Z" fillOpacity="0.78" />
              <path d="M354 144 C382 122 404 96 414 72 C384 86 364 114 354 144 Z" fillOpacity="0.82" />
              <path d="M316 156 C346 164 376 180 394 200 C362 196 334 180 316 156 Z" fillOpacity="0.75" />
            </g>
          </motion.g>

          {/* LAYER 2: Bunga utama (mawar burgundi & blush) */}
          <motion.g
            style={{ transformOrigin: "280px 146px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP, L2_DUR, 0.9)}
          >
            {[174, 386].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 134)`}>
                <circle cx="0" cy="0" r="28" fill={`url(#fbs-rose-${uid})`} fillOpacity="0.94" />
                <path d="M-21 -7 C-16 -23 5 -27 18 -15 C25 -4 20 16 4 23 C-12 25 -25 11 -21 -7 Z" fill="#7A2E2E" fillOpacity="0.72" />
                <path d="M-13 -9 C-4 -18 11 -15 15 -3 C15 9 4 16 -7 13 C-17 9 -18 -2 -13 -9 Z" fill="#9E4A4A" fillOpacity="0.84" />
                <path d="M-7 -5 C-2 -11 8 -9 9 0 C8 7 -1 10 -7 5 C-11 2 -9 -2 -7 -5 Z" fill="#BE6E6E" fillOpacity="0.88" />
                <circle cx="0" cy="0" r="3.5" fill="#EAD0C9" fillOpacity="0.8" />
              </g>
            ))}

            {[242, 318].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 152)`}>
                <circle cx="0" cy="0" r="23" fill={`url(#fbs-blush-${uid})`} fillOpacity="0.95" />
                <path d="M-16 -5 C-10 -18 7 -19 16 -7 C19 4 10 16 -4 16 C-15 14 -19 4 -16 -5 Z" fill="#DCB2AB" fillOpacity="0.78" />
                <path d="M-8 -4 C-3 -10 6 -9 9 -1 C8 7 -1 10 -7 5 C-11 2 -10 -1 -8 -4 Z" fill="#C4837D" fillOpacity="0.8" />
                <circle cx="0" cy="0" r="3.6" fill="#8A3B3B" fillOpacity="0.65" />
              </g>
            ))}

            <g transform="translate(280, 146)">
              <circle cx="0" cy="0" r="32" fill={`url(#fbs-rose-${uid})`} fillOpacity="0.96" />
              <path d="M-24 -8 C-18 -26 6 -31 21 -17 C29 -5 22 18 5 26 C-13 28 -29 13 -24 -8 Z" fill="#7A2E2E" fillOpacity="0.75" />
              <path d="M-15 -10 C-5 -20 13 -17 17 -4 C17 10 5 18 -8 14 C-19 10 -20 -2 -15 -10 Z" fill="#A04B4B" fillOpacity="0.85" />
              <path d="M-8 -5 C-2 -12 9 -10 10 0 C9 8 -1 11 -8 6 C-12 2 -11 -2 -8 -5 Z" fill="#C27272" fillOpacity="0.9" />
              <circle cx="0" cy="0" r="4" fill="#F2D7D0" fillOpacity="0.85" />
            </g>
          </motion.g>

          {/* LAYER 3: Kuntum melati & liontin Bunga Tanjung */}
          <motion.g
            style={{ transformOrigin: "280px 145px" }}
            {...layerMotion(show, reduce, baseDelay + STAGGER_STEP * 2, L3_DUR, 0.9)}
          >
            {[
              { x: 216, y: 126, s: 1 },
              { x: 344, y: 126, s: 1 },
              { x: 124, y: 114, s: 0.85 },
              { x: 436, y: 114, s: 0.85 },
            ].map((m, idx) => (
              <g key={idx} transform={`translate(${m.x}, ${m.y}) scale(${m.s})`}>
                <g fill={`url(#fbs-jasmine-${uid})`} stroke="#C5A059" strokeWidth="0.5" strokeOpacity="0.65">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse key={deg} cx="0" cy="-9.5" rx="4.2" ry="7.8" transform={`rotate(${deg})`} />
                  ))}
                </g>
                <circle cx="0" cy="0" r="2.6" fill="#C5A059" />
              </g>
            ))}

            <g transform="translate(280, 190)">
              <g fill="#C5A059" fillOpacity="0.92">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <path key={deg} d="M0 -10 Q2.2 -3.5 0 0 Q-2.2 -3.5 0 -10 Z" transform={`rotate(${deg})`} />
                ))}
              </g>
              <circle cx="0" cy="0" r="2.2" fill="#7A2E2E" />
            </g>
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}
