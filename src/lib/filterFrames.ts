/**
 * Bingkai, nuansa warna & kilau Wedding Filter (dua bingkai emas Ampera & Songket).
 * Semua digambar dalam satuan Story 1080×1920; kanvas pratinjau cukup diskalakan.
 */
export const STORY = { w: 1080, h: 1920 } as const;
const { w: W, h: H } = STORY;
const MID = W / 2;

/** Gambarnya dibuat oleh scripts/filter-frames.cjs. */
export const FRAMES = [
  { id: "ampera", label: "Ampera", src: "/filter/frame-ampera.webp?v=1" },
  { id: "songket", label: "Songket", src: "/filter/frame-songket.webp?v=1" },
] as const;
export type FrameId = (typeof FRAMES)[number]["id"];

export const TONES = [
  { id: "normal", label: "Normal" },
  { id: "senja", label: "Senja Hangat" },
  { id: "vintage", label: "Vintage" },
] as const;
export type ToneId = (typeof TONES)[number]["id"];

export type Fonts = { serif: string; sans: string };
type Ctx = CanvasRenderingContext2D;

export function newCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("kanvas tidak tersedia");
  return { canvas, ctx };
}

/* ---------- Nuansa warna ---------- */

/** Memakai mode campur, bukan ctx.filter, karena Safari iPhone lama tidak mendukung ctx.filter. */
export function drawTone(ctx: Ctx, tone: ToneId) {
  const wash = (mode: GlobalCompositeOperation, color: string) => {
    ctx.globalCompositeOperation = mode;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  };
  ctx.save();
  if (tone === "senja") {
    wash("soft-light", "rgba(226,142,62,.5)");
    wash("source-over", "rgba(218,152,74,.13)");
  } else if (tone === "vintage") {
    wash("saturation", "rgba(128,128,128,.45)");
    wash("color", "rgba(150,108,68,.28)");
    wash("source-over", "rgba(104,66,58,.16)");
  }
  ctx.restore();
}

/* ---------- Latar studio ---------- */

function diamond(ctx: Ctx, x: number, y: number, rx: number, ry: number) {
  ctx.moveTo(x, y - ry);
  ctx.lineTo(x + rx, y);
  ctx.lineTo(x, y + ry);
  ctx.lineTo(x - rx, y);
  ctx.closePath();
}

export function drawStudio(ctx: Ctx, t: number, fonts: Fonts | null) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.7);
  const glow = ctx.createRadialGradient(MID, H * (0.38 + pulse * 0.05), 80, MID, H / 2, H * 0.75);
  glow.addColorStop(0, "#7A1F26");
  glow.addColorStop(0.5, "#4A0E12");
  glow.addColorStop(1, "#1A0406");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(230,198,135,.07)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = 0; y <= H + 120; y += 120) for (let x = 0; x <= W + 120; x += 120) diamond(ctx, x, y, 46, 46);
  ctx.stroke();
  if (!fonts) return;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(244,236,225,.5)";
  ctx.font = `500 44px ${fonts.serif}`;
  ctx.fillText("Latar Studio Marun", MID, H * 0.47);
  ctx.font = `400 30px ${fonts.sans}`;
  ctx.fillText("Unggah foto atau aktifkan kamera Anda", MID, H * 0.5);
}

/* ---------- Kilau emas ---------- */

/** Letak debu dihitung dari waktu, jadi foto hasil sama persis dengan yang terlihat di layar. */
const DUST = Array.from({ length: 38 }, (_, i) => {
  const rnd = (n: number) => {
    const v = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: rnd(1) * W, y: rnd(2) * H, r: 5 + rnd(3) * 11, fall: 42 + rnd(4) * 108, drift: (rnd(5) - 0.5) * 48, phase: rnd(6) * 6.28, alpha: 0.35 + rnd(7) * 0.6 };
});
let mote: HTMLCanvasElement | null = null;

export function drawSparkles(ctx: Ctx, t: number) {
  if (!mote) {
    const { canvas, ctx: m } = newCanvas(64, 64);
    const glow = m.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "rgba(255,244,210,1)");
    glow.addColorStop(0.45, "rgba(230,198,135,.6)");
    glow.addColorStop(1, "rgba(201,169,110,0)");
    m.fillStyle = glow;
    m.fillRect(0, 0, 64, 64);
    mote = canvas;
  }
  const wrap = (v: number, size: number) => ((((v + 20) % (size + 40)) + size + 40) % (size + 40)) - 20;
  ctx.save();
  for (const d of DUST) {
    ctx.globalAlpha = d.alpha * (0.55 + 0.45 * Math.sin(t * 3.2 + d.phase));
    ctx.drawImage(mote, wrap(d.x + d.drift * t + Math.sin(t * 1.2 + d.phase) * 22, W) - d.r, wrap(d.y + d.fall * t, H) - d.r, d.r * 2, d.r * 2);
  }
  ctx.restore();
}

/* ---------- Bingkai ---------- */

/** Gambar bingkai di atas rona marun tipis di bawah, supaya nama & tanggal terbaca di foto terang. */
export function drawFrame(ctx: Ctx, art: HTMLImageElement) {
  const shade = ctx.createLinearGradient(0, H * 0.7, 0, H);
  shade.addColorStop(0, "rgba(43,7,9,0)");
  shade.addColorStop(0.55, "rgba(43,7,9,.42)");
  shade.addColorStop(1, "rgba(43,7,9,.72)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, H * 0.7, W, H * 0.3);
  ctx.drawImage(art, 0, 0, W, H);
}
