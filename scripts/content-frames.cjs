/**
 * Menyiapkan bingkai isi undangan (public/images/page-frames) dari dua lukisan 9:16.
 *   node scripts/content-frames.cjs <bingkai-bunga.jpg> <gapura-senja.jpg>
 *
 * - floral.webp : garis & bunganya saja (kertas jadi transparan), dipakai sebagai border-image
 *   sembilan potong. Irisan atas/bawah dipilih di titik kisi yang sefase agar sisi kiri-kanan
 *   bisa diulang tanpa patahan; angkanya dicetak untuk CreamPage.tsx.
 * - gapura.webp : lukisan utuh, dipakai sebagai border-image tiga potong (atas, air, bawah).
 */
const sharp = require("sharp");
const path = require("path");

const [, , floral, gapura] = process.argv;
const out = path.join(__dirname, "../public/images/page-frames");
const W = 1170;
const PAPER = [250, 246, 236];

(async () => {
  const i = await sharp(gapura).resize({ width: W }).webp({ quality: 80 }).toFile(path.join(out, "gapura.webp"));
  console.log("gapura", i.width, i.height, i.size);

  // Paruh kanan = cerminan paruh kiri, supaya kisi kedua sisinya sefase.
  const base = await sharp(floral).resize({ width: W }).removeAlpha().png().toBuffer();
  const { height: H } = await sharp(base).metadata();
  const half = await sharp(base).extract({ left: 0, top: 0, width: W / 2, height: H }).flop().png().toBuffer();
  const { data, info } = await sharp(base).composite([{ input: half, left: W / 2, top: 0 }]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // Warna kertas setempat: nilai paling terang di sekitar tiap titik, lalu dihaluskan.
  const s = 8;
  const sw = Math.ceil(w / s);
  const sh = Math.ceil(h / s);
  const R = 6;
  const local = Buffer.alloc(sw * sh * 3);
  const bright = new Uint8Array(sw * sh * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 3; c++) {
        const k = (((y / s) | 0) * sw + ((x / s) | 0)) * 3 + c;
        bright[k] = Math.max(bright[k], data[(y * w + x) * 3 + c]);
      }
  for (let y = 0; y < sh; y++)
    for (let x = 0; x < sw; x++)
      for (let c = 0; c < 3; c++) {
        let m = 0;
        for (let dy = -R; dy <= R; dy++)
          for (let dx = -R; dx <= R; dx++) {
            const yy = Math.min(sh - 1, Math.max(0, y + dy));
            const xx = Math.min(sw - 1, Math.max(0, x + dx));
            m = Math.max(m, bright[(yy * sw + xx) * 3 + c]);
          }
        local[(y * sw + x) * 3 + c] = m;
      }
  const paper = await sharp(local, { raw: { width: sw, height: sh, channels: 3 } }).blur(5).resize(w, h, { fit: "fill", kernel: "cubic" }).removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    const r = [0, 1, 2].map((c) => Math.min(1, data[p * 3 + c] / paper[p * 3 + c]));
    const a = 1 - Math.min(...r);
    const keep = Math.min(1, Math.max(0, (a - 0.17) / 0.1)); // noda cat air yang tipis dibuang
    if (a > 0) for (let c = 0; c < 3; c++) rgba[p * 4 + c] = Math.max(0, Math.min(255, (PAPER[c] * (r[c] - 1 + a)) / a));
    rgba[p * 4 + 3] = Math.round(255 * a * keep);
  }
  const f = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 72, alphaQuality: 70 }).toFile(path.join(out, "floral.webp"));
  console.log("floral", f.width, f.height, f.size);

  // Irisan sefase: baris di sekitar `t` dan `b` harus serupa pada kisi kiri.
  const cols = [...Array(30).keys()].map((k) => 56 + k);
  const N = 14;
  let best = [1e12];
  for (let t = Math.round(h * 0.303); t < h * 0.32; t++)
    for (let b = Math.round(h * 0.55); b < h * 0.695; b++) {
      let e = 0;
      for (let d = -N; d < N; d++) for (const x of cols) e += (data[((t + d) * w + x) * 3 + 1] - data[((b + d) * w + x) * 3 + 1]) ** 2;
      if (e < best[0]) best = [e, t, b];
    }
  console.log("irisan floral: atas", best[1], "bawah", h - best[2], "galat", Math.round(Math.sqrt(best[0] / (2 * N * cols.length))));
})();
