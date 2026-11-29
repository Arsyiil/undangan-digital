"use client";

import { CalendarDays, Clock, MapPin } from "lucide-react";
import { Ornament } from "@/components/motion/Ornament";
import { PopOrnament } from "@/components/motion/PopOrnament";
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
      <SectionHeading eyebrow="Waktu & Tempat" title="It's Wedding Day" subtitle="Dengan penuh sukacita, kami mengundang Anda pada:" />

      {/* Rumah Limas cat air: tumbuh dari tanah dengan pantulan lembut */}
      <PopOrnament name="rumahLimas" sway={0} className="mx-auto mt-8 w-[92%]" sizes="440px" />

      <div className="mt-8 space-y-8">
        {config.events.map((e, i) => (
          <article key={e.id} data-reveal className="card-paper relative grid grid-cols-2 gap-2.5 rounded-t-[10rem] rounded-b-[2rem] p-2.5">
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
              <p className="t-label text-gold">Acara {String(i + 1).padStart(2, "0")}</p>
              <h3 className="t-h1 mt-2 text-ink">{e.name}</h3>
            </div>

            <div className="bento-tile flex flex-col gap-2">
              <span className="t-label inline-flex items-center gap-1.5 text-gold">
                <CalendarDays className="size-3.5" strokeWidth={1.75} /> Tanggal
              </span>
              <p className="font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.dateLabel}</p>
            </div>

            <div className="bento-tile flex flex-col gap-2">
              <span className="t-label inline-flex items-center gap-1.5 text-gold">
                <Clock className="size-3.5" strokeWidth={1.75} /> Waktu
              </span>
              <p className="tabular font-display text-[calc(1.15rem*var(--heading-scale))] leading-tight font-semibold text-ink">{e.time}</p>
            </div>

            <div className="bento-tile col-span-2 flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg3 text-btn1-ink">
                <MapPin className="size-4.5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <span className="t-label text-gold">Lokasi</span>
                <p className="t-body mt-0.5 font-semibold text-ink">{e.venue}</p>
                <p className="t-small text-ink2">
                  {e.address}
                  <br />
                  {e.city}
                </p>
              </div>
            </div>

            <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary col-span-2 w-full rounded-[1.35rem] py-4">
              <MapPin className="size-4" />
              View Map
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
