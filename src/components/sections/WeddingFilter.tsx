"use client";

/* eslint-disable @next/next/no-img-element -- gambar contoh sudah seukuran tampilannya */
import { Camera, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

// Kamera & pelacak wajahnya baru diunduh saat tombol ditekan.
const FilterCamera = dynamic(() => import("@/components/filter/FilterCamera").then((m) => m.FilterCamera), { ssr: false });

const PREVIEW_POSE = ["-rotate-[4deg]", "mt-7 rotate-[4deg]"];

/** Wedding Filter: kamera dengan dua bingkai pilihan langsung di undangan, hasilnya siap untuk Story. */
export function WeddingFilter() {
  const { config } = useWedding();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const f = config.weddingFilter;

  return (
    <section id="filter" className="relative overflow-hidden px-6 py-24 text-center">
      <SectionHeading eyebrow="Foto Kenangan" title={f.title} subtitle={f.description} />

      {/* Contoh hasil kedua bingkai */}
      <div data-reveal className="mx-auto mt-10 grid max-w-[19rem] grid-cols-2 gap-3">
        {f.previewImages.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i ? "" : "Contoh foto dengan Wedding Filter"}
            width={540}
            height={960}
            loading="lazy"
            className={`w-full rounded-[10px] shadow-[0_22px_40px_-18px_rgba(60,15,12,0.65)] outline outline-1 outline-[#C9A55A]/80 ${PREVIEW_POSE[i]}`}
          />
        ))}
      </div>

      <Reveal index={0}>
        <button type="button" onClick={() => setOpen(true)} className="btn mt-9 border border-[#C9A55A] bg-[#7A262B] py-4 text-[#FBEBD3] outline outline-1 -outline-offset-5 outline-[#C9A55A]/70 hover:bg-[#8A2E33]">
          <Camera className="size-4" />
          Buka Filter
        </button>
      </Reveal>
      <Reveal index={1}>
        <p className="t-small mx-auto mt-4 max-w-[17rem] text-ink2">
          <ShieldCheck aria-hidden className="mr-1.5 -mt-0.5 inline size-3.5 text-gold" />
          Foto diproses di ponsel Anda dan tidak dikirim ke mana pun.
        </p>
      </Reveal>
      {open && <FilterCamera onClose={close} />}
    </section>
  );
}
