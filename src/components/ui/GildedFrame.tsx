import type { CSSProperties, ReactNode } from "react";

/**
 * Bingkai foto emas buatan kode (bukan gambar ornamen): bezel emas mengilap bergradasi,
 * garis gelap tipis di dalamnya, lalu garis rambut terang di atas foto — seperti bingkai
 * cermin keraton yang ramping. Kilau emas (.frame-glint) sesekali menyapu bezelnya.
 *  - shape "arch": puncak melengkung penuh seperti jendela Rumah Limas
 *  - shape "rect": persegi bersudut lembut dengan paku permata emas di keempat sudut
 */
export const GOLD =
  "linear-gradient(135deg, #8a6424 0%, #f6e2a4 18%, #b98b3c 34%, #fff3cc 50%, #a97c31 66%, #f0d38c 82%, #7d5a1f 100%)";

export function GildedFrame({
  shape = "arch",
  className = "",
  style,
  children,
}: {
  shape?: "arch" | "rect";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const r = shape === "arch" ? ["rounded-t-[999px] rounded-b-[1.4rem]", "rounded-t-[999px] rounded-b-[1.1rem]", "rounded-t-[999px] rounded-b-[0.9rem]"] : ["rounded-[1.6rem]", "rounded-[1.25rem]", "rounded-[1rem]"];

  return (
    <div
      className={`relative p-[6px] shadow-[0_18px_36px_-14px_rgba(40,12,8,0.55),0_2px_0_rgba(255,244,210,0.6)_inset] ${r[0]} ${className}`}
      style={{ background: GOLD, ...style }}
    >
      {/* kilau emas di bezel */}
      <span aria-hidden className={`frame-glint pointer-events-none absolute inset-0 ${r[0]}`} />
      <div className={`relative size-full bg-[#3b1411] p-[2px] ${r[1]}`}>
        <div className={`relative size-full overflow-hidden ${r[2]}`}>
          {children}
          {/* garis rambut terang di dalam foto */}
          <span aria-hidden className={`pointer-events-none absolute inset-[7px] z-[2] border border-[rgba(255,241,205,0.55)] ${r[2]}`} />
        </div>
      </div>
      {shape === "rect" &&
        ["-top-[7px] -left-[7px]", "-top-[7px] -right-[7px]", "-bottom-[7px] -left-[7px]", "-bottom-[7px] -right-[7px]"].map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={`absolute ${pos} size-[18px] rotate-45 rounded-[3px] border border-[#7d5a1f]/60 shadow-[0_2px_4px_rgba(40,12,8,0.4)]`}
            style={{ background: GOLD }}
          />
        ))}
    </div>
  );
}
