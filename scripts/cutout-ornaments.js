/**
 * Memotong latar putih ornamen klien menjadi WebP transparan.
 * Hanya putih yang TERSAMBUNG dengan tepi gambar (atau lubang bingkai, lewat `holes`) yang
 * dihapus, sehingga kelopak melati putih di dalam karya tetap utuh. Tepi dihaluskan &
 * warna putih di tepi "dibersihkan" (decontaminate) agar tidak ada halo.
 *
 * Pakai: node scripts/cutout-ornaments.js <folder-sumber>
 * Bingkai juga menghasilkan <nama>-hole.png (topeng lubang foto) + koordinat lubangnya.
 */
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");

const SRC = process.argv[2];
const OUT = path.join(__dirname, "..", "public", "ornaments", "palembang");

/** seeds: tepi mana yang jadi titik awal pengisian latar; holes: titik di dalam lubang bingkai */
/**
 * relax: juga hapus putih-gading pudar (sapuan cat air) yang tersambung ke latar (khusus karya
 *        tanpa bunga melati, agar kelopak putih di tepi tidak ikut termakan).
 * panel: warna panel krem yang ikut dibuang (tiang bunga songket); kelopak melati lebih putih
 *        sehingga tidak ikut terhapus.
 * Semua job: ruang putih yang terkurung ukiran emas (lubang kerawang) ikut dibuang.
 */
const JOBS = [
  { file: "16.png", name: "rumah-limas-watercolor", max: 900, seeds: "all", relax: true },
  { file: "17.png", name: "aesan-gede-crown", max: 700, seeds: "all", relax: true },
  { file: "18.png", name: "floral-songket-border", max: 1100, seeds: "rightish", panel: [249, 242, 222] },
  { file: "19.png", name: "limas-carved-frame", max: 900, seeds: "all", holes: [[0.5, 0.55]], relax: true },
  { file: "20.png", name: "floral-crescent", max: 900, seeds: "all" },
  { file: "21.png", name: "oval-floral-frame", max: 820, seeds: "all", holes: [[0.5, 0.5]] },
  { file: "22.png", name: "songket-pediment", max: 700, seeds: "all", holes: [[0.5, 0.75]], relax: true },
  { file: "23.png", name: "limas-arch-frame", max: 900, seeds: "all", holes: [[0.5, 0.55]], relax: true },
];

const lum = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
const spread = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
/** putih / gading terang */
const isLight = (d, i) => lum(d, i) >= 225 && spread(d, i) <= 40;
/** emas / coklat ukiran (termasuk bayangannya) */
const isGold = (d, i) => d[i] >= d[i + 1] && d[i + 1] >= d[i + 2] && d[i] - d[i + 2] >= 40 && lum(d, i) < 218;

/** Isi dari piksel `cut` ke tetangga yang lolos `ok` (mengubah `cut`). */
function grow(d, W, H, cut, ok) {
  const stack = [];
  for (let p = 0; p < W * H; p++) if (cut[p]) stack.push(p);
  while (stack.length) {
    const p = stack.pop();
    const x = p % W, y = (p / W) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const q = ny * W + nx;
      if (!cut[q] && ok(q * 4)) { cut[q] = 1; stack.push(q); }
    }
  }
}

/** Komponen terang yang dikelilingi ukiran emas (>= goldMin dari tepinya) dibuang. */
function removeEnclosed(d, W, H, cut, isMember, goldMin, minSize = 4) {
  const seen = new Uint8Array(W * H);
  const comp = [];
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || cut[s] || !isMember(s * 4)) continue;
    comp.length = 0;
    const stack = [s];
    seen[s] = 1;
    let ring = 0, gold = 0;
    while (stack.length) {
      const p = stack.pop();
      comp.push(p);
      const x = p % W, y = (p / W) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx;
        if (seen[q]) continue;
        if (!cut[q] && isMember(q * 4)) { seen[q] = 1; stack.push(q); }
        else if (!cut[q]) { ring++; if (isGold(d, q * 4)) gold++; }
      }
    }
    if (comp.length >= minSize && ring > 0 && gold / ring >= goldMin) for (const p of comp) cut[p] = 1;
  }
}

const isBg = (d, i) => {
  const r = d[i], g = d[i + 1], b = d[i + 2];
  const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
  return mn >= 236 && mx - mn <= 16;
};

function flood(d, W, H, seeds, mark) {
  const stack = [];
  for (const [x, y] of seeds) {
    const p = y * W + x;
    if (!mark[p] && isBg(d, p * 4)) { mark[p] = 1; stack.push(p); }
  }
  while (stack.length) {
    const p = stack.pop();
    const x = p % W, y = (p / W) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const q = ny * W + nx;
      if (!mark[q] && isBg(d, q * 4)) { mark[q] = 1; stack.push(q); }
    }
  }
}

