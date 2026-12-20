"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRef } from "react";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { useWedding } from "@/context/WeddingContext";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Jeda singkat sebelum isi cover muncul saat halaman ini digulir masuk. */
/** Jeda antarelemen dipadatkan: seluruh sampul muncul dalam sekitar satu detik. */
const PACE = 0.35;

/**
 * Cover undangan Palembang: teks inti (nama mempelai & tanggal) langsung terbaca jelas,
 * sementara ornamen sudut/tepi muncul bertahap (jeda pendek, ease-out).
 */
export function Hero() {
  const { config, opened } = useWedding();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const active = opened && inView;
  const d = new Date(config.eventDateIso);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { ...o, timeZone: "Asia/Jakarta" }).format(d);

  const reveal = (delay: number, y = 10) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y },
          transition: { duration: 0.6, ease: EASE, delay: delay * PACE },
        };

  return (
    <motion.section
      ref={ref}
      id="home"
      className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pt-16 pb-10 text-center"
      style={{ transformOrigin: "50% 35%" }}
      initial={reduce ? false : { scale: 1.06 }}
      animate={active || reduce ? { scale: 1 } : { scale: 1.06 }}
      transition={{ duration: 1.4, ease: [0.25, 0.1, 0.2, 1] }}
    >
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

      {/* Foto di dalam pendopo ukir; lebarnya pas di dalam garis bingkai halaman */}
      <div className="relative mt-8 w-full">
        <OrnateFrame
          frame="pendopo"
          photo={config.photos.cover}
          alt={`${config.brideNickname} & ${config.groomNickname}`}
          walk={{ origin: "52% 22%", zoom: 1.2 }}
          eager
          active={active}
          delay={0.42 * PACE}
          className="w-full"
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
        transition={{ delay: 1.32 * PACE, duration: 0.6, ease: EASE }}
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
