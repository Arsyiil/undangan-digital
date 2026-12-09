/**
 * Menyiapkan lapisan sampul pembuka (public/images/cover/*.webp) dari lukisan terpisah:
 *
 *   node scripts/opening-cover.cjs <backdrop.jpg> <rumah-limas.png> <songket-top.png> <floral-bottom.png> [janur-kiri.png janur-kanan.png] [root]
 *
 * - cover-backdrop: kertas krem bermotif + pegunungan (tanpa alpha).
 * - rumah-limas, songket-top-frame, floral-bottom, janur-left/right: PNG transparan → WebP beralpha.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const args = process.argv.slice(2);
const [backdrop, limas, top, bottom] = args;
const [janurLeft, janurRight] = args.length >= 6 ? args.slice(4, 6) : [];
const rootArg = args.length % 2 === 1 ? args[args.length - 1] : undefined;
const root = rootArg ?? path.join(__dirname, "..");
const outDir = path.join(root, "public/images/cover");

async function out(src, name, width, alpha) {
  const file = path.join(outDir, `${name}.webp`);
  const img = sharp(src).resize({ width, withoutEnlargement: true });
  await (alpha ? img.webp({ quality: 82, alphaQuality: 90, effort: 6 }) : img.removeAlpha().webp({ quality: 80, effort: 6 })).toFile(file);
  const m = await sharp(file).metadata();
  console.log(path.relative(root, file), `${m.width}x${m.height}`, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  await out(backdrop, "cover-backdrop", 1080, false);
  await out(limas, "rumah-limas", 1100, true);
  await out(top, "songket-top-frame", 1800, true);
  await out(bottom, "floral-bottom", 1800, true);
  if (janurLeft) await out(janurLeft, "janur-left", 1080, true);
  if (janurRight) await out(janurRight, "janur-right", 1080, true);
})();
