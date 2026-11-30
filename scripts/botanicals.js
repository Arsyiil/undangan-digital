/**
 * Memotong elemen botani (teratai, kelopak, pakis, kamboja) dari lembar papan suasana
 * di atas kertas krem → PNG/WebP transparan di public/ornaments/botanical/.
 *
 *   node scripts/botanicals.js <papan.png>
 *
 * Cara kerja per potongan:
 *  - warna latar = median piksel tepi potongan (kertas krem; tiap potongan kecil sehingga
 *    gradasi cahaya di kertas tetap terwakili)
 *  - piksel yang mirip latar & tersambung ke tepi = latar (flood fill); area tertutup garis
 *    (mis. kelopak kamboja yang putih) tetap padat
 *  - tepi lembut: alfa dari jarak warna ke latar, lalu warna "dibersihkan" dari campuran latar
 *  - komponen kecil (serpih emas/serat kertas) dibuang
 */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const SRC = process.argv[2];
if (!SRC) throw new Error("pakai: node scripts/botanicals.js <papan.png>");
const OUT = path.join(__dirname, "..", "public", "ornaments", "botanical");

/** [nama, kiri, atas, kanan, bawah, ambang flood, rentang alfa] — koordinat di papan 896×1200 */
const JOBS = [
  ["lotus-a", 452, 182, 574, 292, 26, [16, 46]],
  ["lotus-b", 420, 316, 560, 440, 26, [16, 46]],
  ["lotus-c", 356, 512, 528, 655, 26, [16, 46]],
  ["lotus-bud", 162, 868, 262, 978, 26, [16, 46]],
  ["petal-a", 452, 447, 523, 518, 24, [14, 42]],
  ["petal-b", 242, 582, 323, 640, 24, [14, 42]],
  ["fern-a", 102, 640, 222, 842, 20, [12, 38]],
  ["fern-b", 549, 652, 634, 821, 20, [12, 38]],
  ["fern-c", 603, 772, 762, 1040, 30, [20, 50]],
  ["frond", 414, 802, 538, 1034, 20, [12, 38]],
  ["jasmine-a", 312, 204, 394, 276, 20, [12, 34]],
  ["jasmine-b", 342, 673, 446, 800, 20, [12, 34]],
];

const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];

