"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Disc3, Pause, Play } from "lucide-react";
import { useMusic } from "./MusicProvider";

export function MusicToggle() {
  const { started, playing, toggle, mode } = useMusic();

  return (
    <AnimatePresence>
      {started && (
        <motion.button
          key="music-toggle"
          type="button"
          data-keep-scroll
          onClick={toggle}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.8 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          title={mode === "synth" ? "Musik ambient (fallback)" : "Musik latar"}
          className="group fixed right-4 bottom-4 z-[60] grid size-12 place-items-center rounded-full border border-gold/40 bg-btn1 text-btn1-ink shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] sm:right-6 sm:bottom-6"
        >
          <motion.span
            className="absolute inset-1 grid place-items-center rounded-full"
            animate={{ rotate: playing ? 360 : 0 }}
            transition={
              playing ? { repeat: Infinity, ease: "linear", duration: 6 } : { duration: 0.6 }
            }
          >
            <Disc3 className="size-9 opacity-25" strokeWidth={1.2} />
          </motion.span>
          <span className="relative">
            {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
          </span>
          {playing && (
            <span className="pointer-events-none absolute -inset-1 animate-ping rounded-full border border-gold/30 [animation-duration:2.4s]" />
          )}
        </motion.button>
      )}
    </AnimatePresence>
  );
}
