"use client";

import { Ornament } from "@/components/motion/Ornament";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  className?: string;
}

export function SectionHeading({ eyebrow, title, subtitle, dark = false, className = "" }: SectionHeadingProps) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {eyebrow && (
        <Reveal index={0} y={10}>
          <p className="t-eyebrow text-gold">{eyebrow}</p>
        </Reveal>
      )}
      <h2 className={`t-h1 mt-3 ${dark ? "on-dark" : "text-ink"}`}>
        <Reveal mask index={1}>{title}</Reveal>
      </h2>
      {/* Pemisah: bunga tanjung & sulur Lakuer emas di antara dua garis tipis */}
      <div className="mt-3 flex items-center gap-3" aria-hidden>
        <span className="hairline w-10" />
        <Ornament name="lakuerDivider" className="w-32" origin="50% 50%" sway={0.6} duration={7.2} delay={0.18} sizes="140px" />
        <span className="hairline w-10" />
      </div>
      {subtitle && (
        <Reveal index={2} className="mt-4 max-w-xs">
          <p className={`t-body ${dark ? "on-dark opacity-80" : "text-ink2"}`}>{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
