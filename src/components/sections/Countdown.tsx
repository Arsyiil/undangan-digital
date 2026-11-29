"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Ornament } from "@/components/motion/Ornament";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";
import { downloadIcs, googleCalendarUrl } from "@/lib/calendar";
import { pad2 } from "@/lib/format";
import { useNow } from "@/lib/useNow";

function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="card-paper relative grid h-20 w-[4.4rem] place-items-center overflow-hidden rounded-2xl">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: "-60%", opacity: 0, filter: "blur(4px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "60%", opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="tabular font-display text-[calc(2.3rem*var(--heading-scale))] leading-none font-medium text-ink"
          >
            {value}
          </motion.span>
        </AnimatePresence>
        <span className="absolute inset-x-3 top-1/2 h-px bg-gold/15" />
      </div>
      <span className="t-eyebrow mt-2 text-ink2">{label}</span>
    </div>
  );
}

export function Countdown() {
  const { config } = useWedding();
  const toast = useToast();
  const now = useNow();
  const [menu, setMenu] = useState(false);

  const target = new Date(config.eventDateIso).getTime();
  const diff = now === null ? 0 : Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const done = now !== null && diff === 0;

  const dash = now === null;
  const cells = [
    { v: dash ? "--" : pad2(days), l: "Days" },
    { v: dash ? "--" : pad2(hours), l: "Hours" },
    { v: dash ? "--" : pad2(minutes), l: "Minutes" },
    { v: dash ? "--" : pad2(seconds), l: "Seconds" },
  ];

  return (
    <section id="countdown" className="relative isolate overflow-hidden px-6 py-24 text-center">
      <div className="absolute inset-0 -z-10 opacity-[0.14]">
        <Image src={config.photos.cover} alt="" fill sizes="480px" className="object-cover grayscale" />
      </div>
      <Ornament name="peonyBuds" origin="50% 100%" sway={3} duration={4.8} className="mx-auto w-14" sizes="80px" />
      <Reveal>
        <p className="t-eyebrow mt-4 text-gold">Menuju Hari Bahagia</p>
        <h2 className="t-h1 mt-3 text-ink">Save the Date</h2>
      </Reveal>

      <div className="tabular mt-10 flex justify-center gap-2.5" aria-live="off" aria-label="Hitung mundur">
        {cells.map((c) => (
          <Digit key={c.l} value={c.v} label={c.l} />
        ))}
      </div>

      {done && <p className="t-serif-italic mt-6 text-xl text-gold">Hari bahagia telah tiba ✦</p>}

      <Reveal className="relative mt-10 inline-block">
        <button type="button" className="btn btn-primary" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
          <CalendarPlus className="size-4" />
          Add to Calendar
        </button>
        <AnimatePresence>
          {menu && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="card-paper absolute top-full left-1/2 z-20 mt-3 w-60 -translate-x-1/2 overflow-hidden rounded-2xl text-left"
            >
              <a
                href={googleCalendarUrl(config)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenu(false)}
                className="t-small block px-5 py-3.5 text-ink transition hover:bg-bg2"
              >
                Google Calendar
              </a>
              <button
                type="button"
                className="t-small block w-full border-t border-gold/15 px-5 py-3.5 text-left text-ink transition hover:bg-bg2"
                onClick={() => {
                  downloadIcs(config);
                  setMenu(false);
                  toast("File kalender (.ics) diunduh");
                }}
              >
                Apple / Outlook (.ics)
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </Reveal>
    </section>
  );
}
