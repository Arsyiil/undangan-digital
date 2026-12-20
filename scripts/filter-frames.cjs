/**
 * Menyiapkan bingkai Wedding Filter: scripts/art/filter-*.png → public/filter/frame-*.webp (1080×1920).
 * Bayangan marun tipis ditanam di belakang garis emas agar tetap terbaca di atas foto yang terang.
 * Jalankan: node scripts/filter-frames.cjs
 */
const path = require("node:path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const size = { width: 1080, height: 1920 };

(async () => {
  for (const name of ["ampera", "songket"]) {
    const art = await sharp(path.join(root, "scripts/art", `filter-${name}.png`)).resize({ ...size, fit: "fill", kernel: "lanczos3" }).sharpen({ sigma: 0.8 }).png().toBuffer();
    const alpha = await sharp(art).extractChannel("alpha").blur(7).linear(0.9, 0).raw().toBuffer();
    const shadow = await sharp({ create: { ...size, channels: 3, background: "#1E0507" } }).joinChannel(alpha, { raw: { ...size, channels: 1 } }).png().toBuffer();
    const out = path.join(root, "public/filter", `frame-${name}.webp`);
    const info = await sharp(shadow).composite([{ input: art }]).webp({ quality: 90, alphaQuality: 95 }).toFile(out);
    console.log(path.relative(root, out), info.width, info.height, info.size);
  }
})();
