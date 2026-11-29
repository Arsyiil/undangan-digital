"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { PopOrnament } from "@/components/motion/PopOrnament";
import { FlowerColumn } from "@/components/motion/FlowerColumn";
import { Monogram } from "@/components/ui/icons";
import { useWedding } from "@/context/WeddingContext";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Cover undangan Palembang: mahkota monogram Aesan Gede → "Wedding Invitation" →
 * nama mempelai → foto dalam lengkung Rumah Limas berhias mawar burgundi & melati →
 * tanggal di antara motif pucuk rebung.
 */
export function Hero() {
  const { config, opened } = useWedding();
  const reduce = useReducedMotion();
  const active = opened;
  const d = new Date(config.eventDateIso);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { ...o, timeZone: "Asia/Jakarta" }).format(d);

  const reveal = (delay: number, y = 14) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y },
          transition: { duration: 0.85, ease: EASE, delay },
        };

  return (
    <section id="home" className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pt-16 pb-10 text-center">
      {/* Cahaya aurora burgundi-emas yang bergerak pelan di belakang nama (neo-adat.css) */}
      <div aria-hidden className="aurora" />
      {/* Lengkung emas sulur Palembang + mawar burgundi & melati di kedua sudut atas, selaras & simetris */}
      <FlowerColumn active={active} delay={0.35} className="absolute top-0 left-0 w-[24%] max-w-[8rem]" />
      <FlowerColumn mirror active={active} delay={0.35} className="absolute top-0 right-0 w-[24%] max-w-[8rem]" />

      {/* Mahkota Aesan Gede emas "jatuh" lalu memantul di atas monogram */}
      <PopOrnament name="aesanCrown" active={active} delay={0.4} from="above" origin="50% 100%" sway={0.8} eager className="relative z-10 w-36" sizes="160px" />
      <motion.div
        className="relative -mt-3 size-24"
        initial={reduce ? false : { opacity: 0, scale: 0.92 }}
        animate={active || reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
        transition={{ duration: 1, ease: EASE, delay: 0.45 }}
      >
        <Monogram a={config.brideNickname[0] ?? "A"} b={config.groomNickname[0] ?? "B"} className="absolute inset-2 text-ink" />
      </motion.div>

      <motion.p className="t-eyebrow mt-3 text-gold" {...reveal(0.55, -8)}>
        Wedding Invitation
      </motion.p>

      <h1 className="t-display mt-3 text-ink">
        <motion.span className="case-bride gold-shimmer inline-block" {...reveal(0.65)}>
          {config.brideNickname}
        </motion.span>{" "}
        <motion.span className="t-script gold-shimmer-gold inline-block px-1 text-gold normal-case" {...reveal(0.72)}>
          &amp;
        </motion.span>{" "}
        <motion.span className="case-groom gold-shimmer inline-block" {...reveal(0.79)}>
          {config.groomNickname}
        </motion.span>
      </h1>

      <motion.p className="t-serif-italic mt-3 text-lg text-ink2" {...reveal(0.88, 10)}>
        {config.hashtag}
      </motion.p>

      {/* Foto cover di dalam pintu ukir Rumah Limas bermahkota + untaian bunga sabit di kakinya */}
      <div className="relative mt-6 flex w-[88%] max-w-[21rem] flex-col items-center">
        <OrnateFrame
          frame="limasCarved"
          photo={config.photos.cover}
          alt={`${config.brideNickname} & ${config.groomNickname}`}
          eager
          active={active}
          delay={0.7}
          className="w-full"
        />
        <PopOrnament
          name="floralCrescent"
          active={active}
          delay={1.25}
          origin="50% 20%"
          sway={0.9}
          eager
          className="relative z-10 -mt-[30%] w-[108%]"
          sizes="380px"
        />
      </div>

      {/* Tanggal di antara dua garis emas pucuk rebung */}
      <motion.div className="mt-8 flex flex-col items-center gap-3" {...reveal(0.98, 12)}>
        <div className="hairline w-44" aria-hidden />
        <div className="tabular flex items-center gap-4 text-ink2">
          <span className="t-eyebrow">{fmt({ weekday: "long" })}</span>
          <span className="h-9 w-px bg-gold/55" />
          <span className="flex flex-col items-center leading-none">
            <span className="font-display text-[calc(2.4rem*var(--heading-scale))] text-ink">{fmt({ day: "2-digit" })}</span>
            <span className="t-eyebrow mt-1">{fmt({ month: "long" })}</span>
          </span>
          <span className="h-9 w-px bg-gold/55" />
          <span className="t-eyebrow">{fmt({ year: "numeric" })}</span>
        </div>
        <div className="hairline w-44" aria-hidden />
      </motion.div>

      <motion.a
        href="#couple"
        className="mt-auto flex flex-col items-center gap-1 pt-9 text-ink2"
        initial={reduce ? false : { opacity: 0 }}
        animate={active || reduce ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 1.35, duration: 0.8 }}
        aria-label="Gulir ke bawah"
      >
        <span className="t-eyebrow">Scroll</span>
        <motion.span animate={reduce ? undefined : { y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}>
          <ChevronDown className="size-4 text-gold" />
        </motion.span>
      </motion.a>
    </section>
  );
}
