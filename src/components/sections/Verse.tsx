"use client";

import { FlipReveal } from "@/components/motion/FlipReveal";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

/** Teks ayat muncul kira-kira saat sisi depan kartu mulai menghadap. */
const TEXT_AT = 1.4;

export function Verse() {
  const { config } = useWedding();

  return (
    <section className="relative overflow-hidden px-5 py-24 text-center">
      {/* Kartu ayat: mula-mula sisi belakang (lengkung emas berlambang bunga tanjung), lalu
          berbalik ke kanan memperlihatkan ayat suci di dalam lengkung ukir Rumah Limas. */}
      <FlipReveal
        className="mx-auto w-full max-w-[25rem]"
        back={
          <OrnateFrame frame="limasArch" fill="bg-bg2/75" className="w-full">
            <div className="flex size-full flex-col items-center justify-center gap-[4cqw] pt-[18%]">
              <span className="hairline w-[30cqw]" />
              <BungaTanjungIcon className="size-[16cqw] opacity-90" />
              <span className="hairline w-[30cqw]" />
            </div>
          </OrnateFrame>
        }
      >
        <OrnateFrame frame="limasArch" fill="bg-bg2/75" className="w-full">
          <div className="flex size-full flex-col items-center justify-center px-[8%] pt-[24%] pb-[7%]">
            <Reveal delay={TEXT_AT} y={10}>
              <div className="flex items-center justify-center gap-2" aria-hidden>
                <span className="hairline w-8" />
                <BungaTanjungIcon className="size-3.5" />
                <span className="hairline w-8" />
              </div>
            </Reveal>
            <Reveal delay={TEXT_AT} index={1} y={14}>
              <blockquote className="t-serif-italic mt-2 text-[6.1cqw] leading-[1.42] text-ink">“{config.verseText}”</blockquote>
            </Reveal>
            <Reveal delay={TEXT_AT} index={2} y={8}>
              <div className="hairline mx-auto mt-3 w-16" />
            </Reveal>
            <Reveal delay={TEXT_AT} index={3} y={10}>
              <p className="t-eyebrow mt-2 text-[3.6cqw] text-gold">{config.verseSource}</p>
            </Reveal>
          </div>
        </OrnateFrame>
      </FlipReveal>
    </section>
  );
}
