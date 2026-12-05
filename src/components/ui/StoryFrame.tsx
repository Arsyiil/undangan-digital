"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ORN } from "@/config/ornaments";
import { GOLD } from "./GildedFrame";

/**
 * Bingkai foto momen Our Story: jendela lengkung Rumah Limas dengan bezel emas tipis,
 * passe-partout gading, garis rambut emas di dalam foto, dan mahkota pucuk rebung di puncak.
 * Foto masuk pelan (naik + sedikit memperkecil) saat pertama terlihat, diberi sentuhan film.
 */
export function StoryFrame({ photo, alt, className = "" }: { photo: string; alt: string; className?: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.figure
      className={`relative pt-4 ${className}`}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Mahkota pucuk rebung di puncak lengkung */}
      <Image
        src={ORN.pucukCrest.src}
        alt=""
        aria-hidden
        width={ORN.pucukCrest.w}
        height={ORN.pucukCrest.h}
        className="absolute top-0 left-1/2 z-10 w-[56%] -translate-x-1/2 drop-shadow-[0_2px_3px_rgba(61,43,31,0.25)]"
      />
      <div
        className="relative rounded-t-[999px] rounded-b-[14px] p-[4px] shadow-[0_22px_40px_-22px_rgba(61,43,31,0.55)]"
        style={{ background: GOLD }}
      >
        <span aria-hidden className="frame-glint pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[14px]" />
        {/* Passe-partout gading */}
        <div className="relative rounded-t-[999px] rounded-b-[10px] bg-[#fbf6ee] p-[7px]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[6px] ring-1 ring-[#b98b3c]/60">
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.08 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image src={photo} alt={alt} fill sizes="(max-width: 500px) 75vw, 320px" className="object-cover" />
            </motion.div>
            <span className="photo-film" aria-hidden />
            {/* Garis rambut emas di dalam foto */}
            <span aria-hidden className="pointer-events-none absolute inset-[6px] z-[2] rounded-t-[999px] rounded-b-[3px] border border-[rgba(255,241,205,0.6)]" />
          </div>
        </div>
      </div>
    </motion.figure>
  );
}
