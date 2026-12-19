"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { FlipReveal } from "@/components/motion/FlipReveal";
import { MonogramCrest } from "@/components/ui/Songket";
import { useWedding } from "@/context/WeddingContext";
import { ribbonDate } from "@/lib/format";

/** Teks ayat muncul membesar & memantul (pop up) setelah kartu selesai berputar. */
const POP: Variants = {
  hide: { opacity: 0, scale: 0.6, y: 10, transition: { duration: 0 } },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { opacity: { duration: 0.35, ease: "easeOut" }, scale: { type: "spring", stiffness: 260, damping: 14 }, y: { type: "spring", stiffness: 200, damping: 18 } },
  },
};

/** Kartu polos: bingkai bunga halamannya sudah membingkai ayat. */
function VerseCard({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[21rem] w-full flex-col items-center justify-center px-3">{children}</div>;
}

export function Verse() {
  const { config } = useWedding();

  return (
    <section className="relative overflow-hidden px-4 py-20 text-center">
      {/* Kartu ayat: mula-mula sisi belakang berlambang monogram, lalu berbalik menuju
          ayat suci yang muncul (pop up). */}
      <FlipReveal
        className="mx-auto w-full max-w-[25rem]"
        back={
          <VerseCard>
            <MonogramCrest a={config.brideNickname.charAt(0)} b={config.groomNickname.charAt(0)} ribbon={ribbonDate(config.eventDateIso)} className="w-56" />
          </VerseCard>
        }
      >
        {(landed) => (
          <VerseCard>
            <motion.div
              className="relative"
              initial={false}
              animate={landed ? "show" : "hide"}
              variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } }, hide: {} }}
            >
              <motion.blockquote variants={POP} className="t-serif-italic text-[17px] leading-[1.5] text-ink">
                “{config.verseText}”
              </motion.blockquote>
              <motion.div variants={POP} className="hairline mx-auto mt-4 w-16" />
              <motion.p variants={POP} className="t-eyebrow mt-3 text-gold">
                {config.verseSource}
              </motion.p>
            </motion.div>
          </VerseCard>
        )}
      </FlipReveal>
    </section>
  );
}
