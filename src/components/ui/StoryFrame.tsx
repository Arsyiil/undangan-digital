"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { CapsuleFrame } from "./CapsuleFrame";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Foto momen Our Story: masuk pelan (naik + sedikit memperkecil) di dalam bingkai kapsul emas. */
export function StoryFrame({ photo, position, alt, className = "" }: { photo: string; position?: string; alt: string; className?: string }) {
  const reduce = useReducedMotion();
  const viewport = { once: true, amount: 0.12 };

  return (
    <motion.figure
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={viewport}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <CapsuleFrame draw={!reduce}>
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={viewport}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <Image src={photo} alt={alt} fill sizes="(max-width: 500px) 75vw, 320px" className="object-cover" style={{ objectPosition: position }} />
        </motion.div>
      </CapsuleFrame>
    </motion.figure>
  );
}
