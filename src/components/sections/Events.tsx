"use client";

import { CalendarDays, Clock, Info, MapPin } from "lucide-react";
import { Ornament } from "@/components/motion/Ornament";
import { GateCard } from "@/components/ui/GateCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

/** Garis emas tipis dengan simpul sulur di tengahnya. */
function KnotDivider() {
  return (
    <div className="col-span-2 flex items-center gap-1 text-[#C9A55A]" aria-hidden>
      <span className="h-px flex-1 bg-current opacity-55" />
      <svg viewBox="0 0 64 12" className="h-2.5 w-auto" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M1 6c9 0 11-4 17-4 5 0 7 8 12 8M1 6c9 0 11 4 17 4 5 0 7-8 12-8M63 6c-9 0-11-4-17-4-5 0-7 8-12 8M63 6c-9 0-11 4-17 4-5 0-7-8-12-8" />
        <path d="M32 2.2 34 6l-2 3.8L30 6Z" fill="currentColor" stroke="none" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-55" />
    </div>
  );
}

/** Detail acara dalam kartu berpuncak gapura: judul → tanggal | jam → lokasi → tombol peta. */
export function Events() {
  const { config } = useWedding();

  return (
    <section id="events" className="relative px-6 py-24">
      <SectionHeading eyebrow="Waktu & Tempat" title="The Wedding Day" subtitle="Dengan penuh sukacita, kami mengundang Anda pada:" />

      <div className="mt-10 space-y-8">
        {config.events.map((e, i) => (
          <Reveal key={e.id} as="article" y={18} className="dark-scope">
            <GateCard className="grid grid-cols-2 px-6 pt-13 pb-9">
              <div className="col-span-2 pb-4 text-center">
                <div className="mb-3 flex justify-center">
                  <Ornament
                    name="pucukCrest"
                    origin="50% 60%"
                    sway={0.5}
                    duration={7.2}
                    delay={i * 0.08}
                    className="w-28"
                    sizes="140px"
                  />
                </div>
                <Reveal mask index={0} delay={0.08}>
                  <h3 className="t-h1 mt-2 text-ink">{e.name}</h3>
                </Reveal>
              </div>

              <KnotDivider />

              <div className="my-4 flex flex-col gap-2 pr-2">
                <Reveal index={1} delay={0.08}>
                  <span className="t-label inline-flex items-center gap-1.5 text-gold">
                    <CalendarDays className="size-3.5" strokeWidth={1.75} /> Tanggal
                  </span>
                </Reveal>
                <Reveal index={2} delay={0.08}>
                  <p className="font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink2">{e.dateLabel}</p>
                </Reveal>
              </div>

              <div className="my-4 flex flex-col gap-2 border-l border-[#C9A55A]/45 pl-4">
                <Reveal index={3} delay={0.08}>
                  <span className="t-label inline-flex items-center gap-1.5 text-gold">
                    <Clock className="size-3.5" strokeWidth={1.75} /> Waktu
                  </span>
                </Reveal>
                <Reveal index={4} delay={0.08}>
                  <p className="tabular font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink2">{e.time}</p>
                </Reveal>
              </div>

              <div className="col-span-2 flex items-start gap-3 border-t border-[#C9A55A]/45 py-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#C9A55A] bg-[#7A262B] text-[#FBEBD3]">
                  <MapPin className="size-4.5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <Reveal index={5} delay={0.08}>
                    <span className="t-label text-gold">Lokasi</span>
                  </Reveal>
                  <Reveal index={6} delay={0.08}>
                    <p className="t-body mt-0.5 font-semibold text-ink">{e.venue}</p>
                  </Reveal>
                  <Reveal index={7} delay={0.08}>
                    <p className="t-small text-ink2">
                      {e.address}
                      <br />
                      {e.city}
                    </p>
                  </Reveal>
                  {e.note && (
                    <Reveal index={8} delay={0.08}>
                      <p className="t-small mt-3 flex items-start gap-2 border-l-2 border-[#C9A55A]/80 pl-3 text-ink2">
                        <Info className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={2} />
                        <span>{e.note}</span>
                      </p>
                    </Reveal>
                  )}
                </div>
              </div>

              <Reveal index={9} delay={0.08} className="col-span-2">
                <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn w-full border border-[#C9A55A] bg-[#7A262B] py-4 text-[#FBEBD3] outline outline-1 -outline-offset-5 outline-[#C9A55A]/70 hover:bg-[#8A2E33]">
                  <MapPin className="size-4" />
                  View Map
                </a>
              </Reveal>
            </GateCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
