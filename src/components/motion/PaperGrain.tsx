/** Lapisan suasana kertas hangat sangat halus (tanpa filter SVG berat saat scroll). */
export function PaperGrain() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45]"
      style={{
        background:
          "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 62%, rgba(61, 43, 31, 0.035) 100%)",
      }}
    />
  );
}
