"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";
import { rsvpDeviceId, sendRsvp } from "@/lib/sheets";

type Status = "hadir" | "tidak" | "ragu";

const OPTIONS: { value: Status; label: string }[] = [
  { value: "hadir", label: "Hadir" },
  { value: "tidak", label: "Tidak Hadir" },
  { value: "ragu", label: "Masih Ragu" },
];

export function Rsvp() {
  const { config, guestName } = useWedding();
  const toast = useToast();
  const isDefaultGuest = guestName === config.defaultGuestName;
  const [name, setName] = useState<string | null>(null);
  const [count, setCount] = useState(1);
  const [status, setStatus] = useState<Status>("hadir");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ name: string; count: number; status: Status } | null>(null);

  // Nama tamu dari ?to= menjadi nilai awal sampai pengguna mengetik sendiri.
  const nameValue = name ?? (isDefaultGuest ? "" : guestName);

  if (!config.rsvpEnabled) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nameValue.trim()) {
      toast("Mohon isi nama Anda", "info");
      return;
    }
    const entry = { name: nameValue.trim().slice(0, 80), count: status === "tidak" ? 0 : count, status };
    setSending(true);
    try {
      if (config.sheetsUrl) {
        await sendRsvp(config.sheetsUrl, { id: rsvpDeviceId(), guest: guestName, ...entry });
      } else {
        // Mode contoh (sheetsUrl kosong): tidak dikirim ke mana pun.
        await new Promise((r) => setTimeout(r, 900));
      }
      setSent(entry);
      toast("Konfirmasi kehadiran terkirim. Terima kasih!");
    } catch {
      toast("Gagal mengirim. Periksa koneksi lalu coba lagi.", "info");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="rsvp" className="relative px-6 pt-24 pb-32">
      <SectionHeading
        eyebrow="Konfirmasi Kehadiran"
        title="RSVP"
        subtitle="Mohon konfirmasi kehadiran Anda untuk membantu kami mempersiapkan acara dengan baik."
      />

      <Reveal y={18} className="card-paper relative mx-1.5 mt-10 overflow-hidden px-7 pt-9 pb-10 max-[374px]:px-5">
        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center"
            >
              <motion.div
                initial={{ scale: 1.5, rotate: -24, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                className="relative mx-auto grid size-16 place-items-center rounded-full border-2 border-gold/80 bg-btn1 text-btn1-ink shadow-[0_8px_22px_-8px_rgba(122,46,46,0.65)] ring-4 ring-gold/15"
              >
                <span className="absolute inset-1 rounded-full border border-dashed border-gold/55" aria-hidden />
                <Check className="relative size-6" />
              </motion.div>
              <h3 className="t-h2 mt-5 text-ink">Terima kasih, {sent.name}!</h3>
              <p className="t-body mt-2 text-ink2">
                {sent.status === "hadir"
                  ? `Kami menantikan kehadiran Anda (${sent.count} orang).`
                  : sent.status === "tidak"
                    ? "Doa dan restu Anda tetap sangat berarti bagi kami."
                    : "Semoga Anda dapat bergabung bersama kami."}
              </p>
              <button type="button" className="btn btn-secondary mt-6" onClick={() => setSent(null)}>
                Ubah Konfirmasi
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
              <Reveal index={0} y={10}>
                <label className="block">
                  <span className="t-eyebrow text-ink2">Nama</span>
                  <input
                    className="field mt-2"
                    value={nameValue}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    autoComplete="name"
                    maxLength={80}
                  />
                </label>
              </Reveal>

              <Reveal index={1} y={10}>
                <fieldset>
                  <legend className="t-eyebrow text-ink2">Kehadiran</legend>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => setStatus(o.value)}
                        aria-pressed={status === o.value}
                        className={`t-small relative rounded-[1.1rem] border px-2 py-3 font-medium transition ${
                          status === o.value ? "border-btn1 text-btn1-ink" : "border-gold/30 text-ink"
                        }`}
                      >
                        {status === o.value && (
                          <motion.span layoutId="rsvp-pill" className="absolute inset-0 rounded-[1.05rem] bg-btn1" transition={{ type: "spring", stiffness: 300, damping: 28 }} />
                        )}
                        <span className="relative">{o.label}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              </Reveal>

              <AnimatePresence initial={false}>
                {status !== "tidak" && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <Reveal index={2} y={10}>
                      <span className="t-eyebrow text-ink2">Jumlah Tamu</span>
                      <div className="mt-2 flex items-center justify-between border-b border-[#B98B3C]/60 p-1.5">
                        <button type="button" aria-label="Kurangi" onClick={() => setCount((c) => Math.max(1, c - 1))} className="grid size-10 place-items-center rounded-lg bg-bg2 text-ink">
                          <Minus className="size-4" />
                        </button>
                        <span className="tabular t-h3 text-ink">{count} orang</span>
                        <button type="button" aria-label="Tambah" onClick={() => setCount((c) => Math.min(5, c + 1))} className="grid size-10 place-items-center rounded-lg bg-bg2 text-ink">
                          <Plus className="size-4" />
                        </button>
                      </div>
                    </Reveal>
                  </motion.div>
                )}
              </AnimatePresence>

              <Reveal index={3} y={10}>
                <button type="submit" className="btn btn-primary w-full" disabled={sending}>
                  {sending ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {sending ? "Sending..." : "Send"}
                </button>
              </Reveal>
            </motion.form>
          )}
        </AnimatePresence>
      </Reveal>
    </section>
  );
}
