"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useMusic } from "@/components/audio/MusicProvider";
import { Modal } from "@/components/ui/Modal";
import { Ornament } from "@/components/motion/Ornament";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

/** Ubah tautan YouTube biasa menjadi URL embed; null jika bukan YouTube. */
function youtubeEmbed(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1` : null;
}

export function Footage() {
  const { config } = useWedding();
  const { playing, toggle } = useMusic();
  const [open, setOpen] = useState(false);
  const resumeMusic = useRef(false);
  const f = config.footage;
  const yt = youtubeEmbed(f.videoUrl);

  const openVideo = () => {
    // Jeda musik latar agar suara video terdengar jelas.
    resumeMusic.current = playing;
    if (playing) toggle();
    setOpen(true);
  };

  const close = useCallback(() => {
    setOpen(false);
    if (resumeMusic.current) {
      resumeMusic.current = false;
      toggle();
    }
  }, [toggle]);

  return (
    <section id="footage" className="dark-scope textured-dark relative isolate overflow-hidden bg-bg3 px-6 py-24">
      <Ornament name="goldCornerLeft" origin="0% 0%" sway={1} duration={6.4} className="absolute top-3 left-3 w-[26%] max-w-[7.5rem]" />
      <Ornament name="goldCornerRight" origin="100% 0%" sway={1} duration={7} delay={0.1} className="absolute top-3 right-3 w-[26%] max-w-[7.5rem]" />
      <SectionHeading eyebrow="The Pre-Wedding" title={f.title} subtitle={f.subtitle} dark />

      <motion.button
        type="button"
        data-reveal
        onClick={openVideo}
        whileHover="hover"
        className="group relative mt-10 block aspect-video w-full overflow-hidden rounded-3xl"
        aria-label="Putar video"
      >
        <motion.div className="absolute inset-0" variants={{ hover: { scale: 1.06 } }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
          <Image src={f.poster} alt={f.title} fill sizes="480px" className="object-cover" />
        </motion.div>
        <span className="absolute inset-0 bg-black/35 transition group-hover:bg-black/25" />
        <span className="absolute inset-3 rounded-[1.1rem] border border-white/30" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="relative grid size-16 place-items-center rounded-full bg-white/90 text-black shadow-2xl">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2s]" />
            <Play className="relative size-6 translate-x-0.5 fill-current" />
          </span>
        </span>
      </motion.button>

      <div className="no-scrollbar -mx-6 mt-4 flex snap-x gap-3 overflow-x-auto px-6 pb-2" data-lenis-prevent-horizontal>
        {f.clips.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={openVideo}
            data-reveal
            className="group relative aspect-[4/5] w-[42%] shrink-0 snap-start overflow-hidden rounded-2xl"
          >
            <Image src={c.url} alt={c.caption} fill sizes="200px" className="object-cover transition duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <span className="t-small absolute bottom-3 left-3 text-white">{c.caption}</span>
          </button>
        ))}
      </div>

      <Modal open={open} onClose={close} label="Video footage" className="max-w-3xl">
        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl">
          {yt ? (
            <iframe
              src={yt}
              title={f.title}
              className="size-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <video src={f.videoUrl} poster={f.poster} controls autoPlay playsInline className="size-full object-contain" />
          )}
        </div>
      </Modal>
    </section>
  );
}
