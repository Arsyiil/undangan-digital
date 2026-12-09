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
import { Rsvp } from "./Rsvp";
import { Story } from "./Story";
import { Verse } from "./Verse";
import { WeddingFilter } from "./WeddingFilter";
import { Wishes } from "./Wishes";

/**
 * Urutan halaman & warnanya: warna dicampur, tapi dirangkai agar melebur:
 *   - putih hanya bersebelahan dengan krem (tak pernah langsung bertemu marun);
 *   - marun hadir berpasangan & selalu diapit krem, jadi pergantian terang↔gelap tidak terlalu sering.
 *   Krem (bunga tanjung emas), Putih (bunga teratai emas), Marun (bunga cempaka emas).
 * Penutup marun sebagai akhir. Setiap pergantian warna diberi pita songket (lihat CreamPage).
 */
const PAGES: { id: string; Section: () => React.ReactNode; tone: PageTone; ornament: PageOrnamentVariant; medallion?: boolean }[] = [
  { id: "hero", Section: Hero, tone: "cream", ornament: "cover", medallion: true },
  { id: "couple", Section: Couple, tone: "white", ornament: "songket", medallion: true },
  { id: "story", Section: Story, tone: "cream", ornament: "songket" },
  { id: "gallery", Section: Gallery, tone: "red", ornament: "minimal" },
  { id: "footage", Section: Footage, tone: "red", ornament: "minimal" },
  { id: "verse", Section: Verse, tone: "cream", ornament: "minimal" },
  { id: "events", Section: Events, tone: "white", ornament: "songket" },
  { id: "dresscode", Section: Dresscode, tone: "cream", ornament: "songket" },
  { id: "countdown", Section: Countdown, tone: "red", ornament: "songket", medallion: true },
  { id: "rsvp", Section: Rsvp, tone: "red", ornament: "songket" },
  { id: "gift", Section: Gift, tone: "cream", ornament: "songket", medallion: true },
  { id: "filter", Section: WeddingFilter, tone: "white", ornament: "minimal" },
  { id: "wishes", Section: Wishes, tone: "cream", ornament: "songket" },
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
      // [data-reveal]: teks mengikuti gulir; media (foto/video) muncul tenang sekali.
      // Hanya transform + opacity agar tidak mengaburkan teks inti.
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      const isMedia = (el: HTMLElement) => !!el.querySelector("img, video") || el.tagName === "IMG";
      const media = items.filter(isMedia);
      const text = items.filter((el) => !isMedia(el));
      // Teks [data-reveal]: naik dari bawah & menebal mengikuti gulir (scrub), mundur bila digulir balik
      text.forEach((el) =>
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 86%", scrub: 0.3 } },
        ),
      );
      // Lewati daftar kosong agar GSAP tidak memperingatkan "target not found"
      if (media.length) gsap.set(media, { autoAlpha: 0, scale: 0.94, y: 16, force3D: true, transformOrigin: "50% 70%" });

      if (media.length) ScrollTrigger.batch(media, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.18,
            overwrite: true,
          }),
      });

      // Transisi halaman (digerakkan gulir): isi halaman berikutnya naik pelan saat masuk.
      gsap.utils.toArray<HTMLElement>("[data-page-in]", root).forEach((el, i) => {
        if (i === 0) return; // halaman pembuka sudah terlihat
        gsap.fromTo(
          el,
          // Tanpa meredupkan isi: teks sudah punya efek muncul sendiri (lihat Reveal)
          { y: 40, scale: 0.985 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top 100%", end: "top 55%", scrub: 0.4 },
          },
        );
      });
      // (Efek memudar & mengecil saat halaman lewat sengaja dihapus: gulir terasa lebih tenang.)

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

    // Tinggi halaman berubah (foto/huruf selesai dimuat, galeri, dll.) → hitung ulang posisi pemicu,
    // agar efek memudar tidak terpicu di posisi lama (halaman tampak kosong).
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(root);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      ctx.revert();
    };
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
            index={i}
            active={i === 0 ? opened : undefined}
          >
            <Section />
          </CreamPage>
        ))}
      </main>
    </div>
  );
}
