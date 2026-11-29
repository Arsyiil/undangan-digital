"use client";

import { Clock, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Ornament } from "@/components/motion/Ornament";
import { useWedding } from "@/context/WeddingContext";

export function Events() {
  const { config } = useWedding();

  return (
    <section id="events" className="textured relative bg-bg2 px-6 py-24">
      <SectionHeading eyebrow="Waktu & Tempat" title="It's Wedding Day" subtitle="Dengan penuh sukacita, kami mengundang Anda pada:" />

      <div className="mt-12 space-y-8">
        {config.events.map((e, i) => (
          <article
            key={e.id}
            data-reveal
            className="card-paper relative overflow-hidden rounded-t-[10rem] rounded-b-3xl px-7 pt-16 pb-9 text-center"
          >
            <span className="absolute inset-2.5 rounded-t-[9.4rem] rounded-b-[1.2rem] border border-gold/30" aria-hidden />
            <Ornament
              name={i % 2 ? "flowersPink" : "sprigPink"}
              mirror={i % 2 === 1}
              origin={i % 2 ? "70% 100%" : "30% 100%"}
              sway={3}
              duration={5}
              className={`absolute top-10 w-14 ${i % 2 ? "right-8" : "left-8"}`}
              sizes="80px"
            />
            <p className="t-eyebrow text-gold">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="t-h1 mt-2 text-ink">{e.name}</h3>
            <div className="hairline mx-auto my-5 w-28" />
            <p className="t-h3 text-ink">{e.dateLabel}</p>
            <p className="tabular t-body mt-2 inline-flex items-center gap-2 text-ink2">
              <Clock className="size-4 text-gold" /> {e.time}
            </p>
            <div className="mt-6">
              <p className="t-body font-semibold text-ink">{e.venue}</p>
              <p className="t-small mt-1 text-ink2">
                {e.address}
                <br />
                {e.city}
              </p>
            </div>
            <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary relative mt-7">
              <MapPin className="size-4" />
              View Map
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
