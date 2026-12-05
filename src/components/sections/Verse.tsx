"use client";

import { motion, type Variants } from "framer-motion";
import { FlipReveal } from "@/components/motion/FlipReveal";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { useWedding } from "@/context/WeddingContext";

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

export function Verse() {
  const { config } = useWedding();

  return (
    <section className="relative overflow-hidden px-5 py-24 text-center">
      {/* Kartu ayat: mula-mula sisi belakang (lengkung emas berlambang bunga tanjung), lalu
          berbalik ke kanan memperlihatkan lengkung ukir Rumah Limas, lalu ayat suci muncul (pop up). */}
      <FlipReveal
        className="mx-auto w-full max-w-[25rem]"
        back={
          <OrnateFrame frame="limasArch" fill="bg-bg2/75" className="w-full">
            <div className="flex size-full flex-col items-center justify-center gap-[4cqw] pt-[18%]">
              <span className="hairline w-[30cqw]" />
              <BungaTanjungIcon className="size-[16cqw] opacity-90" />
              <span className="hairline w-[30cqw]" />
            </div>
          </OrnateFrame>
        }
      >
        {(landed) => (
          <OrnateFrame frame="limasArch" fill="bg-bg2/75" className="w-full">
            <motion.div
              className="flex size-full flex-col items-center justify-center px-[8%] pt-[24%] pb-[7%]"
              initial={false}
              animate={landed ? "show" : "hide"}
              variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } }, hide: {} }}
            >
              <motion.div variants={POP} className="flex items-center justify-center gap-2" aria-hidden>
                <span className="hairline w-8" />
                <BungaTanjungIcon className="size-3.5" />
                <span className="hairline w-8" />
              </motion.div>
              <motion.blockquote variants={POP} className="t-serif-italic mt-2 text-[6.1cqw] leading-[1.42] text-ink">
                “{config.verseText}”
              </motion.blockquote>
              <motion.div variants={POP} className="hairline mx-auto mt-3 w-16" />
              <motion.p variants={POP} className="t-eyebrow mt-2 text-[3.6cqw] text-gold">
                {config.verseSource}
              </motion.p>
            </motion.div>
          </OrnateFrame>
        )}
      </FlipReveal>
    </section>
  );
}
