import type { ReactNode } from "react";

const CLOTH = "#641A1E";
/** Ukuran gambar; pil setinggi penuh dengan jari-jari H/2. */
const W = 250;
const H = 54;
const MID = H / 2;

/** Seperempat kiri-atas: garis dalam yang berakhir menjadi gulungan sulur di ujung pil. */
function Scroll() {
  return (
    <g strokeLinecap="round">
      <path d={`M${W / 2} 4H27A23 23 0 0 0 4.35 23C4.5 26.4 8.6 26.6 8.8 24.1C8.9 22.4 6.7 22.1 6.8 23.7`} strokeWidth="0.8" />
      <path d="M4.9 21.4C6 18.9 10 18.8 10.2 16.7C10.3 15.1 8.2 14.9 8.2 16.4" strokeWidth="0.8" />
      <path d="M5.4 20.9C6.2 19.9 7.6 19.6 8.7 20.4" strokeWidth="0.8" />
    </g>
  );
}

/** Ujung kiri pil: gulungan atas & bawah, dipisah dua permata kecil. */
function End() {
  return (
    <>
      <Scroll />
      <g transform={`matrix(1 0 0 -1 0 ${H})`}>
        <Scroll />
      </g>
      <path d={`M2.6 ${MID}l1.5-1.7l1.5 1.7l-1.5 1.7zM8.4 ${MID}l1.8-1.6l1.8 1.6l-1.8 1.6z`} fill="url(#cover-gold)" stroke="none" />
    </>
  );
}

/** Segel lilin bergerigi halus di tengah amplop. */
const SEAL = Array.from({ length: 32 }, (_, i) => {
  const r = 2.35 + 0.16 * Math.cos((i * Math.PI) / 2);
  const a = (i * Math.PI) / 16;
  return `${(42.5 + Math.sin(a) * r).toFixed(2)} ${(28.2 - Math.cos(a) * r).toFixed(2)}`;
}).join("L");

/** Tombol "Buka Undangan" di sampul: pil marun bergaris ganda emas dengan sulur & amplop bersegel. */
export function CoverButton({
  children,
  onClick,
  ariaLabel,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`relative block aspect-[250/54] w-full max-w-[260px] rounded-full transition-[filter,translate] duration-200 [container-type:inline-size] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#641A1E] active:translate-y-px active:brightness-95 ${className}`}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden fill="none" stroke="url(#cover-gold)" className="absolute inset-0 size-full overflow-visible drop-shadow-[0_2px_3px_rgba(60,15,12,0.3)]">
        <defs>
          <linearGradient id="cover-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
            <stop offset="0" stopColor="#C2933F" />
            <stop offset="0.25" stopColor="#D9AE5C" />
            <stop offset="0.5" stopColor="#EBCB80" />
            <stop offset="0.75" stopColor="#D0A24E" />
            <stop offset="1" stopColor="#C2933F" />
          </linearGradient>
        </defs>
        <rect x="0.7" y="0.7" width={W - 1.4} height={H - 1.4} rx={MID - 0.7} fill={CLOTH} strokeWidth="1.4" />
        <End />
        <g transform={`matrix(-1 0 0 1 ${W} 0)`}>
          <End />
        </g>
        <g strokeWidth="1.15" strokeLinejoin="round">
          <rect x="29.2" y="18" width="26.6" height="18.4" rx="1.8" />
          <path d="M29.8 18.6L42.5 29L55.2 18.6M29.8 35.8L38.8 26.2M55.2 35.8L46.2 26.2" />
          <path d={`M${SEAL}Z`} fill="url(#cover-gold)" stroke="none" />
        </g>
      </svg>
      <span className="absolute inset-y-0 left-[26%] right-[11%] grid place-items-center pb-[0.5cqw] font-sans text-[8.7cqw] leading-none font-normal whitespace-nowrap text-[#FCEBDD]">{children}</span>
    </button>
  );
}
