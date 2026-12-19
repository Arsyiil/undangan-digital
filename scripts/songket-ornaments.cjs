/**
 * Menyiapkan ornamen songket milik klien (PNG transparan 1024×1024) ke public/ornaments/songket.
 *   node scripts/songket-ornaments.cjs <folder sumber>
 * Folder sumber berisi: pendopo.png, cartouche.png, tumpal.png.
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const src = process.argv[2];
const out = path.join(__dirname, "../public/ornaments/songket");
fs.mkdirSync(out, { recursive: true });
const read = (n) => sharp(path.join(src, `${n}.png`)).ensureAlpha();
const webp = { quality: 88, alphaQuality: 95 };

(async () => {
  // Dipotong rapat ke gambarnya agar posisinya mudah diatur.
  for (const n of ["pendopo", "cartouche", "tumpal"]) {
    const { info } = await read(n).trim({ threshold: 8 }).webp(webp).toFile(path.join(out, `${n}.webp`)).then((info) => ({ info }));
    console.log(n, info.width, info.height);
  }

  // Bentuk lubang pendopo (untuk memotong foto): isi bidang transparan dari tengah, lalu
  // lebarkan 3px ke balik ukiran agar tidak ada celah.
  const trimmed = await read("pendopo").trim({ threshold: 8 }).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = trimmed.info;
  const open = (i) => trimmed.data[i * 4 + 3] < 128;
  const hole = Buffer.alloc(w * h);
  const stack = [Math.round(h * 0.7) * w + Math.round(w / 2)];
  while (stack.length) {
    const i = stack.pop();
    if (hole[i] || !open(i)) continue;
    hole[i] = 255;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  const grown = await sharp(hole, { raw: { width: w, height: h, channels: 1 } }).dilate(3).toColourspace("b-w").raw().toBuffer();
  let [x0, y0, x1, y1] = [w, h, 0, 0];
  grown.forEach((v, i) => {
    if (v < 128) return;
    const x = i % w;
    const y = (i / w) | 0;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  });
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const alpha = await sharp(grown, { raw: { width: w, height: h, channels: 1 } }).extract(box).toColourspace("b-w").raw().toBuffer();
  const rgba = Buffer.alloc(box.width * box.height * 4, 255);
  alpha.forEach((v, i) => (rgba[i * 4 + 3] = v));
  await sharp(rgba, { raw: { width: box.width, height: box.height, channels: 4 } }).png({ palette: true }).toFile(path.join(out, "pendopo-hole.png"));
  const pct = (v, t) => +((v / t) * 100).toFixed(2);
  console.log("hole", { left: pct(x0, w), top: pct(y0, h), width: pct(box.width, w), height: pct(box.height, h) });
})();
