"use client";

/* eslint-disable @next/next/no-img-element -- logo bank berupa SVG kecil, tidak perlu dioptimasi */
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, MapPin } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { GoldBorder } from "@/components/ui/GoldBorder";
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
      className="btn shrink-0 !rounded-[8px] border border-[#C9A24F] bg-[#4A1619]/55 !px-3.5 !py-2 text-[#FBEBD3] hover:bg-[#4A1619]/85"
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

/** Chip kartu bank: pelat emas dengan alur kontak. */
function CardChip() {
  return (
    <svg viewBox="0 0 46 38" aria-hidden className="h-9 w-auto" fill="none">
      <defs>
        <linearGradient id="chip-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3DC9C" />
          <stop offset="0.5" stopColor="#D9B25A" />
          <stop offset="1" stopColor="#B98A35" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="45" height="37" rx="6" fill="url(#chip-gold)" stroke="#8A6424" />
      <path
        d="M17 1v7q0 3-3 3M29 1v7q0 3 3 3M17 37v-7q0-3-3-3M29 37v-7q0-3 3-3M1 13h10q3 0 3 3v6q0 3-3 3H1M45 13H35q-3 0-3 3v6q0 3 3 3h10M1 19h13M32 19h13M18 11h10q4 0 4 4v8q0 4-4 4H18q-4 0-4-4v-8q0-4 4-4Z"
        stroke="#7A571E"
        strokeWidth="1"
      />
    </svg>
  );
}

export function Gift() {
  const { config } = useWedding();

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
            className="gift-card dark-scope relative rounded-[8px] text-left"
          >
            <GoldBorder />
            <div className="relative px-6 pt-6 pb-5">
              <div className="relative flex items-center justify-between">
                <CardChip />
                <Reveal index={0} delay={0.08} y={8}>
                  {g.logo ? (
                    // Pelat krem: warna resmi logo tidak terbaca langsung di atas marun.
                    <span className="grid h-10 w-28 place-items-center rounded-[6px] bg-[#FBF6EC]">
                      <img src={g.logo} alt={g.bankName} className="h-6 w-[5.25rem] object-contain" />
                    </span>
                  ) : (
                    <span className="font-display text-xl font-semibold tracking-widest text-gold italic">{g.bankCode}</span>
                  )}
                </Reveal>
              </div>
              <Reveal index={1} delay={0.08} y={10}>
                <p className="tabular relative mt-4 font-display text-[calc(1.7rem*var(--heading-scale))] leading-tight font-bold tracking-[0.1em] text-ink whitespace-nowrap max-[374px]:text-[1.3rem] max-[374px]:tracking-[0.06em]">
                  {g.accountNumber.replace(/(\d{4})(?=\d)/g, "$1 ")}
                </p>
              </Reveal>
              <div className="relative mt-3 flex items-end justify-between gap-2">
                <div>
                  <Reveal index={2} delay={0.08} y={8}>
                    <p className="t-label !text-[0.66rem] !font-bold !tracking-[0.12em] text-[#E0BC63]">a.n.</p>
                  </Reveal>
                  <Reveal index={3} delay={0.08} y={8}>
                    <p className="text-[0.9rem] leading-snug font-semibold text-[#FBEBD3] min-[375px]:whitespace-nowrap">{g.accountHolder}</p>
                  </Reveal>
                  <Reveal index={4} delay={0.08} y={8}>
                    <p className="text-[0.78rem] leading-snug text-[#FBEBD3]/85">{g.bankName}</p>
                  </Reveal>
                </div>
                <Reveal index={5} delay={0.08} y={8}>
                  <CopyButton text={g.accountNumber} label="Nomor rekening" />
                </Reveal>
              </div>
            </div>
          </Reveal>
        ))}

        {/* Kartu alamat kirim kado hanya tampil bila giftAddress diisi. */}
        {config.giftAddress.trim() && (
          <Reveal y={18} className="card-paper p-6 text-center">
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
    </section>
  );
}
