"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_WEDDING_CONFIG,
  type PalembangBackgroundKey,
  type WeddingConfig,
} from "@/config/wedding.config";
import { themeToCssVars } from "@/config/theme.presets";

/** Layar muat → sampul → adegan pembuka berjalan → selesai (gulir dibuka). Lihat OpeningScene. */
export type OpeningPhase = "loading" | "cover" | "play" | "done";

interface WeddingContextValue {
  config: WeddingConfig;
  guestName: string;
  setGuestName: (name: string) => void;
  /** Gerbang pembuka sudah dibuka. */
  opened: boolean;
  setOpened: (v: boolean) => void;
  phase: OpeningPhase;
  setPhase: (p: OpeningPhase) => void;
  /** Gaya latar Adat Palembang yang aktif. */
  backgroundStyle: PalembangBackgroundKey;
  setBackgroundStyle: (bg: PalembangBackgroundKey) => void;
}

const WeddingContext = createContext<WeddingContextValue | null>(null);

export function WeddingProvider({
  children,
  config = DEFAULT_WEDDING_CONFIG,
}: {
  children: ReactNode;
  config?: WeddingConfig;
}) {
  const [guestName, setGuestName] = useState(config.defaultGuestName);
  const [opened, setOpened] = useState(false);
  const [phase, setPhase] = useState<OpeningPhase>("loading");
  const [backgroundStyle, setBackgroundStyle] = useState<PalembangBackgroundKey>(
    config.theme.backgroundStyle ?? "songketGading",
  );

  // Terapkan variabel tema ke <html> agar seluruh halaman (termasuk body) ikut.
  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(themeToCssVars(config.theme))) root.style.setProperty(k, v);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", config.theme.bgPrimary);
  }, [config.theme]);

  const value = useMemo<WeddingContextValue>(
    () => ({ config, guestName, setGuestName, opened, setOpened, phase, setPhase, backgroundStyle, setBackgroundStyle }),
    [config, guestName, opened, phase, backgroundStyle],
  );

  return <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>;
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error("useWedding harus dipakai di dalam <WeddingProvider>.");
  return ctx;
}
