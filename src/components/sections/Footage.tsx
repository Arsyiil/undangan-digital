"use client";

import { Maximize2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMusic } from "@/components/audio/MusicProvider";
import { GoldBorder } from "@/components/ui/GoldBorder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useWedding } from "@/context/WeddingContext";

/** Ubah tautan YouTube biasa menjadi URL embed yang langsung berputar tanpa suara; null jika bukan YouTube. */
function youtubeEmbed(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  return m
    ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&mute=1&loop=1&playlist=${m[1]}&playsinline=1&rel=0&modestbranding=1`
    : null;
}

/**
 * Video pre-wedding lanskap (16:9) dalam bingkai emas yang berputar sendiri tanpa diklik.
 * Peramban hanya mengizinkan putar-otomatis tanpa suara, jadi video mulai senyap; tombol
 * suara menyalakannya (dan menjeda musik latar). Video hanya berputar saat terlihat di layar.
 */
export function Footage() {
  const { config } = useWedding();
  const { playing, toggle } = useMusic();
  const f = config.footage;
  const yt = youtubeEmbed(f.videoUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  // true bila musik latar kita jeda demi suara video, agar bisa dilanjutkan lagi
  const pausedMusic = useRef(false);
  const music = useRef({ playing, toggle });
  useEffect(() => {
    music.current = { playing, toggle };
  }, [playing, toggle]);

  const restoreMusic = () => {
    if (pausedMusic.current && !music.current.playing) music.current.toggle();
    pausedMusic.current = false;
  };

  // Putar saat ≥35% video terlihat, jeda (dan senyapkan) saat digulir menjauh.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          void v.play().catch(() => {});
        } else {
          v.pause();
          if (!v.muted) {
            v.muted = true;
            setMuted(true);
            restoreMusic();
          }
        }
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (next) {
      restoreMusic();
    } else {
      if (music.current.playing) {
        pausedMusic.current = true;
        music.current.toggle();
      }
      // Bila peramban menolak suara, kembali senyap tetapi tetap berputar (jangan sampai membeku).
      void v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        restoreMusic();
        void v.play().catch(() => {});
      });
    }
  };

  const fullscreen = () => {
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) void v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.(); // iPhone
  };

  const btn =
    "grid size-10 place-items-center rounded-full border border-[rgba(255,241,205,0.55)] bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/65 active:scale-95";

  return (
    <section id="footage" className="relative overflow-hidden px-6 py-28">
      <SectionHeading eyebrow="Video Kenangan" title={f.title} subtitle={f.subtitle} />

      <div data-reveal className="mx-auto mt-12 w-full max-w-3xl">
        <div className="gift-card relative rounded-[8px] p-[17px]">
          <GoldBorder />
          <div className="relative aspect-video w-full overflow-hidden rounded-[9px]">
            {yt ? (
              <iframe
                src={yt}
                title={f.title}
                className="absolute inset-0 size-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  src={f.videoUrl}
                  poster={f.poster}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={f.title}
                  className="absolute inset-0 size-full bg-black object-cover"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
                <div className="absolute right-4 bottom-4 flex gap-2">
                  <button type="button" onClick={toggleSound} className={btn} aria-label={muted ? "Nyalakan suara" : "Matikan suara"}>
                    {muted ? <VolumeX className="size-4.5" /> : <Volume2 className="size-4.5" />}
                  </button>
                  <button type="button" onClick={fullscreen} className={btn} aria-label="Layar penuh">
                    <Maximize2 className="size-4" />
                  </button>
                </div>
              </>
            )}
        </div>
        </div>
      </div>
    </section>
  );
}
