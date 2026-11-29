"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { FloralFrame } from "@/components/motion/FloralFrame";
import { Ornament } from "@/components/motion/Ornament";
import { ArchPhoto } from "@/components/ui/ArchPhoto";
import { Monogram } from "@/components/ui/icons";
import { popTransition } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Cover ala template: logo monogram → "Wedding Invitation" → nama → hashtag,
 * lalu foto dalam bingkai lengkung berhias bunga.
 */
export function Hero() {
  const { config, opened } = useWedding();
  // Cover "pop up" lagi setiap kali kembali dikunjungi (scroll ke atas).
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const active = opened && inView;
  const d = new Date(config.eventDateIso);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { ...o, timeZone: "Asia/Jakarta" }).format(d);

  const show = (delay: number, y = 30) => ({
    initial: { opacity: 0, y, scale: 0.85 },
    animate: active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y, scale: 0.85 },
    transition: popTransition(delay),
  });

  return (
    <section ref={sectionRef} id="home" className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pt-14 pb-10 text-center">
      {/* Kolom bunga + lengkung emas menggantung dari kedua sudut atas */}
      <Ornament name="sideLeft" active={active} delay={0.45} origin="0% 0%" sway={1.2} duration={6.6} className="absolute top-0 left-0 w-[30%] max-w-[9.5rem]" sizes="160px" />
      <Ornament name="sideRight" active={active} delay={0.6} origin="100% 0%" sway={1.2} duration={7.2} className="absolute top-0 right-0 w-[30%] max-w-[9.5rem]" sizes="160px" />
      {/* Logo monogram */}
      <motion.div
        className="relative size-24"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={active ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
      >
        <Monogram a={config.brideNickname[0] ?? "A"} b={config.groomNickname[0] ?? "B"} className="absolute inset-4 text-ink" />
      </motion.div>

      <motion.p className="t-eyebrow mt-4 text-gold" {...show(0.7, -16)}>
        Wedding Invitation
      </motion.p>

      <h1 className="t-display mt-3 text-ink">
        <motion.span className="case-bride inline-block" {...show(0.85)}>
          {config.brideNickname}
        </motion.span>{" "}
        <motion.span className="t-script inline-block px-1 text-gold normal-case" {...show(0.95)}>
          &amp;
        </motion.span>{" "}
        <motion.span className="case-groom inline-block" {...show(1.05)}>
          {config.groomNickname}
        </motion.span>
      </h1>

      <motion.p className="t-serif-italic mt-3 text-lg text-ink2" {...show(1.15, 16)}>
        {config.hashtag}
      </motion.p>

      {/* Foto cover */}
      <motion.div
        className="relative mt-8 w-[58%] max-w-[15rem]"
        initial={{ opacity: 0, scale: 0.82, y: 30 }}
        animate={active ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.82, y: 30 }}
        transition={popTransition(0.9)}
      >
        <FloralFrame>
          <ArchPhoto photo={config.photos.cover} alt={`${config.brideNickname} & ${config.groomNickname}`} eager />
        </FloralFrame>
      </motion.div>

      <motion.div className="tabular mt-14 flex items-center gap-4 text-ink2" {...show(1.35)}>
        <span className="t-eyebrow">{fmt({ weekday: "long" })}</span>
        <span className="h-10 w-px bg-gold/60" />
        <span className="flex flex-col items-center leading-none">
          <span className="font-display text-[calc(2.4rem*var(--heading-scale))] text-ink">{fmt({ day: "2-digit" })}</span>
          <span className="t-eyebrow mt-1">{fmt({ month: "long" })}</span>
        </span>
        <span className="h-10 w-px bg-gold/60" />
        <span className="t-eyebrow">{fmt({ year: "numeric" })}</span>
      </motion.div>


      <motion.a
        href="#couple"
        className="mt-auto flex flex-col items-center gap-1 pt-10 text-ink2"
        initial={{ opacity: 0 }}
        animate={active ? { opacity: 1 } : {}}
        transition={{ delay: 2, duration: 1 }}
        aria-label="Gulir ke bawah"
      >
        <span className="t-eyebrow">Scroll</span>
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}>
          <ChevronDown className="size-4 text-gold" />
        </motion.span>
      </motion.a>
    </section>
  );
}
