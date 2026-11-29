import type { SVGProps } from "react";

/** Ikon Instagram garis (lucide v1 tidak lagi menyertakan ikon merek). */
export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Monogram inisial dalam bingkai berlian. */
export function Monogram({ a, b, className = "" }: { a: string; b: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect
        x="22"
        y="22"
        width="76"
        height="76"
        transform="rotate(45 60 60)"
        fill="none"
        stroke="var(--text-tertiary)"
        strokeWidth="0.8"
      />
      <rect
        x="27"
        y="27"
        width="66"
        height="66"
        transform="rotate(45 60 60)"
        fill="none"
        stroke="var(--text-tertiary)"
        strokeWidth="0.5"
        strokeOpacity="0.6"
      />
      <text
        x="47"
        y="66"
        textAnchor="middle"
        fontFamily="var(--font-heading), serif"
        fontSize="30"
        fontStyle="italic"
        fill="currentColor"
      >
        {a}
      </text>
      <text x="60" y="64" textAnchor="middle" fontFamily="var(--font-heading), serif" fontSize="14" fill="var(--text-tertiary)">
        &amp;
      </text>
      <text
        x="73"
        y="80"
        textAnchor="middle"
        fontFamily="var(--font-heading), serif"
        fontSize="30"
        fontStyle="italic"
        fill="currentColor"
      >
        {b}
      </text>
    </svg>
  );
}
