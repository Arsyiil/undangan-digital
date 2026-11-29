"use client";

import { useInView } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useWedding } from "@/context/WeddingContext";
import { Ornament } from "./Ornament";

/**
 * Bingkai bunga bergerak di kaki foto: dua kumpulan peony bercermin di kedua
 * sudut bawah dengan untaian melengkung di antaranya.
 * `mirror` menukar sisi kiri/kanan (untuk variasi antar foto).
 */
export function FloralFrame({ children, mirror = false }: { children: ReactNode; mirror?: boolean }) {
  const { config } = useWedding();
  const f = config.photoFrameFlorals;
  const ref = useRef<HTMLDivElement>(null);
  // Diputar ulang setiap kali foto masuk layar lagi.
  const active = useInView(ref, { amount: 0.3 });

  if (!f) return <>{children}</>;

  const L = mirror ? "right" : "left";
  const R = mirror ? "left" : "right";
  // Kelas posisi ditulis lengkap agar terdeteksi Tailwind.
  const POS = {
    peony: { left: "-left-[20%]", right: "-right-[20%]" },
  } as const;

  return (
    <div ref={ref} className="relative">
      {children}

      {/*
        Susunan bawah: peony kecil di kedua sudut luar (di belakang), untaian
        melengkung di tengah (di depan) — tidak saling bertumpuk.
      */}
      <Ornament
        src={f.peony}
        sizes="220px"
        width={360}
        height={296}
        active={active}
        delay={0.15}
        origin={`${L === "left" ? "15%" : "85%"} 85%`}
        mirror={L === "right"}
        sway={2}
        duration={5.6}
        className={`absolute -bottom-[9%] z-[9] w-[46%] ${POS.peony[L]}`}
      />
      <Ornament
        src={f.peony}
        sizes="220px"
        width={360}
        height={296}
        active={active}
        delay={0.25}
        origin={`${R === "left" ? "15%" : "85%"} 85%`}
        mirror={R === "right"}
        sway={2}
        duration={6.2}
        className={`absolute -bottom-[9%] z-[9] w-[46%] ${POS.peony[R]}`}
      />
      <Ornament
        src={f.swag}
        width={803}
        height={416}
        active={active}
        delay={0.4}
        origin="50% 35%"
        sway={1}
        duration={6.8}
        mirror={mirror}
        className="absolute -bottom-[13%] left-1/2 z-10 w-[112%] -translate-x-1/2"
      />
    </div>
  );
}
