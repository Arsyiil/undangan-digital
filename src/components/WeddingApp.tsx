"use client";

import { Suspense, useCallback } from "react";
import { MusicProvider, useMusic } from "@/components/audio/MusicProvider";
import { MusicToggle } from "@/components/audio/MusicToggle";
import { SmoothScrollProvider, useLenis } from "@/components/motion/SmoothScrollProvider";
import { PaperGrain } from "@/components/motion/PaperGrain";
import { CoverGate } from "@/components/sections/CoverGate";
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
  // Animasi rumah limas hampir selesai: buka undangan. Identitas stabil agar timer sampul tidak ter-reset.
  const reveal = useCallback(() => setOpened(true), [setOpened]);

  return (
    <>
      <Suspense fallback={null}>
        <GuestNameSync />
      </Suspense>
      <InvitationContent />
      {/* Sampul gaya Crimson. Gerbang lama (EnvelopeGate) masih ada bila ingin kembali. */}
      <CoverGate onStart={start} onDone={reveal} />
      <PaperGrain />
      <MusicToggle />
    </>
  );
}

function Shell() {
  const { config, opened } = useWedding();
  return (
    <SmoothScrollProvider locked={!opened}>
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
