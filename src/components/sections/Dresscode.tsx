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

      <div className="mt-10 flex justify-center gap-2" data-reveal>
        {d.palette.map((c) => (
          <span
            key={c}
            title={c}
            className="size-10 rounded-full border-4 border-bg1 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] ring-1 ring-gold/30"
            style={{ background: c }}
          />
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3">
        {[
          { label: d.maleLabel, text: d.maleAttire, Icon: Shirt },
          { label: d.femaleLabel, text: d.femaleAttire, Icon: Sparkles },
        ].map(({ label, text, Icon }) => (
          <div key={label} data-reveal className="card-paper rounded-3xl p-5 text-center">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-bg2 text-gold">
              <Icon className="size-5" strokeWidth={1.5} />
            </span>
            <h3 className="t-h3 mt-3 text-ink">{label}</h3>
            <p className="t-small mt-2 text-ink2">{text}</p>
          </div>
        ))}
      </div>

      {/* Rundown */}
      <div className="mt-20">
        <SectionHeading eyebrow="Susunan Acara" title="Rundown" />
        <ol className="relative mt-10">
          {config.rundown.map((r, i) => (
            <li key={`${r.time}-${i}`} data-reveal className="grid grid-cols-[4.5rem_1fr] gap-4 pb-7 last:pb-0">
              <div className="tabular pt-0.5 text-right">
                <span className="font-display text-[calc(1.5rem*var(--heading-scale))] leading-none text-gold">{r.time}</span>
              </div>
              <div className="relative border-l border-gold/30 pb-1 pl-5">
                <span className="absolute top-1.5 -left-[5px] size-[9px] rotate-45 bg-gold" />
                <p className="t-body font-semibold text-ink">{r.title}</p>
                <p className="t-small text-ink2">{r.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <Reveal delay={0.2}>
          <p className="t-small mt-8 text-center text-ink2 italic">Waktu dapat menyesuaikan kondisi di lokasi acara.</p>
        </Reveal>
      </div>
    </section>
  );
}
