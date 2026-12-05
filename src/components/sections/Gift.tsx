"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Gift as GiftIcon, ImagePlus, MapPin, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useToast } from "@/components/ui/Toast";
import { useWedding } from "@/context/WeddingContext";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback untuk browser lama / konteks non-secure
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-secondary !px-4 !py-2.5"
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          toast(`${label} disalin`);
          setTimeout(() => setCopied(false), 1800);
        }
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "y" : "n"}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="inline-flex items-center gap-2"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

const MAX_FILE = 5 * 1024 * 1024;

export function Gift() {
  const { config, guestName } = useWedding();
  const toast = useToast();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [bank, setBank] = useState(config.gifts[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [proof, setProof] = useState<{ url: string; name: string } | null>(null);
  const [sending, setSending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Lepaskan object URL saat diganti/unmount agar tidak bocor memori.
  useEffect(() => {
    return () => {
      if (proof) URL.revokeObjectURL(proof.url);
    };
  }, [proof]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("File harus berupa gambar", "info");
      return;
    }
    if (file.size > MAX_FILE) {
      toast("Ukuran gambar maksimal 5 MB", "info");
      return;
    }
    setProof({ url: URL.createObjectURL(file), name: file.name });
  };

  const clearProof = () => {
    setProof(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const formatAmount = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 12);
    return digits ? Number(digits).toLocaleString("id-ID") : "";
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const sender = name.trim() || (guestName !== config.defaultGuestName ? guestName : "");
    if (!sender) {
      toast("Mohon isi nama pengirim", "info");
      return;
    }
    setSending(true);
    // Simulasi — sambungkan ke endpoint penyimpanan sesuai kebutuhan.
    setTimeout(() => {
      setSending(false);
      toast(`Terima kasih ${sender}, konfirmasi hadiah terkirim`);
      setName("");
      setAmount("");
      setNote("");
      clearProof();
      setShowForm(false);
    }, 1000);
  };

  return (
    <section id="gift" className="relative px-6 py-24">
      <SectionHeading
        eyebrow="Tanda Kasih"
        title="Wedding Gift"
        subtitle="Doa restu Anda adalah karunia terindah. Namun jika ingin memberikan tanda kasih, Anda dapat mengirimkannya melalui:"
      />

      <div className="mt-10 space-y-4">
        {config.gifts.map((g, i) => (
          <Reveal
            key={g.id}
            index={i}
            y={18}
            className="dark-scope relative isolate overflow-hidden rounded-3xl bg-bg3 p-6 text-left shadow-[0_30px_50px_-30px_rgba(0,0,0,0.6)]"
          >
            {/* Kilau & segel songket pada amplop hadiah */}
            <div className="songket-watermark pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
            <span className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-gold/20 blur-2xl" />
            <span className="pointer-events-none absolute inset-2 rounded-[1.25rem] border border-gold/30" />
            <div className="relative flex items-start justify-between">
              <span className="grid h-8 w-11 place-items-center rounded-md bg-gradient-to-br from-gold/90 to-gold/50">
                <BungaTanjungIcon className="size-4 opacity-90" />
              </span>
              <Reveal index={0} delay={0.08} y={8}>
                <span className="font-display text-xl font-semibold tracking-widest text-gold italic">{g.bankCode}</span>
              </Reveal>
            </div>
            <Reveal index={1} delay={0.08} y={10}>
              <p className="tabular on-dark relative mt-6 font-display text-[calc(1.6rem*var(--heading-scale))] tracking-[0.12em]">
                {g.accountNumber.replace(/(\d{4})(?=\d)/g, "$1 ")}
              </p>
            </Reveal>
            <div className="relative mt-4 flex items-end justify-between gap-3">
              <div>
                <Reveal index={2} delay={0.08} y={8}>
                  <p className="t-eyebrow text-gold/80">a.n.</p>
                </Reveal>
                <Reveal index={3} delay={0.08} y={8}>
                  <p className="t-body on-dark font-medium">{g.accountHolder}</p>
                </Reveal>
                <Reveal index={4} delay={0.08} y={8}>
                  <p className="t-small on-dark opacity-60">{g.bankName}</p>
                </Reveal>
              </div>
              <Reveal index={5} delay={0.08} y={8}>
                <CopyButton text={g.accountNumber} label="Nomor rekening" />
              </Reveal>
            </div>
          </Reveal>
        ))}

        {/* Kartu alamat kirim kado hanya tampil bila giftAddress diisi. */}
        {config.giftAddress.trim() && (
          <Reveal y={18} className="card-paper rounded-3xl p-6 text-center">
            <Reveal index={0} y={8}>
              <MapPin className="mx-auto size-5 text-gold" />
            </Reveal>
            <Reveal index={1} y={10}>
              <p className="t-h3 mt-2 text-ink">Kirim Kado</p>
            </Reveal>
            <Reveal index={2} y={10}>
              <p className="t-small mt-2 text-ink2">{config.giftAddress}</p>
            </Reveal>
            <Reveal index={3} y={10} className="mt-4">
              <CopyButton text={config.giftAddress} label="Alamat" />
            </Reveal>
          </Reveal>
        )}
      </div>

      <Reveal index={1} className="mt-8 text-center">
        <button type="button" className="btn btn-primary" onClick={() => setShowForm((s) => !s)} aria-expanded={showForm}>
          <GiftIcon className="size-4" />
          {showForm ? "Close" : "Confirm Gift"}
        </button>
      </Reveal>

      <AnimatePresence initial={false}>
        {showForm && (
          <motion.form
            onSubmit={submit}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="overflow-hidden"
          >
            <div className="card-paper mt-6 space-y-4 rounded-3xl p-6">
              <label className="block">
                <span className="t-eyebrow text-ink2">Nama Pengirim</span>
                <input
                  className="field mt-2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={guestName !== config.defaultGuestName ? guestName : "Nama Anda"}
                  maxLength={80}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="t-eyebrow text-ink2">Rekening Tujuan</span>
                  <select className="field mt-2" value={bank} onChange={(e) => setBank(e.target.value)}>
                    {config.gifts.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.bankCode}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="t-eyebrow text-ink2">Nominal</span>
                  <div className="relative mt-2">
                    <span className="t-small absolute top-1/2 left-3 -translate-y-1/2 text-ink2">Rp</span>
                    <input
                      className="field tabular !pl-9"
                      inputMode="numeric"
                      value={amount}
                      onChange={(e) => setAmount(formatAmount(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                </label>
              </div>
              <label className="block">
                <span className="t-eyebrow text-ink2">Pesan (opsional)</span>
                <textarea className="field mt-2 min-h-20 resize-none" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
              </label>

              <div>
                <span className="t-eyebrow text-ink2">Upload Bukti Transfer</span>
                <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="sr-only" id="gift-proof" />
                {proof ? (
                  <div className="relative mt-2 overflow-hidden rounded-2xl border border-gold/30">
                    {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal */}
                    <img src={proof.url} alt="Pratinjau bukti transfer" className="max-h-64 w-full object-contain bg-bg2" />
                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                      <span className="t-small truncate text-ink2">{proof.name}</span>
                      <button type="button" onClick={clearProof} aria-label="Hapus bukti" className="grid size-8 place-items-center rounded-full bg-bg2 text-ink">
                        <X className="size-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="gift-proof"
                    className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-gold/50 px-4 py-7 text-center transition hover:bg-bg2"
                  >
                    <ImagePlus className="size-6 text-gold" />
                    <span className="t-small text-ink2">Ketuk untuk memilih gambar (maks. 5 MB)</span>
                  </label>
                )}
              </div>

              <button type="submit" className="btn btn-primary w-full" disabled={sending}>
                {sending ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Send className="size-4" />
                )}
                {sending ? "Sending..." : "Send"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
