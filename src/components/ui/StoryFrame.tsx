"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { PhotoGate } from "./CarvedFrame";

/**
 * Foto momen Our Story di dalam gapura kecil, senada dengan gapura latarnya.
 * Foto masuk pelan (naik + sedikit memperkecil) saat pertama terlihat, diberi sentuhan film.
 */
export function StoryFrame({ photo, alt, className = "" }: { photo: string; alt: string; className?: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.figure
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <PhotoGate>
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
      </PhotoGate>
    </motion.figure>
  );
}
