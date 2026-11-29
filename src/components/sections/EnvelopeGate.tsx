"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { DoorOpen } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { PalembangBackgroundKey } from "@/config/wedding.config";
import { useWedding } from "@/context/WeddingContext";

const VALID_BACKGROUNDS = new Set<PalembangBackgroundKey>([
  "songketGading",
  "limasKencana",
  "lakuerKesumba",
  "songketMalam",
]);

const LUXE = [0.76, 0, 0.24, 1] as const;
const SOFT = [0.22, 1, 0.36, 1] as const;

/* Urutan buka gerbang (detik) */
const T = {
  split: 0.4, // ilustrasi gerbang terbelah
  splitDur: 1.7,
  end: 2.0, // seluruh lapisan memudar
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.5 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: SOFT } },
};

/**
 * Membaca ?to=Nama+Tamu dari URL. Wajib dibungkus <Suspense> karena memakai
 * useSearchParams() (lihat WeddingApp).
 */
export function GuestNameSync() {
  const params = useSearchParams();
  const { setGuestName, setBackgroundStyle, config } = useWedding();
  const to = params.get("to");
  const bg = params.get("bg");

  useEffect(() => {
    const name = to?.trim();
    setGuestName(name ? name.slice(0, 80) : config.defaultGuestName);
  }, [to, setGuestName, config.defaultGuestName]);

  useEffect(() => {
    if (bg && VALID_BACKGROUNDS.has(bg as PalembangBackgroundKey)) {
      setBackgroundStyle(bg as PalembangBackgroundKey);
    }
  }, [bg, setBackgroundStyle]);

  return null;
}

/**
 * Separuh ilustrasi gerbang. Kedua separuh memuat gambar yang sama selebar layar,
 * dipotong di garis tengah, lalu bergeser menjauh saat undangan dibuka.
 */
function GateHalf({ side, src }: { side: "left" | "right"; src: string }) {
  const left = side === "left";
  return (
    <motion.div
      aria-hidden
      className={`absolute inset-y-0 w-1/2 overflow-hidden will-change-transform ${left ? "left-0" : "right-0"}`}
      style={{ transformOrigin: left ? "left center" : "right center" }}
      initial={{ x: 0, rotateY: 0 }}
      exit={{
        x: left ? "-102%" : "102%",
        rotateY: left ? 18 : -18,
        transition: { duration: T.splitDur, delay: T.split, ease: LUXE },
      }}
    >
      <div className={`absolute inset-y-0 w-[200%] ${left ? "left-0" : "right-0"}`}>
        {/* Latar buram dari gambar yang sama, mengisi area di atas & bawah rumah */}
        <Image
          src={src}
          alt=""
          fill
          sizes="60vw"
          loading="eager"
          className="scale-110 object-cover blur-xl brightness-[0.7] saturate-[1.1]"
        />
        {/* Layar tegak: ilustrasi utuh selebar layar, tepi atas & bawah dipudarkan ke latar buram */}
        <div
          className="absolute inset-x-0 top-[52%] aspect-[1106/960] -translate-y-1/2 landscape:hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 86%, transparent 100%)",
          }}
        >
          <Image src={src} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="object-cover" />
        </div>
        {/* Layar lebar: ilustrasi utuh setinggi layar, tepi kiri & kanan dipudarkan ke latar buram */}
        <div
          className="absolute inset-y-0 left-1/2 hidden aspect-[1106/960] -translate-x-1/2 landscape:block"
          style={{
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)",
            maskImage: "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)",
          }}
        >
          <Image src={src} alt="" fill sizes="80vw" loading="eager" className="object-cover" />
        </div>
      </div>
      {/* bayangan halus di tepi belahan */}
      <div className={`absolute inset-y-0 w-10 ${left ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/25 to-transparent`} />
    </motion.div>
  );
}

