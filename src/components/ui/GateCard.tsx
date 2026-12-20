import type { CSSProperties, ReactNode } from "react";
import { asset } from "@/lib/asset";

/** Separuh puncak bergelombang (pucuk, dua lekuk, bahu) untuk kartu selebar 300 satuan: titik awal, lalu pasangan kendali-ujung. */
const HALF = [[150, 0], [138.2, 11.3], [116.5, 18.3], [85.8, 23.5], [70.5, 30.9], [54, 38.8], [48.8, 51.8], [27, 51.8], [19.6, 71.4], [0.9, 72.3], [0, 91.9]];
const FOOT = 98;
const INSET = 6;

/** Garis puncak berjarak `inset` satuan dari tepi kartu. */
function arch(inset: number) {
  const k = (300 - inset * 2) / 300;
  const pt = (x: number, y: number) => `${(inset + x * k).toFixed(1)} ${(inset * 1.3 + y * k).toFixed(1)}`;
  const curve = (pts: number[][]) => pts.slice(1).reduce((d, [x, y], i) => d + (i % 2 ? ` ${pt(x, y)}` : ` Q${pt(x, y)}`), "");
  const right = HALF.map(([x, y]) => [300 - x, y]);
  return `M${inset} ${FOOT} L${pt(0, 91.9)}${curve([...HALF].reverse())}${curve(right)} L${300 - inset} ${FOOT}`;
}

const cqw = (units: number) => `${(units / 3).toFixed(3)}cqw`;
const shape = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 ${FOOT}' preserveAspectRatio='none'><path d='${arch(0)}Z'/></svg>`)}")`;
/** Kaca marun dipotong mengikuti puncak; badan kartunya persegi penuh. */
const GLASS: CSSProperties = {
  maskImage: `${shape}, linear-gradient(#000, #000)`,
  maskSize: `100% ${cqw(FOOT)}, 100% calc(100% - ${cqw(FOOT)} + 1px)`,
  maskPosition: "top, bottom",
  maskRepeat: "no-repeat",
};

/** Kartu kaca marun berpuncak gapura, bergaris ganda emas dengan sulur di kedua sudut bawah. */
export function GateCard({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative isolate ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [container-type:inline-size]">
        <div className="gate-glass absolute inset-0 rounded-b-[14px]" style={GLASS} />
        <div className="absolute inset-0 flex flex-col">
          <svg viewBox={`0 0 300 ${FOOT}`} className="block w-full shrink-0 overflow-visible" fill="none" stroke="#C9A55A">
            <path d={arch(0)} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path d={arch(INSET)} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative -mt-px flex-1">
            <span className="absolute inset-y-0 -inset-x-px rounded-b-[14px] border-x-2 border-b-2 border-[#C9A55A]" />
            <span className="absolute top-0 rounded-b-[9px] border-x border-b border-[#C9A55A]" style={{ left: cqw(INSET), right: cqw(INSET), bottom: cqw(INSET) }} />
            {["left", "right"].map((side) => (
              <span
                key={side}
                className="absolute h-[27px] w-[26px] bg-contain bg-no-repeat"
                style={{
                  [side]: `calc(${cqw(INSET)} + 3px)`,
                  bottom: `calc(${cqw(INSET)} + 3px)`,
                  transform: side === "right" ? "scaleX(-1)" : undefined,
                  backgroundImage: `url("${asset("/images/page-frames/gold-sprig.webp?v=1")}")`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
