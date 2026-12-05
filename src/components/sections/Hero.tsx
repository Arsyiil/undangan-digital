"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { PopOrnament } from "@/components/motion/PopOrnament";
import { FlowerColumn } from "@/components/motion/FlowerColumn";
import { Monogram } from "@/components/ui/icons";
import { useWedding } from "@/context/WeddingContext";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Isi cover mulai muncul saat pintu gerbang mulai terbuka (bukan tersembunyi di baliknya). */
const OPEN = 0.7;

/**
 * Cover undangan Palembang: teks inti (nama mempelai & tanggal) langsung terbaca jelas,
 * sementara ornamen sudut/tepi muncul bertahap (150–300ms stagger, 0.9–1.25s ease-out).
 */
export function Hero() {
  const { config, opened } = useWedding();
  const reduce = useReducedMotion();
  const active = opened;
  const d = new Date(config.eventDateIso);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { ...o, timeZone: "Asia/Jakarta" }).format(d);

  const reveal = (delay: number, y = 10) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y },
          transition: { duration: 1.0, ease: EASE, delay: delay + OPEN },
        };

  return (
    <motion.section
      id="home"
      className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pt-16 pb-10 text-center"
      // Seperti kamera mundur pelan saat gerbang terbuka
      style={{ transformOrigin: "50% 35%" }}
      initial={reduce ? false : { scale: 1.06 }}
      animate={active || reduce ? { scale: 1 } : { scale: 1.06 }}
      transition={{ duration: 2.6, delay: 0.3, ease: [0.25, 0.1, 0.2, 1] }}
    >
      {/* Lapisan cahaya lembut (statis di balik teks inti agar nama & tanggal langsung terbaca) */}
      <div aria-hidden className="aurora" />
      {/* Lapisan 1 (tepi/sudut): kolom bunga sudut kiri & kanan — muncul membesar (pop up) dari sudut,
          tepat saat pintu gerbang selesai terbelah (~2,3 dtk) agar efeknya terlihat */}
      <FlowerColumn effect="pop" active={active} delay={2.1} className="absolute top-0 left-0 w-[24%] max-w-[8rem]" />
      <FlowerColumn effect="pop" mirror active={active} delay={2.3} className="absolute top-0 right-0 w-[24%] max-w-[8rem]" />

      {/* Lapisan 2 (+220ms): Mahkota Aesan Gede di atas monogram */}
      <PopOrnament name="aesanCrown" active={active} delay={0.37 + OPEN} from="above" origin="50% 100%" sway={0.8} eager className="relative z-10 w-36" sizes="160px" />
      <motion.div
        className="relative -mt-3 size-24"
        initial={reduce ? false : { opacity: 0, scale: 0.95 }}
        animate={active || reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
        transition={{ duration: 1.0, ease: EASE, delay: 0.12 + OPEN }}
      >
        <Monogram a={config.brideNickname[0] ?? "A"} b={config.groomNickname[0] ?? "B"} className="absolute inset-2 text-ink" />
      </motion.div>

      <motion.p className="t-eyebrow mt-3 text-gold" {...reveal(0.14, -6)}>
        Wedding Invitation
      </motion.p>

      <h1 className="t-display mt-3 text-ink">
        <motion.span className="case-bride gold-shimmer inline-block" {...reveal(0.28)}>
          {config.brideNickname}
        </motion.span>{" "}
        <motion.span className="t-script gold-shimmer-gold inline-block px-1 text-gold normal-case" {...reveal(0.4)}>
          &amp;
        </motion.span>{" "}
        <motion.span className="case-groom gold-shimmer inline-block" {...reveal(0.52)}>
          {config.groomNickname}
        </motion.span>
      </h1>

      <motion.p className="t-serif-italic mt-3 text-lg text-ink2" {...reveal(0.66, 8)}>
        {config.hashtag}
      </motion.p>

      {/* Bingkai pintu ukir Rumah Limas -> disusul kuntum/untaian bunga sabit (+250ms) */}
      <div className="relative mt-6 flex w-[88%] max-w-[21rem] flex-col items-center">
        <OrnateFrame
          frame="limasCarved"
          photo={config.photos.cover}
          alt={`${config.brideNickname} & ${config.groomNickname}`}
          walk={{ origin: "46% 33%", zoom: 1.55 }}
          eager
          active={active}
          delay={0.42 + OPEN}
          className="w-full"
        />
        <PopOrnament
          name="floralCrescent"
          active={active}
          delay={1.4 + OPEN}
          origin="50% 20%"
          sway={0.9}
          pop
          eager
          className="relative z-10 -mt-[30%] w-[108%]"
          sizes="380px"
        />
      </div>

      {/* Tanggal muncul bertahap per bagian */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <motion.div className="hairline w-44" aria-hidden {...reveal(0.76, 6)} />
        <div className="tabular flex items-center gap-4 text-ink2">
          <motion.span className="t-eyebrow" {...reveal(0.84, 8)}>
            {fmt({ weekday: "long" })}
          </motion.span>
          <span className="h-9 w-px bg-gold/55" />
          <span className="flex flex-col items-center leading-none">
            <motion.span className="font-display text-[calc(2.4rem*var(--heading-scale))] text-ink" {...reveal(0.96, 10)}>
              {fmt({ day: "2-digit" })}
            </motion.span>
            <motion.span className="t-eyebrow mt-1" {...reveal(1.08, 8)}>
              {fmt({ month: "long" })}
            </motion.span>
          </span>
          <span className="h-9 w-px bg-gold/55" />
          <motion.span className="t-eyebrow" {...reveal(1.2, 8)}>
            {fmt({ year: "numeric" })}
          </motion.span>
        </div>
        <motion.div className="hairline w-44" aria-hidden {...reveal(1.24, 6)} />
      </div>

      <motion.a
        href="#couple"
        className="mt-auto flex flex-col items-center gap-1 pt-9 text-ink2"
        initial={reduce ? false : { opacity: 0 }}
        animate={active || reduce ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 1.32 + OPEN, duration: 0.9, ease: EASE }}
        aria-label="Gulir ke bawah"
      >
        <span className="t-eyebrow">Scroll</span>
        <motion.span animate={reduce ? undefined : { y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}>
          <ChevronDown className="size-4 text-gold" />
        </motion.span>
      </motion.a>
    </motion.section>
  );
}
