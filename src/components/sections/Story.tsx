"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

export function Story() {
  const { config } = useWedding();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  return (
    <section id="story" className="textured relative bg-bg2 px-6 py-24">
      <SectionHeading eyebrow="Kisah Kami" title="Our Story" subtitle="Setiap langkah kecil yang membawa kami ke hari ini." />

      <ol ref={listRef} className="relative mt-14 space-y-12 pl-10">
        {/* Garis waktu yang "menggambar" diri seiring scroll */}
        <span className="absolute top-2 bottom-2 left-[11px] w-px bg-gold/20" aria-hidden />
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gold"
          style={{ scaleY: line }}
        />
        {config.story.map((s, i) => (
          <li key={s.id} data-reveal className="relative">
            <span className="absolute top-1.5 -left-10 grid size-[23px] place-items-center rounded-full border border-gold bg-bg2">
              <span className="size-2 rounded-full bg-gold" />
            </span>
            <p className="t-eyebrow text-gold">
              {String(i + 1).padStart(2, "0")} — {s.dateLabel}
            </p>
            <h3 className="t-h3 mt-2 text-ink">{s.title}</h3>
            <p className="t-body mt-2 text-ink2">{s.story}</p>
            {s.quote && <p className="t-serif-italic mt-3 border-l border-gold/50 pl-3 text-lg text-ink">“{s.quote}”</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
