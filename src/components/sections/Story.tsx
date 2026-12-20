"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StoryFrame } from "@/components/ui/StoryFrame";
import { useWedding } from "@/context/WeddingContext";
import { JustifiedText } from "@/components/ui/JustifiedText";

export function Story() {
  const { config } = useWedding();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });

  return (
    <section id="story" className="relative px-6 py-24">
      <SectionHeading eyebrow="Kisah Kami" title="Our Story" subtitle="Setiap langkah kecil yang membawa kami ke hari ini." />

      <ol ref={listRef} className="relative mt-14 space-y-16 pl-10">
        {/* Garis waktu yang "menggambar" diri seiring scroll */}
        <span className="absolute top-2 bottom-2 left-[11px] w-px bg-gold/20" aria-hidden />
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gold"
          style={{ scaleY: line }}
        />
        {config.story.map((s) => (
          <li key={s.id} className="relative">
            <Reveal index={0} y={8} className="absolute top-1.5 -left-10">
              <span className="grid size-[23px] place-items-center rounded-full border border-gold/60 bg-bg2 shadow-xs">
                <BungaTanjungIcon className="size-3.5" />
              </span>
            </Reveal>
            <Reveal index={0}>
              <p className="t-eyebrow text-gold">{s.dateLabel}</p>
            </Reveal>
            {/* Foto di sumbu halaman, bukan di sumbu kolom teks yang menjorok pl-10 */}
            {s.photo && <StoryFrame photo={s.photo} position={s.photoPosition} alt={s.title} className="mt-4 mb-6 ml-[calc(50%-7.5rem)] w-[12.5rem]" />}
            <h3 className="t-h3 mt-2 text-ink">
              <Reveal mask index={1}>{s.title}</Reveal>
            </h3>
            <Reveal index={2}>
              <JustifiedText text={s.story} className="t-body mt-2 text-ink2" />
            </Reveal>
            {s.quote && (
              <Reveal index={3}>
                <p className="t-serif-italic mt-3 text-lg text-ink">“{s.quote}”</p>
              </Reveal>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
