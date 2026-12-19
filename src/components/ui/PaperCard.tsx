import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";

/** Jari-jari sudut cekung kertas (px). */
const NOTCH = 14;
const corner = (at: string) => `radial-gradient(circle at ${at}, transparent ${NOTCH}px, #000 ${NOTCH + 0.5}px)`;
/** Keempat sudut digigit seperempat lingkaran, seperti kartu undangan cetak. */
const NOTCHED = ["0 0", "100% 0", "0 100%", "100% 100%"].map(corner).join(", ");

/** Garis emas bersudut cekung yang sepusat dengan tepi kertas; sudutnya tidak ikut melar. */
const LINE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' fill='none' stroke='#B08A45'><path d='M13 .5H35A12.5 12.5 0 0 0 47.5 13V35A12.5 12.5 0 0 0 35 47.5H13A12.5 12.5 0 0 0 .5 35V13A12.5 12.5 0 0 0 13 .5Z'/></svg>`,
)}")`;

const paper: CSSProperties = {
  backgroundColor: "#FBF6EC",
  backgroundImage: `linear-gradient(rgba(251,246,236,0.72), rgba(251,246,236,0.72)), url("${asset("/images/damask-cream.webp")}")`,
  backgroundSize: "auto, 180px",
  WebkitMaskImage: NOTCHED,
  maskImage: NOTCHED,
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
};

/** Latar kertas krem untuk kartu; taruh di dalam induk `relative`/`absolute`, di belakang isinya. */
export function PaperCard() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 drop-shadow-[0_3px_6px_rgba(70,35,15,0.28)]">
      <div className="absolute inset-0" style={paper} />
      <div
        className="absolute inset-[5px] border-[16px] border-transparent"
        style={{ borderImage: `${LINE} 16 / 16px stretch` }}
      />
    </div>
  );
}
