import type { ReactNode } from "react";

const CLOTH = "#7B1B20";
const THREAD = "#D9B66C";

/** Ukuran gambar; kain 232×44 di tengah, rumbai 9px di tiap ujung. */
const W = 250;
const H = 48;
const TOP = 6;
const ROWS = 4;
const STEP = (H - TOP * 2) / ROWS;
const rows = Array.from({ length: ROWS }, (_, i) => TOP + STEP * i);
/** Panjang benang rumbai sengaja tidak seragam, seperti ujung kain tenun. */
const FRINGE = [7, 8.5, 6.5, 8, 7.5, 9, 7, 8, 6.5, 8.5, 7.5, 8, 7, 8.5];

/** Satu ujung selendang (kiri): rumbai, garis tenun, lalu sebaris pucuk rebung. */
function ClothEnd() {
  return (
    <>
      {FRINGE.map((len, i) => {
        const y = 4 + (i * (H - 8)) / (FRINGE.length - 1);
        return <path key={i} d={`M9 ${y}L${9 - len} ${y + (i % 3) * 0.5 - 0.5}`} stroke={i % 2 ? THREAD : CLOTH} strokeWidth="1.1" />;
      })}
      <path d={`M12 ${TOP}V${H - TOP}M14.5 ${TOP}V${H - TOP}`} stroke={THREAD} strokeWidth="0.8" />
      {rows.map((y) => {
        const mid = y + STEP / 2;
        return (
          <g key={y}>
            <path d={`M16.5 ${y + 0.4}L33 ${mid}L16.5 ${y + STEP - 0.4}Z`} fill={THREAD} />
            <path d={`M18.4 ${mid}l2.2 -1.9l2.8 1.9l-2.8 1.9z`} fill={CLOTH} />
          </g>
        );
      })}
      {rows.slice(1).map((y) => (
        <path key={y} d={`M30 ${y}l2.6 -2.2l2.6 2.2l-2.6 2.2z`} fill={THREAD} />
      ))}
    </>
  );
}

/**
 * Tombol berbentuk sehelai selendang songket: kain marun polos dengan pucuk rebung emas di
 * kedua ujung dan rumbai benang, senada dengan pita songket di atas sampul.
 */
export function SongketButton({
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
      className={`relative grid aspect-[250/48] w-full max-w-[250px] place-items-center transition-[filter,translate] duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B1B20] active:translate-y-px active:brightness-95 ${className}`}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full overflow-visible drop-shadow-[0_1px_1.5px_rgba(60,15,12,0.35)]">
        <rect x="9" y="2" width={W - 18} height={H - 4} fill={CLOTH} />
        <path d={`M9 4.2H${W - 9}M9 ${H - 4.2}H${W - 9}`} stroke={THREAD} strokeWidth="0.8" />
        <ClothEnd />
        <g transform={`matrix(-1 0 0 1 ${W} 0)`}>
          <ClothEnd />
        </g>
      </svg>
      <span className="relative font-display text-[19px] leading-none font-semibold tracking-[0.01em] text-[#F8EBD0]">{children}</span>
    </button>
  );
}
