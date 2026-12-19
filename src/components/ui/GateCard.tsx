import type { ReactNode } from "react";

/** Lengkung gapura latar, dipipihkan untuk kartu selebar 300 satuan. */
const HALF = [[150, 0], [137.9, 8.8], [118.1, 13], [96.2, 16.5], [80.5, 20], [63.2, 26.8], [54.4, 38.9], [49.5, 46.6], [46.7, 54.6], [33, 54.8], [22, 61.8], [5, 74.1], [1.1, 91.7], [0, 102], [0, 114]];
const FOOT = 120;

/** Garis lengkung berjarak `inset` satuan dari tepi kartu. */
function arch(inset: number) {
  const k = (300 - inset * 2) / 300;
  const pt = (x: number, y: number) => `${(inset + x * k).toFixed(1)} ${(inset * 1.3 + y * k).toFixed(1)}`;
  const curve = (pts: number[][]) => pts.slice(1).reduce((d, [x, y], i) => d + (i % 2 ? ` ${pt(x, y)}` : ` Q${pt(x, y)}`), "");
  const right = HALF.map(([x, y]) => [300 - x, y]);
  const back = [...HALF].reverse();
  return `M${inset} ${FOOT} L${pt(0, 114)}${curve(back)}${curve(right)} L${300 - inset} ${FOOT}`;
}
const INSET = 6;
const INNER = `${(INSET / 300) * 100}cqw`;

/** Kartu kertas krem berpuncak lengkung gapura, bergaris ganda tembaga & marun. */
export function GateCard({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative isolate ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex flex-col drop-shadow-[0_18px_22px_rgba(20,4,5,0.45)] [container-type:inline-size]">
        <svg viewBox={`0 0 300 ${FOOT}`} className="block w-full shrink-0 overflow-visible" fill="none">
          <path d={arch(0)} fill="#FBF5EA" stroke="#C98B68" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={arch(INSET)} stroke="#9A4A43" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative -mt-px flex-1 bg-[#FBF5EA]">
          <span className="absolute inset-y-0 -inset-x-px border-x-2 border-b-2 border-[#C98B68]" />
          <span className="absolute top-0 border-x border-b border-[#9A4A43]" style={{ left: INNER, right: INNER, bottom: INNER }} />
        </div>
      </div>
      {children}
    </div>
  );
}
