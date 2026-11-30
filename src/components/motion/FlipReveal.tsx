"use client";

import { useAnimate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Kartu yang mula-mula memperlihatkan sisi belakang (`back`), lalu berbalik ke kanan
 * seperti membuka halaman dan memperlihatkan sisi depan (`children`).
 *
 * Dibuat dua tahap — putar sampai tegak lurus (90°), tukar sisi, lanjut dari -90° ke 0° —
 * sehingga tidak bergantung pada `backface-visibility`/`preserve-3d` yang sering
 * bermasalah di Safari & beberapa peramban ponsel.
 *
 * Berulang setiap kali digulir ke kartu: begitu kartu benar-benar keluar layar, diam-diam
 * kembali ke sisi belakang, lalu berbalik lagi saat terlihat (naik maupun turun).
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
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  /** Sisi depan sedang tampil (atau sedang berbalik ke depan). */
  const turned = useRef(false);
  const shown = useInView(ref, { amount }); // cukup terlihat untuk berbalik
  const present = useInView(ref); // masih ada bagian yang terlihat
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();

  // Tukar sisi langsung di DOM (tanpa render ulang React)
  const showFront = (front: boolean) => {
    if (frontRef.current) frontRef.current.style.visibility = front ? "visible" : "hidden";
    if (backRef.current) backRef.current.style.visibility = front ? "hidden" : "visible";
  };

  // Masuk layar → berbalik ke depan
  useEffect(() => {
    if (!shown || reduce || turned.current) return;
    turned.current = true;
    let live = true;
    const half = duration / 2;
    void (async () => {
      // Tahap 1: sisi belakang berputar sampai tegak lurus (makin cepat)
      await animate(scope.current, { rotateY: 90, scale: 0.95 }, { delay, duration: half, ease: [0.55, 0, 1, 0.45] });
      if (!live || !turned.current) return;
      showFront(true);
      // Tahap 2: sisi depan melanjutkan putaran dan mendarat pelan
      await animate(scope.current, { rotateY: [-90, 0], scale: [0.95, 1] }, { duration: half, ease: [0, 0.55, 0.45, 1] });
    })();
    return () => {
      live = false;
    };
  }, [shown, reduce, animate, scope, delay, duration]);

  // Keluar layar sepenuhnya → kembali ke sisi belakang tanpa terlihat, siap berbalik lagi
  useEffect(() => {
    if (present || reduce || !turned.current) return;
    turned.current = false;
    void animate(scope.current, { rotateY: 0, scale: 1 }, { duration: 0 });
    showFront(false);
  }, [present, reduce, animate, scope]);

  return (
    <div ref={ref} className={className} style={{ perspective: "1200px" }}>
      <div ref={scope} className="relative">
        <div ref={frontRef} style={{ visibility: reduce ? "visible" : "hidden" }}>
          {children}
        </div>
        <div ref={backRef} className="absolute inset-0" style={{ visibility: reduce ? "hidden" : "visible" }} aria-hidden>
          {back}
        </div>
      </div>
    </div>
  );
}
