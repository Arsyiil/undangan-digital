"use client";

import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

export function Verse() {
  const { config } = useWedding();

  return (
    <section className="relative overflow-hidden px-5 py-24 text-center">
      {/* Ayat suci di dalam lengkung ukir Rumah Limas bersiku emas */}
      <OrnateFrame frame="limasArch" fill="bg-bg2/75" className="mx-auto w-full max-w-[25rem]">
        <div className="flex size-full flex-col items-center justify-center px-[8%] pt-[24%] pb-[7%]">
          <Reveal y={10}>
            <div className="flex items-center justify-center gap-2" aria-hidden>
              <span className="hairline w-8" />
              <BungaTanjungIcon className="size-3.5" />
              <span className="hairline w-8" />
            </div>
          </Reveal>
          <Reveal delay={0.1} y={14}>
            <blockquote className="t-serif-italic mt-2 text-[6.1cqw] leading-[1.42] text-ink">“{config.verseText}”</blockquote>
          </Reveal>
          <Reveal delay={0.2} y={10}>
            <div className="hairline mx-auto mt-3 w-16" />
            <p className="t-eyebrow mt-2 text-[3.6cqw] text-gold">{config.verseSource}</p>
          </Reveal>
        </div>
      </OrnateFrame>
    </section>
  );
}
