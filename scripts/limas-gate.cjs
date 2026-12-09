/**
 * Menyiapkan lukisan sampul rumah limas (public/images/limas-gate/):
 *   base.webp   — lukisan utuh (dipangkas dari tepi kanan yang cacat, diperkecil)
 *   holes.png   — topeng dasar: hitam di inti tiap lapisan (dipakai saat lapisan "terbang masuk",
 *                 agar salinan ornamen di lukisan dasar tidak tampak dobel)
 *   <id>.webp   — lapisan ornamen (dedaunan, semak merah, kipas palem, bunga) dengan tepi lembut
 * lalu mencetak kotak & titik putar tiap lapisan untuk src/config/limasGate.ts.
 *
 *   node scripts/limas-gate.cjs <gambar-sumber> [root] [--preview file.png]
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const [srcArg, rootArg] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const previewIdx = process.argv.indexOf("--preview");
const preview = previewIdx > 0 ? process.argv[previewIdx + 1] : null;
const root = rootArg ?? path.join(__dirname, "..");
const outDir = path.join(root, "public/images/limas-gate");

/** Pangkas: buang tepi kanan di luar bingkai merah (ada goresan cacat di sana). */
const CROP = { left: 0, top: 0, width: 1456, height: 2618 };
const OUT_W = 1080;
/** Lebar tepi lembut lapisan (% lebar gambar). */
const FEATHER = 1.1;

const mirror = (pts) => pts.map(([x, y]) => [100 - x, y]);

/** Poligon dalam % lebar/tinggi gambar. Sisi dalam tiap poligon jatuh di langit/kertas. */
const LAYERS = [
  { id: "foliage-tl", pivot: [3, 2], pts: [[0, 0], [12, 0], [12, 4.4], [41, 4.4], [41, 11], [33, 18], [22, 25], [12, 31], [0, 33]] },
  { id: "column-l", pivot: [0, 44], pts: [[0, 29], [13, 29], [20, 35], [23, 45], [21, 55], [13, 60], [0, 61]] },
  { id: "bush-l", pivot: [2, 80], pts: [[0, 56.5], [8, 55.5], [16, 58.5], [20, 64], [20.5, 73], [17, 80], [8, 83], [0, 83]] },
  { id: "fan-l", pivot: [19, 95], pts: [[1, 81], [7, 76.5], [18, 75.5], [30, 77.5], [35, 83], [34, 91], [27, 97], [14, 99], [3, 98]] },
  { id: "bed", hole: false, pivot: [50, 100], pts: [[30, 80], [38, 76.5], [50, 75.8], [62, 76.5], [70, 80], [72, 90], [72, 100], [28, 100], [28, 90]] },
];
for (const l of [...LAYERS]) {
  if (!l.id.endsWith("-l") && !l.id.endsWith("-tl")) continue;
  LAYERS.push({ id: l.id.replace(/-t?l$/, (m) => (m === "-tl" ? "-tr" : "-r")), pivot: [100 - l.pivot[0], l.pivot[1]], pts: mirror(l.pts) });
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const { data: rgb, info } = await sharp(srcArg).extract(CROP).resize(OUT_W).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const raw = { raw: { width: W, height: H, channels: 3 } };
  await sharp(rgb, raw).webp({ quality: 84 }).toFile(path.join(outDir, "base.webp"));

  const holes = Buffer.alloc(W * H, 255);
  const out = [];
  const blur = (FEATHER / 100) * W;
  for (const l of LAYERS) {
    const poly = l.pts.map(([x, y]) => `${((x / 100) * W).toFixed(1)},${((y / 100) * H).toFixed(1)}`).join(" ");
    const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon points="${poly}" fill="#fff"/></svg>`))
      .blur(blur / 2)
      .extractChannel(0)
      .raw()
      .toBuffer();
    // Kotak lapisan = batas topeng yang tidak nol.
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (mask[y * W + x] > 2) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    const rgba = Buffer.alloc(bw * bh * 4);
    for (let y = 0; y < bh; y++)
      for (let x = 0; x < bw; x++) {
        const s = (y + y0) * W + (x + x0), d = (y * bw + x) * 4;
        rgba[d] = rgb[s * 3];
        rgba[d + 1] = rgb[s * 3 + 1];
        rgba[d + 2] = rgb[s * 3 + 2];
        rgba[d + 3] = mask[s];
        if (l.hole !== false && mask[s] > 250) holes[s] = 0;
      }
    await sharp(rgba, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(path.join(outDir, `${l.id}.webp`));
    const pct = (v, t) => +((v / t) * 100).toFixed(2);
    out.push({
      id: l.id,
      box: { left: pct(x0, W), top: pct(y0, H), width: pct(bw, W), height: pct(bh, H) },
      origin: `${pct((l.pivot[0] / 100) * W - x0, bw)}% ${pct((l.pivot[1] / 100) * H - y0, bh)}%`,
    });
  }
  await sharp(holes, { raw: { width: W, height: H, channels: 1 } }).blur(1.2).png().toFile(path.join(outDir, "holes.png"));
  console.log(JSON.stringify({ w: W, h: H, layers: out }, null, 1));

  if (preview) {
    const lines = LAYERS.map((l) => `<polygon points="${l.pts.map(([x, y]) => `${(x / 100) * W},${(y / 100) * H}`).join(" ")}" fill="rgba(0,255,255,0.18)" stroke="#0ff" stroke-width="3"/>`).join("");
    const marked = await sharp(rgb, raw)
      .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${lines}</svg>`) }])
      .png()
      .toBuffer();
    await sharp(marked).resize(540).toFile(preview);
  }
})();
