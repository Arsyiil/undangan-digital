"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { FlowerColumn } from "@/components/motion/FlowerColumn";
import { PopOrnament } from "@/components/motion/PopOrnament";
import { Monogram } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

/** Kelopak melati & serbuk emas ringan (maks 8 partikel, dijeda di luar layar). */
const PETALS = [
  { left: "14%", delay: 0, dur: 9.5, size: 7, gold: false },
  { left: "26%", delay: 2.1, dur: 11, size: 5, gold: true },
  { left: "38%", delay: 4.2, dur: 10.2, size: 8, gold: false },
  { left: "52%", delay: 1.4, dur: 11.5, size: 5, gold: true },
  { left: "64%", delay: 3.3, dur: 9.8, size: 7, gold: false },
  { left: "76%", delay: 0.9, dur: 10.8, size: 4, gold: true },
  { left: "84%", delay: 2.8, dur: 10.4, size: 7, gold: false },
  { left: "46%", delay: 5.1, dur: 12, size: 6, gold: false },
];

export function Closing() {
  const { config } = useWedding();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.15 });
  const reduce = useReducedMotion();

  return (
    <section ref={sectionRef} id="thanks" className="relative overflow-hidden px-6 pt-48 pb-28 text-center">
      <div aria-hidden className="aurora" />
      {/* Ornamen sudut bertahap (tepi/sudut atas) */}
      <FlowerColumn delay={0.1} className="absolute top-0 left-0 w-[24%] max-w-[8rem]" />
      <FlowerColumn mirror delay={0.28} className="absolute top-0 right-0 w-[24%] max-w-[8rem]" />

      {/* Kelopak melati & kilau emas lembut yang jatuh perlahan */}
      {!reduce && inView && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {PETALS.map((p, idx) => (
            <motion.span
              key={idx}
              className="absolute -top-4 rounded-full will-change-transform"
              style={{
                left: p.left,
                width: p.size,
                height: p.gold ? p.size : p.size * 1.35,
                background: p.gold
                  ? "rgba(197, 160, 89, 0.45)"
                  : "radial-gradient(circle at 40% 35%, #FFFDF9, #EADBC8)",
                borderRadius: p.gold ? "999px" : "60% 40% 60% 40%",
              }}
              initial={{ y: -20, x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: [0, 520],
                x: [0, idx % 2 === 0 ? 18 : -18, idx % 2 === 0 ? -8 : 8],
                opacity: [0, 0.75, 0.75, 0],
                rotate: [0, idx % 2 === 0 ? 120 : -120],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </div>
      )}

      <Reveal index={0}>
        <p className="t-eyebrow text-gold">With Love &amp; Gratitude</p>
      </Reveal>
      <h2 className="t-display mt-4 text-ink">
        <Reveal mask index={1}>
          <span className="gold-shimmer inline-block">Thank You</span>
        </Reveal>
      </h2>
      <Reveal index={2}>
        <p className="t-body mx-auto mt-6 max-w-sm text-ink2">{config.closingText}</p>
      </Reveal>
      <Reveal index={3}>
        <p className="t-serif-italic mt-6 text-xl text-gold">Wassalamualaikum Warahmatullahi Wabarakatuh</p>
      </Reveal>

      {/* Mahkota Aesan Gede di atas monogram (cahaya lilin statis di belakangnya) */}
      <PopOrnament name="aesanCrown" from="above" delay={0.22} sway={0.8} className="relative z-10 mx-auto mt-12 w-40" sizes="170px" />
      <div className="relative mx-auto -mt-4 size-32">
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-6 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(230, 196, 132, 0.3) 0%, rgba(197, 160, 89, 0.07) 45%, transparent 72%)",
          }}
        />
        <Monogram a={config.brideNickname[0] ?? "A"} b={config.groomNickname[0] ?? "B"} className="relative size-full text-ink" />
      </div>

      <Reveal index={0}>
        <p className="t-eyebrow mt-10 text-ink2">Kami yang berbahagia</p>
      </Reveal>
      <p className="t-h1 mt-3 text-ink">
        <Reveal mask index={1}>
          <span className="case-bride">{config.brideNickname}</span> <span className="t-script text-gold normal-case">&amp;</span>{" "}
          <span className="case-groom">{config.groomNickname}</span>
        </Reveal>
      </p>
      <Reveal index={2}>
        <div className="hairline mx-auto my-6 w-28" />
      </Reveal>
      <Reveal index={3}>
        <p className="t-eyebrow text-gold">Family &amp; Friends</p>
      </Reveal>
      <ul className="t-small mt-3 space-y-1 text-ink2">
        {config.closingFamilies.map((f, idx) => (
          <Reveal key={f} as="li" index={4 + idx}>
            {f}
          </Reveal>
        ))}
      </ul>
      <Reveal index={4 + config.closingFamilies.length}>
        <p className="mt-8 font-display text-2xl text-gold italic">{config.hashtag}</p>
      </Reveal>

      <Reveal index={5 + config.closingFamilies.length}>
        <p className="t-small mt-16 text-ink2 opacity-60">Dibuat dengan cinta · Undangan Digital</p>
      </Reveal>
    </section>
  );
}
