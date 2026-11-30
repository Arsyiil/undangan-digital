"use client";

import { useAnimate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Kartu yang mula-mula memperlihatkan sisi belakang (`back`), lalu berbalik ke kanan
 * seperti membuka halaman dan memperlihatkan sisi depan (`children`).
 *
 * Dibuat dua tahap — putar sampai tegak lurus (90°), tukar sisi, lanjut dari -90° ke 0° —
 * sehingga tidak bergantung pada `backface-visibility`/`preserve-3d` yang sering
 * bermasalah di Safari & beberapa peramban ponsel. Hanya berjalan sekali saat masuk layar.
 */
export function FlipReveal({
  back,
  children,
  className = "",
  delay = 0.6,
  duration = 1.4,
  amount = 0.5,
}: {
  back: ReactNode;
  children: ReactNode;
  className?: string;
  /** Jeda (detik) sisi belakang terlihat sebelum mulai berbalik. */
  delay?: number;
  /** Lama seluruh putaran (detik). */
  duration?: number;
  /** Porsi kartu yang harus terlihat sebelum berbalik. */
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [front, setFront] = useState(false);

  useEffect(() => {
    if (!inView || reduce) return;
    let live = true;
    const half = duration / 2;
    void (async () => {
      // Tahap 1: sisi belakang berputar sampai tegak lurus (makin cepat)
      await animate(scope.current, { rotateY: 90, scale: 0.95 }, { delay, duration: half, ease: [0.55, 0, 1, 0.45] });
      if (!live) return;
      setFront(true);
      // Tahap 2: sisi depan melanjutkan putaran dan mendarat pelan
      await animate(scope.current, { rotateY: [-90, 0], scale: [0.95, 1] }, { duration: half, ease: [0, 0.55, 0.45, 1] });
    })();
    return () => {
      live = false;
    };
  }, [inView, reduce, animate, scope, delay, duration]);

  const showFront = reduce || front;

  return (
    <div ref={ref} className={className} style={{ perspective: "1200px" }}>
      <div ref={scope} className="relative">
        <div style={{ visibility: showFront ? "visible" : "hidden" }}>{children}</div>
        <div className="absolute inset-0" style={{ visibility: showFront ? "hidden" : "visible" }} aria-hidden>
          {back}
        </div>
      </div>
    </div>
  );
}
