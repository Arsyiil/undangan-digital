/**
 * Menyiapkan bingkai latar halaman (public/images/page-frames/{cream,white,red}.webp) dari
 * lukisan bingkai 9:16: mahkota kecil di tengah atas dihapus (ditambal dengan bidang polos
 * tepat di bawahnya) karena bingkai dipaku di layar dan teks bergulir di atasnya.
 *
 *   node scripts/page-frames.cjs <krem.jpg> <putih.jpg> <merah.jpg> [root]
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const [cream, white, red, rootArg] = process.argv.slice(2);
const root = rootArg ?? path.join(__dirname, "..");
const outDir = path.join(root, "public/images/page-frames");
const OUT_W = 1080;

/** Kotak mahkota (% gambar) & seberapa jauh ke bawah sumber tambalannya. */
// Mahkota + rumbai gantungnya (lukisan lapis krem/marun/putih bertema bunga tanjung/cempaka/teratai).
const CROWN = { left: 32, top: 4, width: 36, height: 23 };
const SHIFT = 26;

async function frame(src, name) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const box = {
    left: Math.round((CROWN.left / 100) * W),
    top: Math.round((CROWN.top / 100) * H),
    width: Math.round((CROWN.width / 100) * W),
    height: Math.round((CROWN.height / 100) * H),
  };
  const dy = Math.round((SHIFT / 100) * H);
  // Topeng elips lembut: 1 di tengah, memudar ke tepi kotak.
  const mask = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><rect width="100%" height="100%"/><ellipse cx="${box.width / 2}" cy="${box.height / 2}" rx="${box.width * 0.47}" ry="${box.height * 0.47}" fill="#fff"/></svg>`,
    ),
  )
    .blur(Math.max(box.width, box.height) * 0.06)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const out = Buffer.from(data);
  for (let y = 0; y < box.height; y++)
    for (let x = 0; x < box.width; x++) {
      const a = mask[y * box.width + x] / 255;
      if (!a) continue;
      const d = ((box.top + y) * W + box.left + x) * 3;
      const s = ((box.top + y + dy) * W + box.left + x) * 3;
      for (let c = 0; c < 3; c++) out[d + c] = Math.round(data[d + c] * (1 - a) + data[s + c] * a);
    }
  const file = path.join(outDir, `${name}.webp`);
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(OUT_W).webp({ quality: 80 }).toFile(file);
  // Warna bidang tengah, untuk latar halaman sebelum gambar termuat.
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = Math.round(H * 0.45); y < H * 0.55; y += 4)
    for (let x = Math.round(W * 0.4); x < W * 0.6; x += 4) {
      const i = (y * W + x) * 3;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
  const hex = "#" + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("").toUpperCase();
  console.log(name, path.relative(root, file), hex, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  await frame(cream, "cream");
  await frame(white, "white");
  await frame(red, "red");
})();
