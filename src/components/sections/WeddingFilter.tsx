"use client";

import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import Image from "next/image";
import { InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";

export function WeddingFilter() {
  const { config } = useWedding();
  const f = config.weddingFilter;

  return (
    <section id="filter" className="relative overflow-hidden px-6 py-24 text-center">
      <Reveal index={0}>
        <p className="t-eyebrow text-gold">Instagram</p>
      </Reveal>
      <h2 className="t-h1 mt-3 text-ink">
        <Reveal mask index={1}>{f.title}</Reveal>
      </h2>

      {/* Mockup ponsel dengan bingkai filter */}
      <motion.div
        data-reveal
        className="relative mx-auto mt-10 w-52 rounded-[2.4rem] border-[6px] border-ink bg-ink p-1 shadow-[0_40px_70px_-35px_rgba(0,0,0,0.7)]"
        whileHover={{ rotate: -2, y: -6 }}
        transition={{ type: "spring", stiffness: 160, damping: 14 }}
      >
        <div className="relative aspect-[9/17] overflow-hidden rounded-[1.9rem]">
          <Image src={f.previewImage} alt="Pratinjau filter" fill sizes="210px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/50" />
          <div className="absolute inset-x-0 bottom-10 text-center text-white">
            <p className="font-script text-3xl">
              {config.brideNickname} &amp; {config.groomNickname}
            </p>
            <p className="t-eyebrow mt-1 text-white/80">{config.hashtag}</p>
          </div>
          <span className="absolute top-2 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
          <span className="absolute bottom-3 left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-full border-2 border-white">
            <span className="size-6 rounded-full bg-white/80" />
          </span>
        </div>
      </motion.div>

      <Reveal index={0}>
        <p className="t-body mx-auto mt-8 max-w-xs text-ink2">{f.description}</p>
      </Reveal>
      <Reveal index={1}>
        <a href={f.filterUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">
          <InstagramIcon className="size-4" />
          Use Filter
        </a>
      </Reveal>
      <Reveal index={2}>
        <p className="t-small mt-4 inline-flex items-center gap-1.5 text-ink2">
          <Camera className="size-3.5 text-gold" /> Tandai kami di story dengan {config.hashtag}
        </p>
      </Reveal>
    </section>
  );
}
