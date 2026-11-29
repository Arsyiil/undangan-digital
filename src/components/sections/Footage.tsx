"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useMusic } from "@/components/audio/MusicProvider";
import { Ornament } from "@/components/motion/Ornament";
import Image from "next/image";
import { GildedFrame } from "@/components/ui/GildedFrame";
import { Modal } from "@/components/ui/Modal";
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
    <section id="footage" className="relative overflow-hidden px-6 py-28">
      <Ornament
        name="lakuerCorner"
        origin="0% 0%"
        sway={0.5}
        duration={7.2}
        className="absolute top-6 left-4 w-16 opacity-60"
        sizes="80px"
      />
      <Ornament
        name="lakuerCorner"
        mirror
        origin="100% 0%"
        sway={0.5}
        duration={7.2}
        className="absolute top-6 right-4 w-16 opacity-60"
        sizes="80px"
      />
      <SectionHeading eyebrow="The Pre-Wedding" title={f.title} subtitle={f.subtitle} />

      {/* Satu video dalam bingkai emas besar berpaku permata; poster membesar pelan saat disentuh */}
      <motion.button
        type="button"
        data-reveal
        onClick={openVideo}
        whileHover="hover"
        whileTap={{ scale: 0.985 }}
        className="group relative mx-auto mt-12 block w-full max-w-[25rem]"
        aria-label="Putar video"
      >
        <GildedFrame shape="rect" className="aspect-[4/5] w-full">
          <motion.div className="absolute inset-0" variants={{ hover: { scale: 1.06 } }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={f.poster} alt={f.title} fill sizes="(max-width: 500px) 90vw, 400px" className="object-cover" />
          </motion.div>
          <span className="absolute inset-0 bg-black/25 transition group-hover:bg-black/15" />
          <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/65 to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="relative grid size-16 place-items-center rounded-full bg-white/90 text-black shadow-2xl">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2s]" />
              <Play className="relative size-6 translate-x-0.5 fill-current" />
            </span>
          </span>
          <span className="t-eyebrow absolute inset-x-0 bottom-7 text-center text-[0.7rem] text-white/90">Putar Video</span>
        </GildedFrame>
      </motion.button>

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
