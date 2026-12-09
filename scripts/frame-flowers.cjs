/**
 * Memisahkan bunga dari bingkai latar halaman (public/images/page-frames/{cream,white,red}.webp)
 * agar bunganya bisa bergoyang di atas kertas yang diam (lihat FrameFlowers di CreamPage):
 *
 *   {tone}-paper.webp    kertas + pita songket atas, bunga ditambal warna kertas sekitarnya
 *   {tone}-flowers.webp  bunga & sulur saja (transparan), tanpa pita songket atas
 *
 * Bunga dikenali dari selisih warnanya terhadap kertas (kertasnya hampir polos). Kertas di bawah
 * bunga diperkirakan dari kertas di sekitarnya (rata-rata terbobot yang diburamkan).
 *
 *   node scripts/frame-flowers.cjs [root]
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = process.argv[2] ?? path.join(__dirname, "..");
const dir = path.join(root, "public/images/page-frames");
const TONES = ["cream", "white", "red"];
/** Selisih warna (RGB) dari kertas: di bawah T0 dianggap kertas, di atas T1 bunga penuh. */
const T0 = 9;
const T1 = 28;
/** Pita songket atas tetap di lapisan kertas; bunga mulai sesudahnya dengan peralihan lembut. */
const BAND_FADE = 28;

const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Blur kotak terpisah (3×, mendekati Gaussian) pada kanal float, presisi penuh. */
function boxBlur(src, W, H, r) {
  let a = Float32Array.from(src);
  let b = new Float32Array(a.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) {
      let acc = 0;
      const row = y * W;
      for (let x = -r; x <= r; x++) acc += a[row + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        b[row + x] = acc / (2 * r + 1);
        acc += a[row + Math.min(W - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += b[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        a[y * W + x] = acc / (2 * r + 1);
        acc += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x];
      }
    }
  }
  return a;
}

/** Perkiraan kertas di bawah bunga: rata-rata kertas sekitar (bobot = 1 - alpha), per kanal. */
function paperEstimate(data, alpha, W, H, r, fallback) {
  const N = W * H;
  const w = new Float32Array(N);
  for (let i = 0; i < N; i++) w[i] = 1 - alpha[i];
  const bw = boxBlur(w, W, H, r);
  return [0, 1, 2].map((c) => {
    const p = new Float32Array(N);
    for (let i = 0; i < N; i++) p[i] = data[i * 3 + c] * w[i];
    const bp = boxBlur(p, W, H, r);
    const e = new Float32Array(N);
    for (let i = 0; i < N; i++) e[i] = bw[i] > 0.02 ? bp[i] / bw[i] : fallback[c];
    return e;
  });
}

async function split(tone) {
  const src = path.join(dir, `${tone}.webp`);
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const N = W * H;

  // Warna kertas global (median tengah gambar) & batas bawah pita songket.
  const sample = [];
  for (let y = Math.round(H * 0.4); y < H * 0.6; y += 3)
    for (let x = Math.round(W * 0.35); x < W * 0.65; x += 3) sample.push((y * W + x) * 3);
  const med = [0, 1, 2].map((c) => sample.map((i) => data[i + c]).sort((a, b) => a - b)[sample.length >> 1]);
  const dist = (i, ref) => Math.hypot(data[i * 3] - ref[0], data[i * 3 + 1] - ref[1], data[i * 3 + 2] - ref[2]);
  let bandEnd = 0;
  for (let y = 0; y < H * 0.15; y++) {
    let s = 0;
    let n = 0;
    for (let x = Math.round(W * 0.42); x < W * 0.58; x += 2, n++) s += dist(y * W + x, med);
    if (s / n > 25) bandEnd = y;
  }
  bandEnd += 6;

  // Kunci terhadap warna kertas (kertas hampir polos: selisih < 6 di seluruh bidang tengah).
  const alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) alpha[i] = smooth(T0, T1, dist(i, med));
  // Lebarkan sedikit (tepi anti-alias ikut lapisan bunga, agar tak ada bayangan bunga di kertas).
  const grown = boxBlur(alpha, W, H, 2);
  for (let i = 0; i < N; i++) alpha[i] = Math.min(1, Math.max(alpha[i], grown[i] * 1.8));
  const est = paperEstimate(data, alpha, W, H, 18, med);

  const paper = Buffer.alloc(N * 3);
  const flowers = Buffer.alloc(N * 4);
  for (let y = 0; y < H; y++) {
    const band = y < bandEnd ? 0 : smooth(0, BAND_FADE, y - bandEnd);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const a = alpha[i] * band;
      for (let c = 0; c < 3; c++) {
        const e = est[c][i];
        paper[i * 3 + c] = Math.round(data[i * 3 + c] * (1 - a) + e * a);
        flowers[i * 4 + c] = data[i * 3 + c];
      }
      flowers[i * 4 + 3] = Math.round(a * 255);
    }
  }

  const paperFile = path.join(dir, `${tone}-paper.webp`);
  const flowersFile = path.join(dir, `${tone}-flowers.webp`);
  await sharp(paper, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80 }).toFile(paperFile);
  await sharp(flowers, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 90 }).toFile(flowersFile);
  const kb = (f) => `${(fs.statSync(f).size / 1024).toFixed(0)} KB`;
  console.log(tone, "pita s/d y", bandEnd, "|", path.relative(root, paperFile), kb(paperFile), "|", path.relative(root, flowersFile), kb(flowersFile));
}

(async () => {
  for (const tone of TONES) await split(tone);
})();
