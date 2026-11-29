"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

interface ArchPhotoProps {
  photo: string;
  alt: string;
  /** Video mp4/webm opsional; tanpa suara, diputar berulang. */
  video?: string;
  className?: string;
  /** Arah gerak perlahan foto (dipertahankan untuk kompatibilitas API). */
  drift?: "left" | "right";
  /** Muat segera (untuk foto di layar pertama). */
  eager?: boolean;
}

/** Foto/video dalam bingkai lengkung Rumah Limas bergaris ganda, tenang saat di-scroll. */
export function ArchPhoto({ photo, alt, video, className = "", eager = false }: ArchPhotoProps) {
  const reduce = useReducedMotion();
  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : {};

  return (
    <div
      className={`arch-limas frame-double relative aspect-[3/4] overflow-hidden border border-gold/35 bg-bg2 shadow-[0_24px_50px_-30px_rgba(61,43,31,0.45)] ${className}`}
    >
      {video ? (
        <video src={video} poster={photo} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      ) : (
        <motion.div
          className="absolute inset-0 will-change-transform"
          initial={reduce ? false : { scale: 1.04 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image src={photo} alt={alt} fill sizes="320px" className="object-cover" {...load} />
        </motion.div>
      )}
    </div>
  );
}