export function EnvelopeGate({ onOpen }: { onOpen: () => void }) {
  const { config, guestName, opened } = useWedding();
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  })
    .format(new Date(config.eventDateIso))
    .replace(/\//g, " . ");

  return (
    <AnimatePresence>
      {!opened && (
        <motion.section
          key="gate"
          aria-label="Gerbang undangan"
          className="dark-scope fixed inset-0 z-[70] overflow-hidden"
          style={{ perspective: "1600px" }}
          exit={{ opacity: 0, transition: { delay: T.end, duration: 0.6 } }}
        >
          {/* Di balik gerbang langsung tampak halaman cover undangan */}
          {/* Cahaya keemasan dari celah tengah */}
          <motion.div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 45% 65% at 50% 50%, rgba(255,240,205,0.95) 0%, rgba(255,214,150,0.45) 35%, transparent 72%)",
            }}
            initial={{ opacity: 0 }}
            exit={{
              opacity: [0, 1, 0.5],
              scaleX: [0.15, 1, 1.5],
              transition: { duration: 1.8, delay: T.split - 0.1, times: [0, 0.4, 1] },
            }}
          />

          {/* Ilustrasi gerbang, terbelah di tengah */}
          <GateHalf side="left" src={config.photos.gate} />
          <GateHalf side="right" src={config.photos.gate} />

          {/* Garis cahaya di belahan tepat sebelum terbuka */}
          <motion.div
            aria-hidden
            className="absolute inset-y-0 left-1/2 z-[3] w-[2px] -translate-x-1/2 bg-[rgba(255,236,190,0.9)] shadow-[0_0_24px_6px_rgba(255,220,150,0.6)]"
            initial={{ opacity: 0, scaleY: 0 }}
            exit={{ opacity: [0, 1, 0], scaleY: [0, 1, 1], transition: { duration: 0.8, times: [0, 0.5, 1] } }}
          />

          {/* Gradasi atas & bawah agar teks terbaca, cahaya gerbang tetap tampak di tengah */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[4]"
            style={{
              background:
                "linear-gradient(to bottom, rgba(25,4,8,0.78) 0%, rgba(25,4,8,0.35) 30%, transparent 48%, transparent 55%, rgba(25,4,8,0.55) 72%, rgba(25,4,8,0.85) 100%)",
            }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
          />

          {/* Konten sampul: nama di atas, tamu & tombol di bawah */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, filter: "blur(6px)", transition: { duration: 0.45, ease: LUXE } }}
            className="on-dark relative z-[5] mx-auto flex h-full max-w-md flex-col items-center justify-between px-8 pt-[clamp(40px,8vh,80px)] pb-[clamp(36px,7vh,72px)] text-center"
          >
            <div className="flex flex-col items-center">
              <motion.p variants={item} className="t-eyebrow text-gold">
                {config.coupleTitle}
              </motion.p>
              <motion.h1 variants={item} className="t-display case-cover mt-3 leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                {config.brideNickname}
                <span className="t-script my-0.5 block text-gold normal-case">&amp;</span>
                {config.groomNickname}
              </motion.h1>
              <motion.p variants={item} className="tabular t-eyebrow mt-4 opacity-90">
                {dateLabel}
              </motion.p>
            </div>

            <div className="flex w-full flex-col items-center">
              <motion.p variants={item} className="t-small opacity-85">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </motion.p>
              <motion.div variants={item} className="relative mt-2.5 w-full max-w-xs rounded-2xl border border-gold/50 bg-black/30 px-5 py-3.5 backdrop-blur-md">
                <span className="absolute inset-1.5 rounded-xl border border-gold/20" />
                <p className="t-h3 relative">{guestName}</p>
              </motion.div>
              <motion.p variants={item} className="t-small mt-2.5 max-w-[16rem] italic opacity-70">
                Mohon maaf apabila ada kesalahan penulisan nama atau gelar.
              </motion.p>
              <motion.div variants={item} className="mt-5">
                <MagneticButton onClick={onOpen} className="btn btn-primary relative overflow-hidden ring-1 ring-gold/60" ariaLabel="Buka undangan">
                  <DoorOpen className="size-4" />
                  Open Invitation
                </MagneticButton>
              </motion.div>
            </div>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
