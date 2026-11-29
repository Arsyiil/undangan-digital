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
        <Reveal y={12}>
          <p className={`t-eyebrow ${dark ? "text-gold" : "text-gold"}`}>{eyebrow}</p>
        </Reveal>
      )}
      <h2 className={`t-h1 mt-3 ${dark ? "on-dark" : "text-ink"}`}>
        <Reveal mask>{title}</Reveal>
      </h2>
      {/* Pemisah: lili di antara dua garis tipis */}
      <div className="mt-3 flex items-center gap-3" aria-hidden>
        <span className="hairline w-14" />
        <Ornament name="lily" className="w-10" origin="50% 70%" sway={4} duration={4.6} delay={0.2} sizes="60px" />
        <span className="hairline w-14" />
      </div>
      {subtitle && (
        <Reveal delay={0.15} className="mt-4 max-w-xs">
          <p className={`t-body ${dark ? "on-dark opacity-80" : "text-ink2"}`}>{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
