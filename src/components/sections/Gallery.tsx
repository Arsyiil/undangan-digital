"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

// Pola grid editorial untuk 9 foto (kolom 6).
const SPANS = [
  "col-span-4 row-span-2",
  "col-span-2",
  "col-span-2",
  "col-span-3 row-span-2",
  "col-span-3",
  "col-span-3",
  "col-span-2",
  "col-span-2",
  "col-span-2",
];

export function Gallery() {
  const { config } = useWedding();
  const photos = config.gallery;
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(0);

  const close = useCallback(() => setIndex(null), []);
  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length));
    },
    [photos.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };

  const current = index === null ? null : photos[index];

  return (
    <section id="gallery" className="relative px-4 py-24">
      <SectionHeading eyebrow="Galeri" title="Portraits of Us" subtitle="Potongan cerita yang ingin kami bagikan." />

      <div className="mt-10 grid auto-rows-[7.5rem] grid-cols-6 gap-2">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            data-reveal
            onClick={() => {
              setDir(0);
              setIndex(i);
            }}
            className={`group relative overflow-hidden rounded-2xl bg-bg2 ${SPANS[i % SPANS.length]}`}
            aria-label={`Lihat foto: ${p.caption}`}
          >
            <Image
              src={p.url}
              alt={p.caption}
              fill
              sizes="(max-width: 480px) 66vw, 320px"
              className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="absolute right-2 bottom-2 left-2 flex translate-y-2 items-center justify-between text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="t-small truncate text-left">{p.caption}</span>
              <Expand className="size-3.5 shrink-0" />
            </span>
          </button>
        ))}
      </div>

      <Modal open={index !== null} onClose={close} label="Galeri foto" className="max-w-3xl">
        {current && (
          <div className="flex flex-col items-center">
            <div className="relative h-[72svh] w-full overflow-hidden">
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={current.id}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 80, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: dir * -80, scale: 0.98 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.3}
                  onDragEnd={onDragEnd}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                >
                  <Image src={current.url} alt={current.caption} fill sizes="90vw" className="pointer-events-none object-contain" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-4 flex w-full items-center justify-between gap-4 text-white">
              <button type="button" onClick={() => go(-1)} aria-label="Foto sebelumnya" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
                <ChevronLeft className="size-5" />
              </button>
              <div className="text-center">
                <p className="t-serif-italic text-lg">{current.caption}</p>
                <p className="tabular t-eyebrow mt-1 text-white/60">
                  {String((index ?? 0) + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                </p>
              </div>
              <button type="button" onClick={() => go(1)} aria-label="Foto berikutnya" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
