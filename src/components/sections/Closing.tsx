"use client";

import Image from "next/image";
import { Monogram } from "@/components/ui/icons";
import { Ornament } from "@/components/motion/Ornament";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

export function Closing() {
  const { config } = useWedding();

  return (
    <section id="thanks" className="dark-scope textured-dark relative isolate overflow-hidden bg-bg3 px-6 pt-60 pb-24 text-center">
      <Ornament name="sideLeft" origin="0% 0%" sway={1.2} duration={6.6} className="absolute top-0 left-0 w-[28%] max-w-[9rem]" sizes="160px" />
      <Ornament name="sideRight" origin="100% 0%" sway={1.2} duration={7.2} delay={0.15} className="absolute top-0 right-0 w-[28%] max-w-[9rem]" sizes="160px" />
      <div className="absolute inset-0 -z-10">
        <div data-parallax className="absolute -inset-y-[10%] inset-x-0">
          <Image src={config.photos.cover} alt="" fill sizes="480px" className="object-cover opacity-25" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-bg3 via-bg3/70 to-bg3" />
      </div>


      <Reveal>
        <p className="t-eyebrow text-gold">With Love &amp; Gratitude</p>
        <h2 className="t-display on-dark mt-4">Thank You</h2>
        <p className="t-body on-dark mx-auto mt-6 max-w-sm opacity-80">{config.closingText}</p>
        <p className="t-serif-italic mt-6 text-xl text-gold">Wassalamualaikum Warahmatullahi Wabarakatuh</p>
      </Reveal>

      <div className="relative mx-auto mt-12 size-32" data-reveal>
        <Monogram a={config.brideNickname[0] ?? "A"} b={config.groomNickname[0] ?? "B"} className="on-dark absolute inset-0" />
      </div>

      <Reveal delay={0.1}>
        <p className="t-eyebrow on-dark mt-10 opacity-70">Kami yang berbahagia</p>
        <p className="t-h1 on-dark mt-3">
          <span className="case-bride">{config.brideNickname}</span> <span className="t-script text-gold normal-case">&amp;</span>{" "}
          <span className="case-groom">{config.groomNickname}</span>
        </p>
        <div className="hairline mx-auto my-6 w-28" />
        <p className="t-eyebrow text-gold">Family &amp; Friends</p>
        <ul className="t-small on-dark mt-3 space-y-1 opacity-80">
          {config.closingFamilies.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="mt-8 font-display text-2xl text-gold italic">{config.hashtag}</p>
      </Reveal>

      <p className="t-small on-dark mt-16 opacity-40">Dibuat dengan cinta · Undangan Digital</p>
    </section>
  );
}
