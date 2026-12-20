"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircleHeart, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";
import type { Wish } from "@/config/wedding.config";
import { initials, timeAgo } from "@/lib/format";
import { useNow } from "@/lib/useNow";
import { fetchWishes, sendWish } from "@/lib/sheets";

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
  const sheetsUrl = config.sheetsUrl;
  // Tersambung ke Google Sheets: daftar diambil dari sheet. Belum: pakai ucapan contoh.
  const [wishes, setWishes] = useState<Wish[]>(sheetsUrl ? [] : config.initialWishes);
  const [loading, setLoading] = useState(Boolean(sheetsUrl));
  const [sending, setSending] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const [name, setName] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [attendance, setAttendance] = useState<Wish["attendance"]>("hadir");

  useEffect(() => {
    if (!sheetsUrl) return;
    let alive = true;
    fetchWishes(sheetsUrl)
      .then((list) => alive && setWishes(list))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [sheetsUrl]);

  const nameValue = name ?? (guestName === config.defaultGuestName ? "" : guestName);
  const stats = {
    total: wishes.length,
    hadir: wishes.filter((w) => w.attendance === "hadir").length,
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!nameValue.trim() || message.trim().length < 3) {
      toast("Mohon isi nama dan ucapan Anda", "info");
      return;
    }
    let wish: Wish = {
      id: `w-${Date.now()}`,
      name: nameValue.trim().slice(0, 80),
      message: message.trim().slice(0, 500),
      attendance,
      createdAt: new Date().toISOString(),
    };
    if (sheetsUrl) {
      setSending(true);
      try {
        wish = (await sendWish(sheetsUrl, { name: wish.name, message: wish.message, attendance, guest: guestName })) ?? wish;
      } catch {
        toast("Gagal mengirim ucapan. Periksa koneksi lalu coba lagi.", "info");
        return;
      } finally {
        setSending(false);
      }
    }
    setWishes((list) => [wish, ...list.filter((w) => w.id !== wish.id)]);
    setVisible((v) => v + 1);
    setMessage("");
    toast("Ucapan Anda telah ditambahkan");
  };

  return (
    <section id="wishes" className="relative px-6 pt-24 pb-32">
      <SectionHeading eyebrow="Ucapan & Doa" title="Wedding Wishes" subtitle="Kirimkan doa dan ucapan terbaik untuk kami." />

      <div className="tabular mt-6 grid grid-cols-2 divide-x divide-[#B98B3C]/50 text-center">
        <Reveal index={0} y={14} className="py-1">
          <p className="font-display text-3xl text-ink">{stats.total}</p>
          <p className="t-eyebrow text-ink2">Ucapan</p>
        </Reveal>
        <Reveal index={1} y={14} className="py-1">
          <p className="font-display text-3xl text-ink">{stats.hadir}</p>
          <p className="t-eyebrow text-ink2">Akan Hadir</p>
        </Reveal>
      </div>

      <Reveal y={16}>
        <form onSubmit={submit} className="card-paper mx-1.5 mt-8 space-y-4 px-7 pt-8 pb-9">
          <Reveal index={0} y={10}>
            <input
              className="field"
              placeholder="Nama"
              value={nameValue}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              aria-label="Nama"
            />
          </Reveal>
          <Reveal index={1} y={10}>
            <textarea
              className="field min-h-28 resize-none"
              placeholder="Tulis ucapan & doa..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              aria-label="Ucapan"
            />
          </Reveal>
          <Reveal index={2} y={10} className="flex items-end gap-4 max-[374px]:flex-col max-[374px]:items-stretch">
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
            <button type="submit" className="btn btn-primary shrink-0" disabled={sending}>
              {sending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send className="size-4" />
              )}
              {sending ? "Sending..." : "Send"}
            </button>
          </Reveal>
        </form>
      </Reveal>

      <ul className="mt-6 space-y-3">
        <AnimatePresence initial={false}>
          {wishes.slice(0, visible).map((w, idx) => (
            <motion.li
              key={w.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: Math.min(idx % PAGE, 3) * 0.12 }}
              className="card-paper flex gap-3 p-4"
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

      {loading ? (
        <p className="t-small mt-6 text-center text-ink2 italic">Memuat ucapan...</p>
      ) : visible < wishes.length ? (
        <Reveal className="mt-6 text-center">
          <button type="button" className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
            <MessageCircleHeart className="size-4" />
            Show More Wishes ({wishes.length - visible})
          </button>
        </Reveal>
      ) : (
        <Reveal>
          <p className="t-small mt-6 text-center text-ink2 italic">
            {wishes.length ? "Semua ucapan telah ditampilkan" : "Belum ada ucapan. Jadilah yang pertama!"}
          </p>
        </Reveal>
      )}
    </section>
  );
}
