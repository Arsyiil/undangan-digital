"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Carousel3D } from "@/components/motion/Carousel3D";
import { Modal } from "@/components/ui/Modal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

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

  // Pramuat semua thumbnail (±1 MB) saat galeri mendekati layar, agar slide yang berputar
  // ke depan tidak tampil kosong sesaat menunggu unduhan.
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        photos.forEach((p) => {
          const img = new window.Image();
          img.decoding = "async";
          img.src = p.thumb ?? p.url;
        });
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [photos]);

  return (
    <section ref={sectionRef} id="gallery" className="relative px-4 py-24">
      <SectionHeading eyebrow="Galeri" title="Portraits of Us" subtitle="Foto pre-wedding kami, potongan cerita yang ingin kami bagikan." />

      {/* Potret dalam bingkai kapsul emas, berdiri melingkar & berputar pelan; tepinya memudar ke balik tiang latar */}
      <div className="-mx-4 mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_9%,#000_91%,transparent)]">
        <Carousel3D
          slides={photos.map((p) => ({ id: p.id, src: p.thumb ?? p.url, caption: p.caption }))}
          paused={index !== null}
          onOpen={(i) => {
            setDir(0);
            setIndex(i);
          }}
        />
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
