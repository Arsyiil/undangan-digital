"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { PopOrnament } from "@/components/motion/PopOrnament";
import { Reveal } from "@/components/ui/Reveal";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";
import { downloadIcs, googleCalendarUrl } from "@/lib/calendar";
import { pad2 } from "@/lib/format";
import { useNow } from "@/lib/useNow";

function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="card-paper relative grid h-20 w-[4.4rem] place-items-center overflow-hidden rounded-2xl">
        <span className="pointer-events-none absolute inset-1.5 rounded-xl border border-gold/20" aria-hidden />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: "-55%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "55%", opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="tabular font-display text-[calc(2.3rem*var(--heading-scale))] leading-none font-medium text-ink will-change-transform"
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
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 48%, rgba(197, 160, 89, 0.1) 0%, transparent 72%)",
        }}
      />
      <PopOrnament name="songketPediment" origin="50% 100%" sway={0.5} className="mx-auto w-60" sizes="260px" />
      <Reveal index={0}>
        <p className="t-eyebrow mt-4 text-gold">Menuju Hari Bahagia</p>
      </Reveal>
      <h2 className="t-h1 mt-3 text-ink">
        <Reveal mask index={1}>Save the Date</Reveal>
      </h2>

      <div className="tabular mt-10 flex justify-center gap-2.5" aria-live="off" aria-label="Hitung mundur">
        {cells.map((c, idx) => (
          <Reveal key={c.l} index={idx + 2} y={16}>
            <Digit value={c.v} label={c.l} />
          </Reveal>
        ))}
      </div>

      {done && (
        <Reveal index={6}>
          <p className="t-serif-italic mt-6 text-xl text-gold">Hari bahagia telah tiba ✦</p>
        </Reveal>
      )}

      <Reveal index={6} className="relative mt-10 inline-block">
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
