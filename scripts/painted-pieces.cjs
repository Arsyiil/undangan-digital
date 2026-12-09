/**
 * Potongan dari lukisan bingkai halaman, agar transisi & pembatas halaman memakai gaya
 * lukisan yang sama dengan sampul:
 *
 * - public/images/painted/sweep-{corner,bottom,bottom-corner}.webp: rumpun bunga sepatu, kipas
 *   palem & dedaunan merah, kertasnya dibuang (alpha), untuk transisi bunga saat undangan dibuka.
 * - public/images/painted/songket-{cream,white,red}.webp: satu ubin barisan tumpal songket dari
 *   tepi atas tiap lukisan (diulang mendatar di pembatas halaman).
 *
 *   node scripts/painted-pieces.cjs <krem.jpg> <putih.jpg> <merah.jpg> [root] [--songket-only]
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const songketOnly = process.argv.includes("--songket-only");
const [cream, white, red, rootArg] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const root = rootArg ?? path.join(__dirname, "..");
const outDir = path.join(root, "public/images/painted");

/** Tinggi barisan songket (px sumber) & rentang x yang bersih dari daun. */
// Lukisan lapis bunga tanjung/cempaka/teratai: tumpalnya berselang dua motif (~193 px), jadi
// satu ubin = 4 tumpal agar pola selangnya utuh.
const SONGKET = { height: 135, from: 585, to: 1000, periods: 4, period: 96.75 };

async function raw(src) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height };
}

/** Warna kertas: median kotak di tengah lukisan. */
function paperOf({ data, W, H }) {
  const ch = [[], [], []];
  for (let y = Math.round(H * 0.45); y < H * 0.55; y += 3)
    for (let x = Math.round(W * 0.4); x < W * 0.6; x += 3) for (let c = 0; c < 3; c++) ch[c].push(data[(y * W + x) * 3 + c]);
  return ch.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
}

/**
 * Potong kotak & buang kertasnya: alpha dari jarak warna ke kertas, lalu warna "dilepas" dari
 * kertas (un-blend) agar tepinya tak berpendar putih di atas latar lain.
 */
async function cutout(img, paper, box, file, { drop, fadeBottom = 0, fadeRight = 0, width } = {}) {
  const { data, W } = img;
  const out = Buffer.alloc(box.width * box.height * 4);
  const LO = 14, HI = 58;
  for (let y = 0; y < box.height; y++)
    for (let x = 0; x < box.width; x++) {
      const sx = box.left + x, sy = box.top + y;
      const i = (sy * W + sx) * 3;
      const px = [data[i], data[i + 1], data[i + 2]];
      const d = Math.hypot(px[0] - paper[0], px[1] - paper[1], px[2] - paper[2]);
      let a = Math.min(1, Math.max(0, (d - LO) / (HI - LO)));
      a = a * a * (3 - 2 * a);
      if (drop) a *= drop(sx, sy, px);
      const o = (y * box.width + x) * 4;
      // Lepas warna kertas memakai alpha kunci; pudar tepi hanya mengubah alpha.
      for (let c = 0; c < 3; c++) out[o + c] = a > 0.02 ? Math.max(0, Math.min(255, Math.round((px[c] - paper[c] * (1 - a)) / a))) : paper[c];
      if (fadeBottom) a *= Math.min(1, (box.height - y) / fadeBottom);
      if (fadeRight) a *= Math.min(1, (box.width - x) / fadeRight);
      out[o + 3] = Math.round(a * 255);
    }
  let s = sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } });
  if (width) s = s.resize(width);
  const f = path.join(outDir, file);
  await s.webp({ quality: 82, alphaQuality: 90 }).toFile(f);
  console.log(path.relative(root, f), `${(fs.statSync(f).size / 1024).toFixed(0)} KB`);
}

/** Celah terang di antara dua tumpal (puncak kecerahan kolom dekat pangkal segitiga). */
function gapNear({ data, W }, x0, span = 40) {
  let best = x0, bestV = -1;
  for (let x = x0 - span; x <= x0 + span; x++) {
    let v = 0;
    for (let y = 18; y < 58; y++) {
      const i = (y * W + x) * 3;
      v += data[i] + data[i + 1] + data[i + 2];
    }
    if (v > bestV) [best, bestV] = [x, v];
  }
  return best;
}

async function songket(src, name) {
  const img = await raw(src);
  // Periode tumpal ~97 px sumber; ubin = beberapa periode, dipotong tepat di celah antar-tumpal.
  const a = gapNear(img, SONGKET.from + 20);
  const b = gapNear(img, Math.round(a + SONGKET.period * SONGKET.periods), 12);
  const f = path.join(outDir, `songket-${name}.webp`);
  await sharp(src)
    .extract({ left: a, top: 0, width: b - a, height: SONGKET.height })
    .flip() // tumpal menghadap ke atas: dipasang di kaki halaman, pangkalnya di garis batas
    .webp({ quality: 86 })
    .toFile(f);
  console.log(path.relative(root, f), `tile ${b - a}x${SONGKET.height} from x=${a} (center ${img.W / 2})`);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  await songket(cream, "cream");
  await songket(white, "white");
  await songket(red, "red");
  if (songketOnly) return;

  const img = await raw(white);
  const paper = paperOf(img);
  console.log("paper", paper);
  // Barisan songket di tepi atas dibuang; daun palem di bawahnya dipudarkan masuk (bukan dipotong lurus).
  const redSongket = (x, y, [r, g, b]) => {
    if (y < 92 && x > 140 && r - g > 50) return 0;
    if (x <= 205 || y >= 150) return 1;
    if (y < 86 || !(g - b > 18 && r - g < 45)) return 0;
    return Math.min(1, (y - 86) / 64);
  };
  await cutout(img, paper, { left: 0, top: 0, width: 600, height: 1000 }, "sweep-corner.webp", {
    drop: redSongket,
    fadeBottom: 90,
    fadeRight: 30,
    width: 540,
  });
  await cutout(img, paper, { left: 0, top: 1790, width: img.W, height: img.H - 1790 }, "sweep-bottom.webp", { width: 1200 });
  await cutout(img, paper, { left: 0, top: 1790, width: 720, height: img.H - 1790 }, "sweep-bottom-corner.webp", {
    fadeRight: 70,
    width: 640,
  });
})();
