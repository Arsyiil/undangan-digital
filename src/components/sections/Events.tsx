"use client";

import { CalendarDays, Clock, Info, MapPin } from "lucide-react";
import { AmperaBridgeMotion } from "@/components/motion/AmperaBridgeMotion";
import { Ornament } from "@/components/motion/Ornament";
import { CarvedFrame } from "@/components/ui/CarvedFrame";
import { GateCard } from "@/components/ui/GateCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

/** Garis pemisah tipis, sewarna garis dalam kartu. */
const LINE = "border-[#9A4A43]/30";

/** Detail acara dalam kartu berpuncak gapura: judul → tanggal | jam → lokasi → tombol peta. */
export function Events() {
  const { config } = useWedding();

  return (
    <section id="events" className="relative px-6 py-24">
      <SectionHeading eyebrow="Waktu & Tempat" title="The Wedding Day" subtitle="Dengan penuh sukacita, kami mengundang Anda pada:" />

      {/* Jembatan Ampera cat air hidup, di atas kertas berbingkai ukiran gapura */}
      <CarvedFrame className="mt-8 aspect-[1.6] w-full">
        <div className="grid size-full place-items-center bg-[#FBF5EA]">
          <AmperaBridgeMotion className="w-[88%]" sizes="400px" />
        </div>
      </CarvedFrame>

      <div className="mt-8 space-y-8">
        {config.events.map((e, i) => (
          <Reveal key={e.id} as="article" y={18} className="paper-scope">
            <GateCard className="grid grid-cols-2 px-6 pt-14 pb-7">
              <div className="col-span-2 pb-6 text-center">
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

              <div className={`flex flex-col gap-2 border-y py-4 pr-2 ${LINE}`}>
                <Reveal index={1} delay={0.08}>
                  <span className="t-label inline-flex items-center gap-1.5 text-gold">
                    <CalendarDays className="size-3.5" strokeWidth={1.75} /> Tanggal
                  </span>
                </Reveal>
                <Reveal index={2} delay={0.08}>
                  <p className="font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.dateLabel}</p>
                </Reveal>
              </div>

              <div className={`flex flex-col gap-2 border-y border-l py-4 pl-4 ${LINE}`}>
                <Reveal index={3} delay={0.08}>
                  <span className="t-label inline-flex items-center gap-1.5 text-gold">
                    <Clock className="size-3.5" strokeWidth={1.75} /> Waktu
                  </span>
                </Reveal>
                <Reveal index={4} delay={0.08}>
                  <p className="tabular font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.time}</p>
                </Reveal>
              </div>

              <div className="col-span-2 flex items-start gap-3 py-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg3 text-btn1-ink">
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
                      <p className="t-small mt-3 flex items-start gap-2 border-l-2 border-[#9A4A43]/45 pl-3 font-medium text-ink">
                        <Info className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={2} />
                        <span>{e.note}</span>
                      </p>
                    </Reveal>
                  )}
                </div>
              </div>

              <Reveal index={9} delay={0.08} className="col-span-2">
                <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full py-4">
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
