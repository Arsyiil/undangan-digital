"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useWedding } from "@/context/WeddingContext";
import { Ornament } from "@/components/motion/Ornament";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { zoomInTarget, zoomInTransition } from "@/lib/zoomIn";

/** Panel kiri (desktop) — foto cover tetap dengan judul editorial besar. */
export function DesktopCover() {
  const { config, opened, guestName } = useWedding();
  const desktop = config.photos.desktopCover;
  // Panel ini hanya tampil di layar lebar; di ponsel tidak dirender sama sekali
  // agar foto besarnya tidak ikut diunduh.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(config.eventDateIso));

  if (!isDesktop) return null;

  return (
    <aside className="dark-scope sticky top-0 hidden h-svh overflow-hidden bg-bg3 lg:block">
      {/* Foto memperbesar perlahan ke wajah pasangan */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: desktop?.zoomOrigin ?? "46% 14%" }}
        initial={{ scale: 1 }}
        animate={opened && !reduce ? zoomInTarget(desktop ? 1.06 : 1.28) : { scale: 1 }}
        transition={zoomInTransition(0.5)}
      >
        <Image
          src={desktop?.src ?? config.photos.cover}
          alt="Foto pasangan"
          fill
          sizes="60vw"
          className="object-cover"
          style={desktop ? { objectPosition: desktop.position } : undefined}
          loading="eager"
          fetchPriority="high"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-bg3/95 via-bg3/25 to-bg3/40" />
      <Ornament name="lakuerCorner" origin="0% 0%" sway={0.8} duration={7.2} className="absolute top-6 left-6 z-[1] w-36 opacity-85" sizes="160px" />
      <Ornament name="lakuerCorner" mirror origin="100% 0%" sway={0.8} duration={7.2} delay={0.1} className="absolute top-6 right-6 z-[1] w-36 opacity-85" sizes="160px" />
      <div className="absolute inset-8 rounded-[2rem] border border-white/20" />

      <div className="absolute inset-x-0 bottom-0 p-14 text-white xl:p-20">
        <motion.p
          className="t-eyebrow text-white/75"
          initial={{ opacity: 0, y: 20 }}
          animate={opened ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.9 }}
        >
          {config.coupleTitle}
        </motion.p>
        <motion.h2
          className="case-cover mt-4 flex flex-wrap items-baseline gap-x-4 font-display text-[calc(clamp(3rem,5.6vw,6rem)*var(--heading-scale))] leading-[0.95] font-medium"
          initial={{ opacity: 0, y: 40 }}
          animate={opened ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.3, delay: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span>{config.brideNickname}</span>
          <span className="t-script text-gold normal-case">&amp;</span>
          <span>{config.groomNickname}</span>
        </motion.h2>
        <motion.div
          className="mt-6 flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.3 }}
        >
          <span className="h-px w-16 bg-gold" />
          <p className="t-small tracking-[0.2em] text-white/80 uppercase">{date}</p>
        </motion.div>
        <motion.p
          className="t-eyebrow mt-6 text-white/80"
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.4 }}
        >
          Hai, {guestName}
        </motion.p>
        <motion.p
          className="t-serif-italic mt-6 max-w-md text-xl text-white/70"
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 1.5 }}
        >
          “{config.story[config.story.length - 1]?.quote ?? "Two souls, one beautiful journey."}”
        </motion.p>
      </div>
    </aside>
  );
}
