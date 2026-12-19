"use client";

import { useId } from "react";
import { asset } from "@/lib/asset";

/** Ornamen songket milik klien (scripts/songket-ornaments.cjs). */
export const SONGKET = {
  cartouche: asset("/ornaments/songket/cartouche.webp?v=1"),
  tumpal: asset("/ornaments/songket/tumpal.webp?v=1"),
};

/** Lambang berpita: inisial mempelai di dalam bingkai, tulisan pendek melengkung di pitanya. */
export function MonogramCrest({ a, b, ribbon, className = "" }: { a: string; b: string; ribbon: string; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 814 920" role="img" aria-label={`${a} & ${b}, ${ribbon}`} className={className}>
      <image href={SONGKET.cartouche} width="814" height="920" />
      <g textAnchor="middle" className="font-script" fill="#7A1F22">
        <text x="304" y="496" fontSize="138">
          {a}
        </text>
        <text x="402" y="486" fontSize="72" fill="#A67C2E">
          &amp;
        </text>
        <text x="492" y="496" fontSize="138">
          {b}
        </text>
      </g>
      <path id={id} d="M196 738Q407 822 618 738" fill="none" />
      <text textAnchor="middle" className="font-display" fontSize="47" fontWeight="600" letterSpacing="5" fill="#7A1F22" style={{ fontVariantNumeric: "lining-nums" }}>
        <textPath href={`#${id}`} startOffset="50%">
          {ribbon}
        </textPath>
      </text>
    </svg>
  );
}
