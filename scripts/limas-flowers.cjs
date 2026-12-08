/**
 * Memotong rumpun bunga di kiri & kanan ilustrasi rumah limas (rumah-limas-cover.webp) menjadi
 * lapisan transparan terpisah, agar bisa bergoyang tertiup angin di atas gambar aslinya
 * (komponen LimasArt). Tepi luar setiap potongan sengaja melewati kertas polos dan dipudarkan,
 * jadi saat lapisan bergoyang tidak terlihat bayangan ganda dari bunga di gambar dasar.
 *
 * Pakai: node scripts/limas-flowers.cjs <akar-proyek> [--preview <file.png>]
 * Menulis public/images/limas-flowers/<nama>.webp dan mencetak metadata untuk src/config/limasFlowers.ts.
 */
const path = require("path");
const root = process.argv[2];
const sharp = require(path.join(root, "node_modules/sharp"));
const previewIdx = process.argv.indexOf("--preview");
const preview = previewIdx > 0 ? process.argv[previewIdx + 1] : null;

const SRC = path.join(root, "public/images/rumah-limas-cover.webp");
const OUT = path.join(root, "public/images/limas-flowers");
/** Lebar pemudaran tepi (sigma blur, px). */
const FEATHER = 9;

/** Koordinat piksel pada gambar 895x1200. `pivot` = pangkal batang (titik goyang). */
const CLUSTERS = [
  {
    name: "roses-left",
    pivot: [190, 1000],
    poly: [[42, 822], [108, 790], [180, 776], [250, 772], [264, 860], [268, 950], [256, 1018], [180, 1032], [104, 1004], [56, 944], [36, 872]],
  },
  {
    name: "fern-left",
    pivot: [292, 1030],
    poly: [[266, 800], [322, 788], [384, 818], [424, 880], [414, 962], [392, 1034], [330, 1064], [272, 1042], [264, 950]],
  },
  {
    // rumpun mawar kanan + ranting kayu putih yang menjulur ke kiri
    name: "roses-right",
    pivot: [690, 1022],
    poly: [[404, 962], [468, 936], [512, 918], [565, 878], [622, 850], [660, 832], [738, 830], [758, 780], [830, 766], [866, 798], [880, 880], [850, 966], [786, 1028], [700, 1048], [618, 1042], [548, 1030], [500, 1040], [430, 1042], [398, 1002]],
  },
];

(async () => {
  const meta = await sharp(SRC).metadata();
  const W = meta.width, H = meta.height;
  const { data: img } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  require("fs").mkdirSync(OUT, { recursive: true });

  const out = [];
  for (const c of CLUSTERS) {
    const pts = c.poly.map((p) => p.join(",")).join(" ");
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="black"/><polygon points="${pts}" fill="white"/></svg>`);
    const { data: mask } = await sharp(svg).blur(FEATHER).greyscale().raw().toBuffer({ resolveWithObject: true });

    // kotak pembatas (polygon + ruang pemudaran)
    const pad = FEATHER * 3;
    const xs = c.poly.map((p) => p[0]), ys = c.poly.map((p) => p[1]);
    const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad);
    const x1 = Math.min(W, Math.max(...xs) + pad), y1 = Math.min(H, Math.max(...ys) + pad);
    const w = x1 - x0, h = y1 - y0;

    const layer = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const si = ((y + y0) * W + (x + x0)) * 4, di = (y * w + x) * 4, mi = (y + y0) * W + (x + x0);
        layer[di] = img[si]; layer[di + 1] = img[si + 1]; layer[di + 2] = img[si + 2];
        layer[di + 3] = mask[mi];
      }
    await sharp(layer, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 88, alphaQuality: 90 }).toFile(path.join(OUT, `${c.name}.webp`));

    const r = (v) => Math.round(v * 100) / 100;
    out.push({
      name: c.name,
      box: { left: r((x0 / W) * 100), top: r((y0 / H) * 100), width: r((w / W) * 100), height: r((h / H) * 100) },
      origin: `${r(((c.pivot[0] - x0) / w) * 100)}% ${r(((c.pivot[1] - y0) / h) * 100)}%`,
    });
  }
  console.log(JSON.stringify(out, null, 2));

  if (preview) {
    const lines = CLUSTERS.map((c) => `<polygon points="${c.poly.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#0070ff" stroke-width="2"/><circle cx="${c.pivot[0]}" cy="${c.pivot[1]}" r="6" fill="#ff0040"/>`).join("");
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${lines}</svg>`);
    const full = await sharp(SRC).composite([{ input: svg }]).png().toBuffer();
    await sharp(full).extract({ left: 0, top: 600, width: W, height: 500 }).png().toFile(preview);
  }
})();
