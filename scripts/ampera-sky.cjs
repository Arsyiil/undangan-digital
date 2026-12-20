/**
 * Menghapus dedaunan merah muda di tepi atas lukisan Ampera (digantikan daun tropis terpisah).
 *   node scripts/ampera-sky.cjs   → scripts/art/ampera-sky.webp (lalu jalankan ampera-senja.cjs)
 * Bidang di dalam mask diisi warna langit sekitarnya (difusi), lalu diberi butir kertas tipis.
 */
const sharp = require("sharp");
const path = require("path");
const dir = path.join(__dirname, "art/");
// Poligon dalam satuan 1/900 lebar gambar
const POLY = [
  "0,0 450,0 445,45 360,75 290,95 262,200 190,275 150,300 160,480 70,480 66,640 0,640",
  "900,0 450,0 455,45 540,75 620,155 690,170 740,270 750,470 835,480 840,640 900,640",
];
(async () => {
  const src = path.join(__dirname, "art/ampera.webp");
  const { width: W, height: H } = await sharp(src).metadata();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 900 ${(900 * H) / W}"><rect width="900" height="3000" fill="#000"/>${POLY.map((p) => `<polygon points="${p}" fill="#fff"/>`).join("")}</svg>`;
  const S = 10;
  const w = Math.round(W / S), h = Math.round(H / S);
  const rgb = await sharp(src).resize(w, h, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const hole = await sharp(Buffer.from(svg)).resize(w, h, { fit: "fill" }).extractChannel(0).raw().toBuffer();
  let cur = Float32Array.from(rgb);
  const inside = [];
  for (let i = 0; i < w * h; i++) if (hole[i] > 8) { inside.push(i); cur.set([250, 240, 224], i * 3); }
  for (let k = 0; k < 3000; k++)
    for (const i of inside) {
      const x = i % w, y = (i / w) | 0;
      const nb = [x ? i - 1 : i + 1, x < w - 1 ? i + 1 : i - 1, y ? i - w : i + w, y < h - 1 ? i + w : i - w];
      for (let c = 0; c < 3; c++) cur[i * 3 + c] = (cur[nb[0] * 3 + c] + cur[nb[1] * 3 + c] + cur[nb[2] * 3 + c] + cur[nb[3] * 3 + c]) / 4;
    }
  const fill = await sharp(Buffer.from(cur.map(Math.round)), { raw: { width: w, height: h, channels: 3 } }).resize(W, H, { fit: "fill", kernel: "cubic" }).blur(6).removeAlpha().raw().toBuffer();
  const mask = await sharp(Buffer.from(svg)).resize(W, H, { fit: "fill" }).blur(9).extractChannel(0).raw().toBuffer();
  const base = await sharp(src).removeAlpha().raw().toBuffer();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 5;
  for (let i = 0; i < W * H; i++) {
    const a = mask[i] / 255;
    if (!a) continue;
    const n = rnd();
    for (let c = 0; c < 3; c++) base[i * 3 + c] = Math.max(0, Math.min(255, base[i * 3 + c] * (1 - a) + (fill[i * 3 + c] + n) * a));
  }
  const r = await sharp(base, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(dir + "ampera-sky.webp");
  console.log(r.width, r.height, r.size);
})();
