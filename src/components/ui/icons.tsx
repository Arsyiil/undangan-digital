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

/** Motif Bunga Tanjung 8 kelopak khas Lakuer & Songket Palembang. */
export function BungaTanjungIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <g fill="var(--text-tertiary)">
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(45 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(90 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(135 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(180 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(225 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(270 12 12)" />
        <path d="M12 1.5 Q13.7 7.5 12 12 Q10.3 7.5 12 1.5 Z" transform="rotate(315 12 12)" />
      </g>
      <circle cx="12" cy="12" r="2.2" fill="var(--text-primary)" stroke="var(--bg-primary)" strokeWidth="0.6" />
    </svg>
  );
}

/** Monogram inisial dalam bingkai berlian bermahkota siluet Aesan Gede & tanduk Rumah Limas. */
export function Monogram({ a, b, className = "" }: { a: string; b: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 132" className={className} aria-hidden>
      {/* Mahkota Aesan Gede / kembang goyang di atas bingkai */}
      <g stroke="var(--text-tertiary)" strokeLinecap="round" fill="none">
        <path d="M44 21 Q60 9 76 21" strokeWidth="1" />
        <path d="M49 23 Q60 15 71 23" strokeWidth="0.7" strokeOpacity="0.7" />
        <path d="M60 14 V5" strokeWidth="0.8" />
        <path d="M52 16 L47 8" strokeWidth="0.7" />
        <path d="M68 16 L73 8" strokeWidth="0.7" />
        <circle cx="60" cy="4.5" r="1.5" fill="var(--text-tertiary)" stroke="none" />
        <circle cx="46.5" cy="7.5" r="1.2" fill="var(--text-tertiary)" stroke="none" />
        <circle cx="73.5" cy="7.5" r="1.2" fill="var(--text-tertiary)" stroke="none" />
      </g>

      {/* Bingkai berlian Songket ganda */}
      <rect
        x="23"
        y="33"
        width="74"
        height="74"
        transform="rotate(45 60 70)"
        fill="none"
        stroke="var(--text-tertiary)"
        strokeWidth="0.95"
      />
      <rect
        x="28"
        y="38"
        width="64"
        height="64"
        transform="rotate(45 60 70)"
        fill="none"
        stroke="var(--text-tertiary)"
        strokeWidth="0.55"
        strokeOpacity="0.65"
      />

      {/* Titik permata kecil di 4 sudut berlian */}
      <circle cx="60" cy="18" r="1.4" fill="var(--text-tertiary)" />
      <circle cx="60" cy="122" r="1.4" fill="var(--text-tertiary)" />
      <circle cx="8" cy="70" r="1.4" fill="var(--text-tertiary)" />
      <circle cx="112" cy="70" r="1.4" fill="var(--text-tertiary)" />

      <text
        x="47"
        y="76"
        textAnchor="middle"
        fontFamily="var(--font-heading), serif"
        fontSize="29"
        fontStyle="italic"
        fill="currentColor"
      >
        {a}
      </text>
      <text x="60" y="74" textAnchor="middle" fontFamily="var(--font-heading), serif" fontSize="14" fill="var(--text-tertiary)">
        &amp;
      </text>
      <text
        x="73"
        y="90"
        textAnchor="middle"
        fontFamily="var(--font-heading), serif"
        fontSize="29"
        fontStyle="italic"
        fill="currentColor"
      >
        {b}
      </text>
    </svg>
  );
}
