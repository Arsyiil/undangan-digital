"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircleHeart, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";
import type { Wish } from "@/config/wedding.config";
import { initials, timeAgo } from "@/lib/format";
import { useNow } from "@/lib/useNow";

const PAGE = 4;
const BADGE: Record<Wish["attendance"], string> = {
  hadir: "Hadir",
  tidak: "Tidak Hadir",
  ragu: "Masih Ragu",
};

export function Wishes() {
  const { config, guestName } = useWedding();
  const toast = useToast();
  const now = useNow();
  const [wishes, setWishes] = useState<Wish[]>(config.initialWishes);
  const [visible, setVisible] = useState(PAGE);
  const [name, setName] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [attendance, setAttendance] = useState<Wish["attendance"]>("hadir");

  const nameValue = name ?? (guestName === config.defaultGuestName ? "" : guestName);
  const stats = {
    total: wishes.length,
    hadir: wishes.filter((w) => w.attendance === "hadir").length,
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameValue.trim() || message.trim().length < 3) {
      toast("Mohon isi nama dan ucapan Anda", "info");
      return;
    }
    const wish: Wish = {
      id: `w-${Date.now()}`,
      name: nameValue.trim().slice(0, 80),
      message: message.trim().slice(0, 500),
      attendance,
      createdAt: new Date().toISOString(),
    };
    setWishes((list) => [wish, ...list]);
    setVisible((v) => v + 1);
    setMessage("");
    toast("Ucapan Anda telah ditambahkan");
  };

  return (
    <section id="wishes" className="textured relative bg-bg2 px-6 py-24">
      <SectionHeading eyebrow="Ucapan & Doa" title="Wedding Wish" subtitle="Kirimkan doa dan ucapan terbaik untuk kami." />

      <div className="tabular mt-8 grid grid-cols-2 gap-3 text-center" data-reveal>
        <div className="card-paper rounded-2xl py-4">
          <p className="font-display text-3xl text-ink">{stats.total}</p>
          <p className="t-eyebrow text-ink2">Ucapan</p>
        </div>
        <div className="card-paper rounded-2xl py-4">
          <p className="font-display text-3xl text-ink">{stats.hadir}</p>
          <p className="t-eyebrow text-ink2">Akan Hadir</p>
        </div>
      </div>

      <form onSubmit={submit} data-reveal className="card-paper mt-4 space-y-3 rounded-3xl p-5">
        <input
          className="field"
          placeholder="Nama"
          value={nameValue}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          aria-label="Nama"
        />
        <textarea
          className="field min-h-28 resize-none"
          placeholder="Tulis ucapan & doa..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          aria-label="Ucapan"
        />
        <div className="flex gap-2">
          <select
            className="field flex-1"
            value={attendance}
            onChange={(e) => setAttendance(e.target.value as Wish["attendance"])}
            aria-label="Konfirmasi kehadiran"
          >
            <option value="hadir">Hadir</option>
            <option value="tidak">Tidak Hadir</option>
            <option value="ragu">Masih Ragu</option>
          </select>
          <button type="submit" className="btn btn-primary shrink-0">
            <Send className="size-4" />
            Send
          </button>
        </div>
      </form>

      <ul className="mt-6 space-y-3">
        <AnimatePresence initial={false}>
          {wishes.slice(0, visible).map((w) => (
            <motion.li
              key={w.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="card-paper flex gap-3 rounded-2xl p-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-btn1 font-display text-btn1-ink">
                {initials(w.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="t-body font-semibold text-ink">{w.name}</p>
                  <span className="t-small rounded-full bg-bg2 px-2 py-0.5 text-[0.65rem] text-ink2">{BADGE[w.attendance]}</span>
                </div>
                <p className="t-small mt-1 text-ink2 [overflow-wrap:anywhere]">{w.message}</p>
                <p className="t-small mt-2 text-[0.68rem] text-gold" suppressHydrationWarning>
                  {now === null ? "" : timeAgo(w.createdAt, now)}
                </p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {visible < wishes.length ? (
        <div className="mt-6 text-center">
          <button type="button" className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
            <MessageCircleHeart className="size-4" />
            Show More Comments ({wishes.length - visible})
          </button>
        </div>
      ) : (
        <p className="t-small mt-6 text-center text-ink2 italic">Semua ucapan telah ditampilkan</p>
      )}
    </section>
  );
}
