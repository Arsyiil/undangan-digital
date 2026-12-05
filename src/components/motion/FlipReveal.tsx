"use client";

import { motion, useAnimate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const mod = (a: number, n: number) => ((a % n) + n) % n;

/**
 * Kartu yang mula-mula memperlihatkan sisi belakang (`back`), lalu berputar ke kanan dan
 * mendarat di sisi depan (`children`).
 *
 * - `turns` = jumlah setengah putaran (ganjil): 1 = sekali balik, 5 = dua setengah putaran.
 * - `dramatic`: kartu muncul membesar sambil memantul, berputar mulus beberapa kali,
 *   lalu mendarat dengan sedikit membesar disertai pendar emas.
 * - `children` boleh berupa fungsi `(landed) => ...` agar isi depan tahu kapan putaran selesai
 *   (mis. untuk memunculkan buket bunga setelah mendarat).
 *
 * Sisi yang terlihat ditukar langsung di DOM setiap kali kartu tegak lurus (tanpa
 * `backface-visibility`/`preserve-3d` yang sering bermasalah di Safari & peramban ponsel);
 * sisi depan dicerminkan selama menghadap "terbalik" agar tetap terbaca benar.
 *
 * Berulang setiap kali digulir ke kartu: begitu kartu benar-benar keluar layar, diam-diam
 * kembali ke sisi belakang, lalu berputar lagi saat terlihat (naik maupun turun).
 */
export function FlipReveal({
  back,
  children,
  className = "",
  delay = 0.6,
  duration = 1.4,
  amount = 0.5,
  turns = 1,
  dramatic = false,
}: {
  back: ReactNode;
  children: ReactNode | ((landed: boolean) => ReactNode);
  className?: string;
  /** Jeda (detik) sisi belakang terlihat sebelum mulai berputar. */
  delay?: number;
  /** Lama seluruh putaran (detik). */
  duration?: number;
  /** Porsi kartu yang harus terlihat sebelum berputar. */
  amount?: number;
  /** Jumlah setengah putaran (ganjil agar mendarat di sisi depan). */
  turns?: number;
  /** Muncul memantul + mendarat dengan pendar emas. */
  dramatic?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  /** Kartu sedang/sudah berputar ke depan. */
  const turned = useRef(false);
  const shown = useInView(ref, { amount }); // cukup terlihat untuk berputar
  const present = useInView(ref); // masih ada bagian yang terlihat
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [landed, setLanded] = useState(false);

  const startScale = dramatic ? 0.55 : 1;
  const startOpacity = dramatic ? 0 : 1;
  const rot = useMotionValue(0);
  const scale = useMotionValue(startScale);
  const opacity = useMotionValue(startOpacity);
  const transform = useTransform([rot, scale], ([r, s]: number[]) => `rotateY(${r}deg) scale(${s})`);
  const halves = Math.max(1, Math.round(turns) | 1); // paksa ganjil

  /** Tampilkan satu sisi; `mirrored` membalik sisi depan selama kartu menghadap terbalik. */
  const showSide = (front: boolean, mirrored = false) => {
    if (frontRef.current) {
      frontRef.current.style.visibility = front ? "visible" : "hidden";
      frontRef.current.style.transform = front && mirrored ? "scaleX(-1)" : "";
    }
    if (backRef.current) backRef.current.style.visibility = front ? "hidden" : "visible";
  };

  // Tukar sisi setiap kali kartu melewati posisi tegak lurus (±90°, ±270°, ...)
  useMotionValueEvent(rot, "change", (r) => {
    const front = mod(Math.floor((r + 90) / 180), 2) === 1;
    showSide(front, true);
  });

  // Masuk layar → (muncul) → berputar ke depan → mendarat
  useEffect(() => {
    if (!shown || reduce || turned.current) return;
    turned.current = true;
    // Hanya dibatalkan bila kartu keluar layar sepenuhnya (efek reset di bawah), bukan saat
    // porsi terlihatnya sempat turun sebentar di bawah ambang — agar tidak macet di sisi belakang.
    const ok = () => turned.current;
    void (async () => {
      if (dramatic) {
        void animate(opacity, 1, { duration: 0.45, ease: "easeOut" });
        await animate(scale, [startScale, 1.08, 1], { duration: 0.85, times: [0, 0.6, 1], ease: [0.22, 1, 0.36, 1] });
        if (!ok()) return;
        // Mengecil sedikit saat berputar kencang, lalu membesar ketika mendarat
        void animate(scale, [1, 0.9, 0.92, 1.07, 1], { delay, duration: duration + 0.5, times: [0, 0.3, 0.7, 0.88, 1], ease: "easeInOut" });
      }
      await animate(rot, 180 * halves, { delay, duration, ease: dramatic ? [0.45, 0.05, 0.15, 1] : [0.6, 0, 0.35, 1] });
      if (!ok()) return;
      // Kembali ke 0° (tampak identik) agar tidak tersisa transformasi 3D
      rot.jump(0);
      showSide(true);
      setLanded(true);
      if (dramatic && glowRef.current) {
        void animate(glowRef.current, { opacity: [0, 0.9, 0], scale: [0.6, 1.15, 1.35] }, { duration: 1.3, ease: "easeOut" });
      }
    })();
  }, [shown, reduce, animate, rot, scale, opacity, delay, duration, dramatic, halves, startScale]);

  // Keluar layar sepenuhnya → kembali ke sisi belakang tanpa terlihat, siap berputar lagi
  useEffect(() => {
    if (present || reduce || !turned.current) return;
    turned.current = false;
    rot.jump(0);
    scale.jump(startScale);
    opacity.jump(startOpacity);
    showSide(false);
    void Promise.resolve().then(() => setLanded(false));
  }, [present, reduce, rot, scale, opacity, startScale, startOpacity]);

  const front = typeof children === "function" ? children(reduce ? true : landed) : children;

  return (
    <div ref={ref} className={`relative ${className}`} style={{ perspective: "1200px" }}>
      {dramatic && !reduce && (
        <div
          ref={glowRef}
          aria-hidden
          className="pointer-events-none absolute -inset-[18%] rounded-full opacity-0"
          style={{ background: "radial-gradient(closest-side, rgba(243, 213, 142, 0.85), rgba(197, 160, 89, 0.35) 55%, transparent)" }}
        />
      )}
      <motion.div ref={scope} className="relative" style={reduce ? undefined : { transform, opacity }}>
        <div ref={frontRef} style={{ visibility: reduce ? "visible" : "hidden" }}>
          {front}
        </div>
        <div ref={backRef} className="absolute inset-0" style={{ visibility: reduce ? "hidden" : "visible" }} aria-hidden>
          {back}
        </div>
      </motion.div>
    </div>
  );
}
