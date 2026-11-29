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

/**
 * Lenis smooth scroll yang disinkronkan dengan gsap.ticker sehingga
 * ScrollTrigger dan Lenis memakai satu loop animasi yang sama.
 */
export function SmoothScrollProvider({ children, locked = false }: { children: ReactNode; locked?: boolean }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.085,
      wheelMultiplier: 0.95,
      autoRaf: false,
      anchors: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Kunci scroll (mis. selama amplop pembuka masih tertutup).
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
