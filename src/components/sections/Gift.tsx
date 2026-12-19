"use client";

/* eslint-disable @next/next/no-img-element -- logo bank berupa SVG kecil, tidak perlu dioptimasi */
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, MapPin } from "lucide-react";
import { useState } from "react";
import { BungaTanjungIcon } from "@/components/ui/icons";
import { carvedBorder } from "@/components/ui/CarvedFrame";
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
            className="gift-card dark-scope bg-bg3 text-left"
          >
            <div className="relative overflow-hidden p-5" style={carvedBorder(13)}>
              {/* Kilau & segel songket pada amplop hadiah */}
              <div className="songket-watermark pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden />
              <span className="pointer-events-none absolute -top-32 -right-32 size-56 rounded-full bg-gold/10 blur-2xl" />
              <div className="relative flex items-start justify-between">
                <span className="grid h-8 w-11 place-items-center rounded-md bg-gradient-to-br from-gold/90 to-gold/50">
                  <BungaTanjungIcon className="size-4 opacity-90" />
                </span>
                <Reveal index={0} delay={0.08} y={8}>
                  {g.logo ? (
                    // Label krem: warna resmi logo tidak terbaca langsung di atas marun.
                    <span className="grid h-10 w-28 place-items-center rounded-[3px] bg-[#FBF6EC]">
                      <img src={g.logo} alt={g.bankName} className="h-6 w-[5.25rem] object-contain" />
                    </span>
                  ) : (
                    <span className="font-display text-xl font-semibold tracking-widest text-gold italic">{g.bankCode}</span>
                  )}
                </Reveal>
              </div>
              <Reveal index={1} delay={0.08} y={10}>
                <p className="tabular on-dark relative mt-6 font-display text-[calc(1.6rem*var(--heading-scale))] font-semibold tracking-[0.12em] whitespace-nowrap max-[374px]:text-[1.3rem] max-[374px]:tracking-[0.06em]">
                  {g.accountNumber.replace(/(\d{4})(?=\d)/g, "$1 ")}
                </p>
              </Reveal>
              <div className="relative mt-4 flex items-end justify-between gap-3">
                <div>
                  <Reveal index={2} delay={0.08} y={8}>
                    <p className="t-eyebrow text-gold">a.n.</p>
                  </Reveal>
                  <Reveal index={3} delay={0.08} y={8}>
                    <p className="t-body on-dark font-semibold">{g.accountHolder}</p>
                  </Reveal>
                  <Reveal index={4} delay={0.08} y={8}>
                    <p className="t-small on-dark opacity-85">{g.bankName}</p>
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
