"use client";

import { Shirt, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

export function Dresscode() {
  const { config } = useWedding();
  const d = config.dresscode;

  return (
    <section id="dresscode" className="relative px-6 py-24">
      <SectionHeading eyebrow="Busana" title={d.title} subtitle={d.note} />

      {d.palette.length > 0 && (
        <div className="mt-10 flex justify-center gap-2">
          {d.palette.map((c, idx) => (
            <Reveal key={c} index={idx} y={10}>
              <span
                title={c}
                className="block size-10 rounded-full border-4 border-bg1 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] ring-1 ring-gold/30"
                style={{ background: c }}
              />
            </Reveal>
          ))}
        </div>
      )}

      <div className="mx-1.5 mt-10 grid grid-cols-2 gap-3 max-[374px]:mx-0 max-[374px]:gap-2">
        {[
          { label: d.maleLabel, text: d.maleAttire, Icon: Shirt },
          { label: d.femaleLabel, text: d.femaleAttire, Icon: Sparkles },
        ].map(({ label, text, Icon }, idx) => (
          <Reveal key={label} index={idx} y={16} className="card-paper px-5 py-6 text-center max-[374px]:px-2">
            <Reveal index={0} delay={idx * 0.06} y={10}>
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-bg2 text-gold">
                <Icon className="size-5" strokeWidth={1.5} />
              </span>
            </Reveal>
            <h3 className="t-h3 mt-3 text-ink">
              <Reveal mask index={1} delay={idx * 0.06}>{label}</Reveal>
            </h3>
            <Reveal index={2} delay={idx * 0.06}>
              <p className="t-small mt-2 text-ink2">{text}</p>
            </Reveal>
          </Reveal>
        ))}
      </div>

      {/* Rundown */}
      <div className="mt-20">
        <SectionHeading eyebrow="Susunan Acara" title="Rundown" />
        <ol className="relative mt-10">
          {config.rundown.map((r, i) => (
            <li key={`${r.time}-${i}`} className="grid grid-cols-[4.5rem_1fr] gap-4 pb-7 last:pb-0">
              <Reveal index={0} y={10} className="tabular pt-0.5 text-right">
                <span className="font-display text-[calc(1.5rem*var(--heading-scale))] leading-none text-gold">{r.time}</span>
              </Reveal>
              <div className="relative border-l border-gold/30 pb-1 pl-5">
                <span className="absolute top-1.5 -left-[5px] size-[9px] rotate-45 bg-gold" />
                <Reveal index={1}>
                  <p className="t-body font-semibold text-ink">{r.title}</p>
                </Reveal>
                <Reveal index={2}>
                  <p className="t-small text-ink2">{r.description}</p>
                </Reveal>
              </div>
            </li>
          ))}
        </ol>
        <Reveal delay={0.05}>
          <p className="t-small mt-8 text-center text-ink2 italic">Waktu dapat menyesuaikan kondisi di lokasi acara.</p>
        </Reveal>
      </div>
    </section>
  );
}
