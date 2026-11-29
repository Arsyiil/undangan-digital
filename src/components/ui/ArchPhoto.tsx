"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

interface ArchPhotoProps {
  photo: string;
  alt: string;
  /** Video mp4/webm opsional; tanpa suara, diputar berulang. */
  video?: string;
  className?: string;
  /** Arah gerak perlahan foto. */
  drift?: "left" | "right";
  /** Muat segera (untuk foto di layar pertama). */
  eager?: boolean;
}

/** Foto/video dalam bingkai lengkung bergaris ganda, dengan gerak perlahan. */
export function ArchPhoto({ photo, alt, video, className = "", drift = "left", eager = false }: ArchPhotoProps) {
  const reduce = useReducedMotion();
  const dx = drift === "left" ? -3 : 3;
  const load = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : {};

  return (
    <div
      className={`arch frame-double relative aspect-[3/4] overflow-hidden bg-bg2 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.55)] ${className}`}
    >
      {video ? (
        <video src={video} poster={photo} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      ) : (
        <motion.div
          className="absolute -inset-[6%]"
          animate={reduce ? undefined : { scale: [1.02, 1.1, 1.02], x: ["0%", `${dx}%`, "0%"] }}
          transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
        >
          <Image src={photo} alt={alt} fill sizes="320px" className="object-cover" {...load} />
        </motion.div>
      )}
    </div>
  );
}
