"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const LenisContext = createContext<RefObject<Lenis | null> | null>(null);

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Lenis smooth scroll yang disinkronkan dengan gsap.ticker (1 loop animasi tunggal)
 * dengan durasi 1.05s & easing out-expo agar guliran terasa halus namun tetap responsif.
 */
export function SmoothScrollProvider({ children, locked = false }: { children: ReactNode; locked?: boolean }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true,
      duration: 1.05,
      easing: easeOutExpo,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      autoRaf: false,
      anchors: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hitung ulang ScrollTrigger bila tinggi dokumen berubah (gambar selesai muat / form dibuka).
    let timer: number | null = null;
    const scheduleRefresh = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };

    const ro = new ResizeObserver(scheduleRefresh);
    ro.observe(document.body);
    window.addEventListener("load", scheduleRefresh);

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("load", scheduleRefresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Kunci scroll (mis. selama sampul pembuka masih tertutup).
  useEffect(() => {
    const lenis = lenisRef.current;
    const html = document.documentElement;
    if (locked) {
      lenis?.stop();
      html.style.overflow = "hidden";
    } else {
      html.style.overflow = "";
      lenis?.start();
      ScrollTrigger.refresh();
    }
  }, [locked]);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}

/** Ref ke instance Lenis (gunakan di event handler / effect, bukan saat render). */
export function useLenis() {
  const ref = useContext(LenisContext);
  if (!ref) throw new Error("useLenis harus dipakai di dalam <SmoothScrollProvider>.");
  return ref;
}
