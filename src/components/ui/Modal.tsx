"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "@/components/motion/SmoothScrollProvider";
import { useIsClient } from "@/lib/useIsClient";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  /** Kelas tambahan untuk panel konten. */
  className?: string;
  dark?: boolean;
}

export function Modal({ open, onClose, children, label, className = "", dark = true }: ModalProps) {
  const lenis = useLenis();
  const isClient = useIsClient();

  useEffect(() => {
    if (!open) return;
    const l = lenis.current;
    l?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      l?.start();
    };
  }, [open, onClose, lenis]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          data-lenis-prevent
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
        >
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className={`absolute inset-0 cursor-default backdrop-blur-sm ${dark ? "bg-black/85" : "bg-black/50"}`}
          />
          <motion.div
            className={`relative z-10 w-full ${className}`}
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
          >
            {children}
          </motion.div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute top-4 right-4 z-20 grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
