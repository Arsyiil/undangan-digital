"use client";

import { CalendarDays, Clock, Info, MapPin } from "lucide-react";
import { AmperaBridgeMotion } from "@/components/motion/AmperaBridgeMotion";
import { Ornament } from "@/components/motion/Ornament";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

/**
 * Detail acara sebagai ubin "bento" di dalam kartu kaca-lakuer:
 * judul berlengkung Limas (lebar penuh) → tanggal | jam → lokasi (lebar penuh) → tombol peta.
 */
export function Events() {
  const { config } = useWedding();

  return (
    <section id="events" className="relative px-6 py-24">
      <SectionHeading eyebrow="Waktu & Tempat" title="The Wedding Day" subtitle="Dengan penuh sukacita, kami mengundang Anda pada:" />

      {/* Jembatan Ampera cat air hidup: mengambang tenang, pijar lentera, & riak Sungai Musi */}
      <AmperaBridgeMotion className="mx-auto mt-8 w-[96%]" sizes="460px" />

      <div className="mt-8 space-y-8">
        {config.events.map((e, i) => (
          <Reveal key={e.id} as="article" y={18} className="card-paper relative grid grid-cols-2 gap-2.5 rounded-t-[10rem] rounded-b-[2rem] p-2.5">
            {/* Ubin judul: lengkung atap Limas + garis dalam kotak lakuer */}
            <div className="bento-tile relative col-span-2 overflow-hidden rounded-t-[9.4rem] px-6 pt-12 pb-7 text-center">
              <span className="pointer-events-none absolute inset-2 rounded-t-[9rem] rounded-b-[1rem] border border-gold/25" aria-hidden />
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

            <div className="bento-tile flex flex-col gap-2">
              <Reveal index={1} delay={0.08}>
                <span className="t-label inline-flex items-center gap-1.5 text-gold">
                  <CalendarDays className="size-3.5" strokeWidth={1.75} /> Tanggal
                </span>
              </Reveal>
              <Reveal index={2} delay={0.08}>
                <p className="font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.dateLabel}</p>
              </Reveal>
            </div>

            <div className="bento-tile flex flex-col gap-2">
              <Reveal index={3} delay={0.08}>
                <span className="t-label inline-flex items-center gap-1.5 text-gold">
                  <Clock className="size-3.5" strokeWidth={1.75} /> Waktu
                </span>
              </Reveal>
              <Reveal index={4} delay={0.08}>
                <p className="tabular font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.time}</p>
              </Reveal>
            </div>

            <div className="bento-tile col-span-2 flex items-start gap-3">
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
                    <p className="t-small mt-3 flex items-start gap-2 rounded-xl border border-gold/30 bg-bg2/60 px-3 py-2.5 font-medium text-ink">
                      <Info className="mt-0.5 size-3.5 shrink-0 text-gold" strokeWidth={2} />
                      <span>{e.note}</span>
                    </p>
                  </Reveal>
                )}
              </div>
            </div>

            <Reveal index={9} delay={0.08} className="col-span-2">
              <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full rounded-[1.35rem] py-4">
                <MapPin className="size-4" />
                View Map
              </a>
            </Reveal>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