async function cut([name, l, t, r, b, tol, [a0, a1]]) {
  const W = r - l;
  const H = b - t;
  const { data } = await sharp(SRC).extract({ left: l, top: t, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];

  // Latar = permukaan gradasi kuadrat (1, x, y, x², y², xy) per kanal yang dicocokkan ke piksel tepi potongan,
  // dua putaran: piksel tepi yang menyimpang jauh (ujung daun dsb.) dibuang di putaran kedua
  const border = [];
  for (let x = 0; x < W; x++) for (const y of [0, 1, H - 2, H - 1]) border.push([x, y]);
  for (let y = 2; y < H - 2; y++) for (const x of [0, 1, W - 2, W - 1]) border.push([x, y]);
  const feat = (x, y) => {
    const u = x / W;
    const t = y / H;
    return [1, u, t, u * u, t * t, u * t];
  };
  const fit = (pts, k) => {
    // kuadrat terkecil 6 parameter (koordinat dinormalkan ke 0..1 agar stabil)
    const N = 6;
    const S = Array.from({ length: N }, () => new Array(N).fill(0));
    const v = new Array(N).fill(0);
    for (const [x, y] of pts) {
      const f = feat(x, y);
      const z = data[(y * W + x) * 3 + k];
      for (let r = 0; r < N; r++) {
        v[r] += f[r] * z;
        for (let c = 0; c < N; c++) S[r][c] += f[r] * f[c];
      }
    }
    for (let i = 0; i < N; i++) S[i][i] += 1e-6; // peredam kecil
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const m = S[j][i] / S[i][i];
        for (let c = i; c < N; c++) S[j][c] -= m * S[i][c];
        v[j] -= m * v[i];
      }
    }
    const w = new Array(N).fill(0);
    for (let i = N - 1; i >= 0; i--) {
      let acc = v[i];
      for (let c = i + 1; c < N; c++) acc -= S[i][c] * w[c];
      w[i] = acc / S[i][i];
    }
    return w;
  };
  let planes = [0, 1, 2].map((k) => fit(border, k));
  const bgAt = (x, y) => {
    const f = feat(x, y);
    return planes.map((w) => w.reduce((acc, c, i) => acc + c * f[i], 0));
  };
  const res = border.map(([x, y]) => {
    const g = bgAt(x, y);
    const p = px(y * W + x);
    return Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]);
  });
  const cut2 = median(res.slice()) * 2.5 + 2;
  planes = [0, 1, 2].map((k) => fit(border.filter((_, i) => res[i] <= cut2), k));
  const bgMap = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bgAt(x, y).forEach((v, k) => (bgMap[(y * W + x) * 3 + k] = v));
  const bg = bgAt(W / 2, H / 2).map(Math.round);
  const dist = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const [R, G, B] = px(i);
    dist[i] = Math.hypot(R - bgMap[i * 3], G - bgMap[i * 3 + 1], B - bgMap[i * 3 + 2]);
  }

  // Flood fill latar dari tepi
  const isBg = new Uint8Array(W * H);
  const q = [];
  const push = (i) => {
    if (!isBg[i] && dist[i] < tol) {
      isBg[i] = 1;
      q.push(i);
    }
  };
  for (let x = 0; x < W; x++) push(x), push((H - 1) * W + x);
  for (let y = 0; y < H; y++) push(y * W), push(y * W + W - 1);
  while (q.length) {
    const i = q.pop();
    const x = i % W;
    const y = (i / W) | 0;
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (y > 0) push(i - W);
    if (y < H - 1) push(i + W);
  }

  // Alfa: area tertutup padat, area latar lembut sesuai jarak warna
  const alpha = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    alpha[i] = isBg[i] ? Math.min(1, Math.max(0, (dist[i] - a0) / (a1 - a0))) : 1;
  }

  // Buang komponen kecil (serpih emas, serat) — hitung di topeng yang dilebarkan agar daun pakis tetap satu
  const solid = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) solid[i] = alpha[i] > 0.35 ? 1 : 0;
  const grown = new Uint8Array(W * H);
  const R = 3;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!solid[y * W + x]) continue;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const X = x + dx;
          const Y = y + dy;
          if (X >= 0 && X < W && Y >= 0 && Y < H) grown[Y * W + X] = 1;
        }
    }
  const label = new Int32Array(W * H).fill(-1);
  const sizes = [];
  for (let s = 0; s < W * H; s++) {
    if (!grown[s] || label[s] >= 0) continue;
    const id = sizes.length;
    let n = 0;
    const st = [s];
    label[s] = id;
    while (st.length) {
      const i = st.pop();
      n += solid[i];
      const x = i % W;
      const y = (i / W) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
        if (j >= 0 && grown[j] && label[j] < 0) {
          label[j] = id;
          st.push(j);
        }
      }
    }
    sizes.push(n);
  }
  const big = Math.max(...sizes);
  const keep = sizes.map((n) => n >= big * 0.12);

  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    let a = label[i] >= 0 && keep[label[i]] ? alpha[i] : 0;
    // Pudarkan 2px terluar agar tak ada garis potong
    const x = i % W;
    const y = (i / W) | 0;
    const m = Math.min(x, y, W - 1 - x, H - 1 - y);
    if (m < 2) a *= m / 2;
    const p = px(i);
    for (let k = 0; k < 3; k++) {
      // Bersihkan campuran warna kertas di tepi yang semi-transparan
      const v = a > 0.02 && a < 1 ? (p[k] - (1 - a) * bgMap[i * 3 + k]) / a : p[k];
      out[i * 4 + k] = Math.max(0, Math.min(255, Math.round(v)));
    }
    out[i * 4 + 3] = Math.round(a * 255);
  }

  // Pangkas ke kotak isi + bantalan 3px
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < W * H; i++)
    if (out[i * 4 + 3] > 8) {
      const x = i % W;
      const y = (i / W) | 0;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); x1 = Math.min(W - 1, x1 + 3); y1 = Math.min(H - 1, y1 + 3);
  const file = path.join(OUT, `${name}.webp`);
  const info = await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(file);
  console.log(name.padEnd(10), `${info.width}×${info.height}`, "latar", bg.join(","));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const j of JOBS) await cut(j);
})();