(async () => {
  const meta = {};
  for (const job of JOBS) {
    const { data, info } = await sharp(path.join(SRC, job.file)).removeAlpha().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height;
    const bg = new Uint8Array(W * H);
    const seeds = [];
    const edge = (x, y) => seeds.push([x, y]);
    if (job.seeds === "all") {
      for (let x = 0; x < W; x++) { edge(x, 0); edge(x, H - 1); }
      for (let y = 0; y < H; y++) { edge(0, y); edge(W - 1, y); }
    } else {
      // hanya sisi kanan & bagian kanan tepi atas/bawah (sisi kiri adalah karya yang terpotong)
      for (let y = 0; y < H; y++) edge(W - 1, y);
      for (let x = Math.floor(W * 0.55); x < W; x++) { edge(x, 0); edge(x, H - 1); }
    }
    flood(data, W, H, seeds, bg);
    const hole = new Uint8Array(W * H);
    if (job.holes) flood(data, W, H, job.holes.map(([u, v]) => [Math.round(u * W), Math.round(v * H)]), hole);

    // jarak ke latar (maks 2 px) untuk tepi lembut
    const cut = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) cut[p] = bg[p] || hole[p];
    // sapuan putih-gading pudar yang tersambung ke latar
    if (job.relax) grow(data, W, H, cut, (i) => isLight(data, i));
    // panel krem di balik bunga (warna rata, toleransi sempit; melati lebih putih)
    if (job.panel) {
      const [pr, pg, pb] = job.panel;
      const nearPanel = (i) => Math.hypot(data[i] - pr, data[i + 1] - pg, data[i + 2] - pb) <= 20;
      removeEnclosed(data, W, H, cut, nearPanel, 0, 3000);
    }
    // lubang kerawang putih di dalam ukiran emas
    removeEnclosed(data, W, H, cut, (i) => isLight(data, i), 0.55);
    // karya tanpa bunga: semua ruang putih bersih yang terkurung ikut dibuang
    if (job.relax) removeEnclosed(data, W, H, cut, (i) => lum(data, i) >= 236 && spread(data, i) <= 26, 0, 12);
    const near = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (cut[p]) continue;
      let n = 0;
      for (let dy = -2; dy <= 2 && !n; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < W && yy < H && cut[yy * W + xx]) { n = 1; break; }
      }
      near[p] = n;
    }
    for (let p = 0; p < W * H; p++) {
      const i = p * 4;
      if (cut[p]) { data[i + 3] = 0; continue; }
      if (!near[p]) continue;
      const mn = Math.min(data[i], data[i + 1], data[i + 2]);
      const w = Math.max(0, Math.min(1, (mn - 190) / (250 - 190)));
      const a = Math.max(0.05, 1 - w * 0.92);
      for (let k = 0; k < 3; k++) data[i + k] = Math.max(0, Math.min(255, (data[i + k] - 255 * (1 - a)) / a));
      data[i + 3] = Math.round(a * 255);
    }

    // potong ke kotak karya
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 10) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const cw = x1 - x0 + 1, chh = y1 - y0 + 1;
    const scale = Math.min(1, job.max / Math.max(cw, chh));
    const ow = Math.round(cw * scale), oh = Math.round(chh * scale);
    const img = sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: cw, height: chh }).resize(ow, oh);
    const res = await img.webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, `${job.name}.webp`));
    meta[job.name] = { w: ow, h: oh, kb: Math.round(res.size / 1024) };

    if (job.holes) {
      // kotak lubang (dalam % gambar terpotong) + topeng bentuk lubang (sedikit melebar ke bawah bingkai)
      let hx0 = W, hy0 = H, hx1 = 0, hy1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hole[y * W + x]) {
        if (x < hx0) hx0 = x; if (x > hx1) hx1 = x; if (y < hy0) hy0 = y; if (y > hy1) hy1 = y;
      }
      const hw = hx1 - hx0 + 1, hh = hy1 - hy0 + 1;
      const m = Buffer.alloc(hw * hh);
      for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) m[y * hw + x] = hole[(y + hy0) * W + x + hx0] ? 255 : 0;
      // CSS mask-image memakai kanal ALFA → topeng disimpan sebagai putih dengan alfa = bentuk lubang
      const mw = Math.round(hw * scale), mh = Math.round(hh * scale);
      const a = await sharp(m, { raw: { width: hw, height: hh, channels: 1 } })
        .blur(1.2).threshold(60).blur(0.8)
        .resize(mw, mh).extractChannel(0).raw().toBuffer();
      const rgba = Buffer.alloc(mw * mh * 4, 255);
      for (let p = 0; p < mw * mh; p++) rgba[p * 4 + 3] = a[p];
      await sharp(rgba, { raw: { width: mw, height: mh, channels: 4 } }).png().toFile(path.join(OUT, `${job.name}-hole.png`));
      meta[job.name].hole = {
        left: +(((hx0 - x0) / cw) * 100).toFixed(2),
        top: +(((hy0 - y0) / chh) * 100).toFixed(2),
        width: +((hw / cw) * 100).toFixed(2),
        height: +((hh / chh) * 100).toFixed(2),
      };
    }
    console.log(job.name, JSON.stringify(meta[job.name]));
  }
  fs.writeFileSync(path.join(__dirname, "cutout-ornaments.meta.json"), JSON.stringify(meta, null, 2));
})();
