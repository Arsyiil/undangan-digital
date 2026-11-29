"use client";

import { ExternalLink, Radio } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

export function LiveStream() {
  const { config } = useWedding();
  const s = config.liveStream;
  const akad = config.events[0];

  return (
    <section id="live" className="relative px-6 py-24 text-center">
      <Reveal>
        <span className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-red-500" />
          </span>
          <span className="t-eyebrow text-ink">Live</span>
        </span>
        <h2 className="t-h1 mt-4 text-ink">{s.title}</h2>
        <p className="t-body mx-auto mt-3 max-w-xs text-ink2">{s.description}</p>
      </Reveal>

      <div data-reveal className="card-paper mt-8 overflow-hidden rounded-3xl">
        {s.embedUrl ? (
          <div className="aspect-video w-full bg-black" data-lenis-prevent>
            <iframe
              src={s.embedUrl}
              title={s.title}
              className="size-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="dark-scope flex flex-col items-center gap-2 bg-bg3 px-6 py-10">
            <Radio className="size-9 text-gold" strokeWidth={1.4} />
            <p className="t-h3 on-dark">{s.platform}</p>
            {akad && (
              <p className="tabular t-small on-dark opacity-70">
                {akad.dateLabel} · {akad.time}
              </p>
            )}
          </div>
        )}
        <div className="p-5">
          <a href={s.streamUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
            <ExternalLink className="size-4" />
            Open Link
          </a>
        </div>
      </div>
    </section>
  );
}
