"use client";

import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { useCallback, useState } from "react";
import { useWedding } from "@/context/WeddingContext";
import { LazyFilterCamera } from "./LazyFilterCamera";

/** Pintasan Wedding Filter di samping tombol musik. */
export function FilterShortcut() {
  const { config, phase } = useWedding();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (phase !== "done") return null;

  const label = `Buka ${config.weddingFilter.title}`;
  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.15 }}
        whileTap={{ scale: 0.92 }}
        aria-label={label}
        title={label}
        className="fixed right-[4.6rem] bottom-5 z-[60] grid size-10 place-items-center rounded-full border border-gold/40 bg-btn1 text-btn1-ink shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] sm:right-[5.1rem] sm:bottom-7"
      >
        <Camera className="size-[18px]" />
      </motion.button>
      {open && <LazyFilterCamera onClose={close} />}
    </>
  );
}
