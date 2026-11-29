"use client";

import { Reveal } from "@/components/ui/Reveal";
import { Ornament } from "@/components/motion/Ornament";
import { useWedding } from "@/context/WeddingContext";

export function Verse() {
  const { config } = useWedding();
  const words = config.verseText.split(" ");

  return (
    <section className="dark-scope textured-dark relative isolate overflow-hidden bg-bg3 px-8 py-24 text-center">
      <Ornament name="goldCornerLeft" origin="0% 0%" sway={1} duration={6.4} className="absolute top-3 left-3 w-[30%] max-w-[8.5rem]" />
      <Ornament name="goldCornerRight" origin="100% 0%" sway={1} duration={7} delay={0.1} className="absolute top-3 right-3 w-[30%] max-w-[8.5rem]" />
      <Ornament name="goldCornerLeft" flipY origin="0% 100%" sway={1} duration={6.8} delay={0.2} className="absolute bottom-3 left-3 w-[30%] max-w-[8.5rem]" />
      <Ornament name="goldCornerRight" flipY origin="100% 100%" sway={1} duration={7.4} delay={0.3} className="absolute right-3 bottom-3 w-[30%] max-w-[8.5rem]" />

      <Reveal>
        <p className="t-h1 text-gold" aria-hidden>
          ❝
        </p>
      </Reveal>
      <p className="t-serif-italic on-dark mt-2 text-[calc(1.3rem*var(--heading-scale))] leading-relaxed">
        {words.map((w, i) => (
          <Reveal key={i} as="span" className="inline-block" y={10} delay={Math.min(i * 0.018, 1)}>
            {w}&nbsp;
          </Reveal>
        ))}
      </p>
      <Reveal delay={0.4}>
        <div className="hairline mx-auto mt-8 w-24" />
        <p className="t-eyebrow mt-4 text-gold">{config.verseSource}</p>
      </Reveal>
    </section>
  );
}
