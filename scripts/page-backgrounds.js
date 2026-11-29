/**
 * Latar halaman dari gambar klien:
 *  - damask-cream.webp  : ubin damask gading (halaman krem), mulus berulang
 *  - songket-red.webp   : ubin songket merah marun (halaman merah), mulus berulang
 *  - damask-white.webp  : damask yang sama dalam putih mutiara (halaman putih); motifnya
 *                         diturunkan dari ubin gading: selisih tiap piksel dari warna dasar
 *                         gading dipakai sebagai bayangan abu-hangat tipis di atas putih
 *  - songket-divider.webp: pita ukir emas + lengkung songket untuk peralihan krem → merah.
 *    Warna rata krem & marun dibuang (jadi transparan) sehingga yang tersisa hanya ukiran
 *    emasnya, menumpang di atas tekstur asli kedua halaman.
 * Pakai: node scripts/page-backgrounds.js <folder-sumber>  (24.png, 25.png, 26.png)
 */
const path = require("path");
const sharp = require("sharp");
const SRC = process.argv[2];
const OUT = path.join(__dirname, "..", "public", "images");

const CREAM = [248, 235, 212];
const MAROON = [110, 41, 30];
const dist = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);

(async () => {
  for (const [f, name] of [["24.png", "damask-cream"], ["25.png", "songket-red"]]) {
    const r = await sharp(path.join(SRC, f)).resize(640, 640).webp({ quality: 78, effort: 6 }).toFile(path.join(OUT, `${name}.webp`));
    console.log(name, Math.round(r.size / 1024), "KB");
  }

  {
    const { data, info } = await sharp(path.join(SRC, "24.png")).resize(640, 640).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.alloc(data.length);
    const TINT = [226, 214, 196]; // warna motif paling pekat (abu-gading hangat)
    for (let i = 0; i < data.length; i += 3) {
      // seberapa jauh piksel ini lebih gelap dari dasar gading (0 = dasar, 1 = motif terpekat)
      const t = Math.max(0, Math.min(1, (CREAM[2] - data[i + 2]) / 70)) * 0.85;
      for (let k = 0; k < 3; k++) out[i + k] = Math.round(255 - (255 - TINT[k]) * t);
    }
    const r = await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } })
      .webp({ quality: 80, effort: 6 })
      .toFile(path.join(OUT, "damask-white.webp"));
    console.log("damask-white", Math.round(r.size / 1024), "KB");
  }

  const { data, info } = await sharp(path.join(SRC, "26.png")).removeAlpha().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  // garis atas pita di tepi kiri = batas halaman
  let bandTop = 0;
  for (let y = 0; y < H; y++) if (dist(data, (y * W + 8) * 4, CREAM) > 40) { bandTop = y; break; }
  for (let p = 0; p < W * H; p++) {
    const i = p * 4;
    const y = Math.floor(p / W);
    const dc = dist(data, i, CREAM), dm = dist(data, i, MAROON);
    // di atas pita, latar = krem; di bawahnya = marun (kecuali krem yang jelas)
    const useCream = dc < dm;
    const bg = useCream ? CREAM : MAROON;
    const d = useCream ? dc : dm;
    const lo = useCream ? 14 : 26, hi = useCream ? 70 : 64;
    const a = Math.max(0, Math.min(1, (d - lo) / (hi - lo)));
    if (a <= 0.02) { data[i + 3] = 0; continue; }
    for (let k = 0; k < 3; k++) data[i + k] = Math.max(0, Math.min(255, (data[i + k] - bg[k] * (1 - a)) / a));
    data[i + 3] = Math.round(a * 255);
    void y;
  }
  const ow = 1400, oh = Math.round((H * ow) / W);
  const r = await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .resize(ow, oh)
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT, "songket-divider.webp"));
  console.log("songket-divider", ow, oh, Math.round(r.size / 1024), "KB", "bandTop%", ((bandTop / H) * 100).toFixed(2));
})();
