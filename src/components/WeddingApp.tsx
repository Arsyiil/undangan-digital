"use client";

import { Suspense, useCallback } from "react";
import { MusicProvider, useMusic } from "@/components/audio/MusicProvider";
import { MusicToggle } from "@/components/audio/MusicToggle";
import { SmoothScrollProvider, useLenis } from "@/components/motion/SmoothScrollProvider";
import { FilterShortcut } from "@/components/filter/FilterShortcut";
import { AutoScroll } from "@/components/motion/AutoScroll";
import { PaperGrain } from "@/components/motion/PaperGrain";
import { OpeningCover } from "@/components/sections/OpeningCover";
import { GuestNameSync } from "@/components/sections/EnvelopeGate";
import { InvitationContent } from "@/components/sections/InvitationContent";
import { ToastProvider } from "@/components/ui/Toast";
import { WeddingProvider, useWedding } from "@/context/WeddingContext";
import type { WeddingConfig } from "@/config/wedding.config";

function Experience() {
  const { setOpened } = useWedding();
  const music = useMusic();
  const lenis = useLenis();

  // Tombol ditekan: musik harus dimulai sinkron di dalam gesture klik.
  const start = () => {
    music.start();
    window.scrollTo(0, 0);
    lenis.current?.scrollTo(0, { immediate: true, force: true });
  };
  // Adegan pembuka berjalan: buka undangan. Identitas stabil agar timer sampul tidak ter-reset.
  const reveal = useCallback(() => setOpened(true), [setOpened]);

  return (
    <>
      <Suspense fallback={null}>
        <GuestNameSync />
      </Suspense>
      <InvitationContent />
      {/* Teks & tombol sampul di atas adegan pembuka (OpeningScene). Sampul sebelumnya (CoverGate, EnvelopeGate) masih ada bila ingin kembali. */}
      <OpeningCover onStart={start} onDone={reveal} />
      <PaperGrain />
      <FilterShortcut />
      <AutoScroll />
      <MusicToggle />
    </>
  );
}

function Shell() {
  const { config, phase } = useWedding();
  return (
    <SmoothScrollProvider locked={phase !== "done"}>
      <MusicProvider src={config.musicUrl}>
        <ToastProvider>
          <Experience />
        </ToastProvider>
      </MusicProvider>
    </SmoothScrollProvider>
  );
}

export function WeddingApp({ config }: { config?: WeddingConfig }) {
  return (
    <WeddingProvider config={config}>
      <Shell />
    </WeddingProvider>
  );
}
