/* eslint-disable @next/next/no-img-element -- ilustrasi statis berlapis; posisi lapisan harus persis sama dengan gambar dasar */
import type { CSSProperties } from "react";
import { LIMAS, LIMAS_FLOWERS } from "@/config/limasFlowers";

/**
 * Ilustrasi rumah limas dengan rumpun bunga di kiri & kanan yang bergoyang pelan tertiup angin.
 * Bunga adalah potongan dari gambar yang sama (lihat src/config/limasFlowers.ts), diletakkan
 * persis di atasnya lalu diayun dari pangkal batangnya dengan animasi CSS `transform` (GPU).
 *
 * Elemen ini mengisi induknya; induk yang menentukan ukuran & rasio (895:1200).
 */
export function LimasArt({ alt = "", className = "" }: { alt?: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <img src={LIMAS.src} alt={alt} draggable={false} className="absolute inset-0 size-full" />
      {LIMAS_FLOWERS.map((f) => (
        <img
          key={f.src}
          src={f.src}
          alt=""
          aria-hidden
          draggable={false}
          className="limas-sway absolute max-w-none"
          style={
            {
              left: `${f.box.left}%`,
              top: `${f.box.top}%`,
              width: `${f.box.width}%`,
              height: `${f.box.height}%`,
              transformOrigin: f.origin,
              "--sway": `${f.sway}deg`,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * LimasArt yang menutupi induknya seperti `object-fit: cover` (terpusat, terpotong di sisi yang
 * berlebih). Induk harus berukuran pasti (mis. `absolute inset-0` atau ber-`aspect-ratio`).
 */
export function LimasArtCover({ alt = "", className = "" }: { alt?: string; className?: string }) {
  return (
    <div className={`overflow-hidden [container-type:size] ${className}`}>
      <LimasArt
        alt={alt}
        className="absolute top-1/2 left-1/2 aspect-[895/1200] w-[max(100cqw,calc(100cqh*895/1200))] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
