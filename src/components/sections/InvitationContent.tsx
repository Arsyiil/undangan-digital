"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CreamPage, PAGE_TEXTURE, type PageOrnamentVariant, type PageTone } from "@/components/motion/CreamPage";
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
 * Urutan halaman & warnanya. Ritme: krem → putih → merah; setiap pergantian warna diberi
 * pita ukir emas (lihat CreamPage).
 */
const PAGES: { id: string; Section: () => React.ReactNode; tone: PageTone; ornament: PageOrnamentVariant; medallion?: boolean }[] = [
  { id: "hero", Section: Hero, tone: "cream", ornament: "cover", medallion: true },
  { id: "couple", Section: Couple, tone: "white", ornament: "songket", medallion: true },
  { id: "verse", Section: Verse, tone: "red", ornament: "minimal" },
  { id: "story", Section: Story, tone: "cream", ornament: "songket" },
  { id: "gallery", Section: Gallery, tone: "white", ornament: "minimal" },
  { id: "footage", Section: Footage, tone: "red", ornament: "minimal" },
  { id: "countdown", Section: Countdown, tone: "cream", ornament: "songket", medallion: true },
  { id: "events", Section: Events, tone: "white", ornament: "songket" },
  { id: "dresscode", Section: Dresscode, tone: "cream", ornament: "songket" },
  { id: "rsvp", Section: Rsvp, tone: "white", ornament: "songket" },
  { id: "livestream", Section: LiveStream, tone: "cream", ornament: "minimal" },
  { id: "gift", Section: Gift, tone: "white", ornament: "songket", medallion: true },
  { id: "filter", Section: WeddingFilter, tone: "cream", ornament: "minimal" },
  { id: "wishes", Section: Wishes, tone: "white", ornament: "songket" },
  { id: "closing", Section: Closing, tone: "red", ornament: "cover", medallion: true },
];

/**
 * Tata letak editorial: panel cover tetap di kiri (desktop) + kolom undangan
 * terpusat selebar ponsel. GSAP ScrollTrigger menangani staggered reveal ([data-reveal])
 * dan parallax halus latar ([data-bg-parallax], <= 12px).
 */
export function InvitationContent() {
  const { opened, backgroundStyle } = useWedding();
  const mainRef = useRef<HTMLElement>(null);
  const isDarkBg = backgroundStyle === "songketMalam";

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      // [data-reveal]: muncul sekali. Teks naik & menajam dari kabur; foto/video "meletup"
      // (skala memantul). Hanya transform + opacity (+ blur ringan untuk teks).
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      const isMedia = (el: HTMLElement) => !!el.querySelector("img, video") || el.tagName === "IMG";
      const media = items.filter(isMedia);
      const text = items.filter((el) => !isMedia(el));
      gsap.set(text, { autoAlpha: 0, y: 22, filter: "blur(6px)", force3D: true });
      gsap.set(media, { autoAlpha: 0, scale: 0.86, y: 26, force3D: true, transformOrigin: "50% 70%" });

      ScrollTrigger.batch(text, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.85,
            ease: "power3.out",
            stagger: 0.08,
            overwrite: true,
            clearProps: "filter",
          }),
      });
      ScrollTrigger.batch(media, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.9,
            ease: "back.out(1.7)",
            stagger: 0.09,
            overwrite: true,
          }),
      });

      // Transisi halaman (digerakkan gulir): isi halaman berikutnya naik & menjadi terang saat
      // masuk, isi halaman yang lewat memudar & sedikit mengecil saat keluar dari atas layar.
      gsap.utils.toArray<HTMLElement>("[data-page-in]", root).forEach((el, i) => {
        if (i === 0) return; // halaman pembuka sudah terlihat
        gsap.fromTo(
          el,
          { autoAlpha: 0.25, y: 70, scale: 0.97 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top 96%", end: "top 45%", scrub: 0.5 },
          },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-page-out]", root).forEach((el, i, all) => {
        if (i === all.length - 1) return; // halaman penutup tidak memudar
        gsap.fromTo(
          el,
          { autoAlpha: 1, y: 0, scale: 1 },
          {
            autoAlpha: 0,
            y: -50,
            scale: 0.96,
            ease: "power1.in",
            scrollTrigger: { trigger: el, start: "bottom 38%", end: "bottom top", scrub: 0.5 },
          },
        );
      });

      // Parallax sangat halus pada sapuan latar tiap halaman (hanya transform, <= 12px)
      gsap.utils.toArray<HTMLElement>("[data-bg-parallax]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { y: -10 },
          {
            y: 10,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.4,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Hitung ulang posisi trigger setelah gerbang selesai terbuka.
  useEffect(() => {
    if (!opened) return;
    const t1 = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    const t2 = window.setTimeout(() => ScrollTrigger.refresh(), 1950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [opened]);

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_480px] xl:grid-cols-[minmax(0,1fr)_500px]">
      <DesktopCover />
      <main
        ref={mainRef}
        className={`relative isolate mx-auto w-full max-w-[500px] overflow-x-clip bg-bg1 shadow-[0_0_80px_-25px_rgba(61,43,31,0.22)] ${isDarkBg ? "palembang-dark" : ""}`}
        style={
          isDarkBg
            ? undefined
            : { backgroundColor: PAGE_TEXTURE.cream.base, backgroundImage: `url(${PAGE_TEXTURE.cream.tile})`, backgroundSize: PAGE_TEXTURE.size }
        }
      >
        {PAGES.map(({ id, Section, tone, ornament, medallion }, i) => (
          <CreamPage
            key={id}
            tone={tone}
            ornament={ornament}
            medallion={medallion}
            prev={PAGES[i - 1]?.tone}
            active={i === 0 ? opened : undefined}
          >
            <Section />
          </CreamPage>
        ))}
      </main>
    </div>
  );
}
