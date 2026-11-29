"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useWedding } from "@/context/WeddingContext";
import { Closing } from "./Closing";
import { Countdown } from "./Countdown";
import { Couple } from "./Couple";
import { DesktopCover } from "./DesktopCover";
import { Dresscode } from "./Dresscode";
import { Events } from "./Events";
import { Footage } from "./Footage";
import { Gallery } from "./Gallery";
import { Gift } from "./Gift";
import { Hero } from "./Hero";
import { LiveStream } from "./LiveStream";
import { Rsvp } from "./Rsvp";
import { Story } from "./Story";
import { Verse } from "./Verse";
import { WeddingFilter } from "./WeddingFilter";
import { Wishes } from "./Wishes";

/**
 * Tata letak editorial: panel cover tetap di kiri (desktop) + kolom undangan
 * terpusat selebar ponsel. GSAP ScrollTrigger menangani staggered reveal
 * ([data-reveal]) dan parallax foto ([data-parallax]).
 */
export function InvitationContent() {
  const { opened } = useWedding();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      // Kartu/foto [data-reveal]: "pop up" setiap kali masuk layar (dari atas
      // maupun bawah), lalu disembunyikan lagi saat sudah keluar layar agar
      // pop-nya terulang ketika seksi dibuka kembali.
      const HIDDEN = { autoAlpha: 0, scale: 0.84, y: 36 };
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      gsap.set(items, { ...HIDDEN, force3D: true, transformOrigin: "50% 60%" });
      const pop = (batch: Element[]) =>
        gsap.to(batch, {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.9,
          ease: "back.out(1.7)",
          stagger: 0.09,
          overwrite: true,
        });
      const hide = (batch: Element[]) => gsap.set(batch, { ...HIDDEN, overwrite: true });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        end: "bottom 8%",
        onEnter: pop,
        onEnterBack: pop,
        onLeave: hide,
        onLeaveBack: hide,
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Hitung ulang posisi trigger setelah gerbang dibuka.
  useEffect(() => {
    if (!opened) return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => window.clearTimeout(id);
  }, [opened]);

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_480px] xl:grid-cols-[minmax(0,1fr)_500px]">
      <DesktopCover />
      <main
        ref={mainRef}
        className="relative mx-auto w-full max-w-[500px] overflow-x-clip bg-bg1 textured shadow-[0_0_80px_-20px_rgba(0,0,0,0.25)]"
      >
        {/* Urutan mengikuti konsep template: cover → couple → quote → love story →
            gallery → footage → save the date → event → dresscode & rundown → RSVP →
            live streaming → wedding gift → filter → wedding wish → thank you */}
        <Hero />
        <Couple />
        <Verse />
        <Story />
        <Gallery />
        <Footage />
        <Countdown />
        <Events />
        <Dresscode />
        <Rsvp />
        <LiveStream />
        <Gift />
        <WeddingFilter />
        <Wishes />
        <Closing />
      </main>
    </div>
  );
}
