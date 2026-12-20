"use client";

import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ChevronsDown, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/motion/SmoothScrollProvider";
import { useWedding } from "@/context/WeddingContext";

/** Satu layar penuh lewat dalam sekian detik. */
const SECONDS_PER_SCREEN = 9;
/** Jeda setelah sampul terbuka sebelum mulai bergulir sendiri. */
const START_AFTER_MS = 2200;

/** Sentuhan tamu di mana pun, kecuali pada tombol ber-`data-keep-scroll` (musik & tombol ini). */
function onGuestInput(run: () => void) {
  const handler = (e: Event) => {
    if (!(e.target instanceof Element && e.target.closest("[data-keep-scroll]"))) run();
  };
  const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  events.forEach((name) => window.addEventListener(name, handler, { capture: true, passive: true }));
  return () => events.forEach((name) => window.removeEventListener(name, handler, { capture: true }));
}

/**
 * Gulir otomatis: undangan berjalan pelan sendiri setelah dibuka. Berhenti begitu tamu menyentuh
 * layar, menggulir, atau mengetik; tombolnya melanjutkan dari posisi terakhir.
 */
export function AutoScroll() {
  const { config, phase } = useWedding();
  const lenis = useLenis();
  const [running, setRunning] = useState(false);
  const touched = useRef(false);
  const ready = phase === "done";

  // Mulai sendiri sekali, kecuali tamu sudah lebih dulu menggulir atau memilih gerak minimal.
  useEffect(() => {
    if (!ready || !config.autoScroll || touched.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setRunning(true), START_AFTER_MS);
    const off = onGuestInput(() => {
      touched.current = true;
      window.clearTimeout(timer);
    });
    return () => {
      window.clearTimeout(timer);
      off();
    };
  }, [ready, config.autoScroll]);

  useEffect(() => {
    if (!running) return;
    const stop = () => setRunning(false);
    let at = window.scrollY;
    let speed = 0;
    const step = (_time: number, deltaMs: number) => {
      const l = lenis.current;
      if (!l || l.isStopped) return stop(); // jendela foto / kamera sedang terbuka
      const dt = Math.min(deltaMs, 100) / 1000;
      speed += (window.innerHeight / SECONDS_PER_SCREEN - speed) * Math.min(1, dt * 2.5);
      // Tata letak bergeser (foto selesai dimuat): lanjutkan dari posisi yang sebenarnya.
      if (Math.abs(window.scrollY - at) > 4) at = window.scrollY;
      at = Math.min(at + speed * dt, l.limit);
      l.scrollTo(at, { immediate: true });
      if (at >= l.limit) stop();
    };
    gsap.ticker.add(step);
    const off = onGuestInput(stop);

    // Layar ponsel tidak meredup selama undangan bergulir sendiri.
    let alive = true;
    let lock: WakeLockSentinel | undefined;
    const keepAwake = () => {
      if (document.hidden) return;
      navigator.wakeLock?.request("screen").then(
        (l) => (alive ? (lock = l) : void l.release()),
        () => {},
      );
    };
    keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    return () => {
      alive = false;
      gsap.ticker.remove(step);
      off();
      document.removeEventListener("visibilitychange", keepAwake);
      void lock?.release();
    };
  }, [running, lenis]);

  if (!ready) return null;

  const toggle = () => {
    touched.current = true;
    const l = lenis.current;
    // Sudah di akhir: ulangi dari awal.
    if (!running && l && window.scrollY >= l.limit - 4) l.scrollTo(0, { immediate: true });
    setRunning(!running);
  };

  return (
    <motion.button
      type="button"
      data-keep-scroll
      onClick={toggle}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      whileTap={{ scale: 0.92 }}
      aria-label={running ? "Hentikan gulir otomatis" : "Gulir otomatis"}
      title={running ? "Hentikan gulir otomatis" : "Gulir otomatis"}
      className="fixed right-5 bottom-[4.6rem] z-[60] grid size-10 place-items-center rounded-full border border-gold/40 bg-btn1 text-btn1-ink shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] sm:right-7 sm:bottom-[5.1rem]"
    >
      {running ? <Pause className="size-4" /> : <ChevronsDown className="size-[18px]" />}
    </motion.button>
  );
}
