/**
 * Memisah oval-floral-frame.webp menjadi dua lapis untuk animasi "buket mekar" (OrnateFrame `bloom`):
 *  - oval-frame-plain.webp   : bingkai tanpa buket (sisi kiri bawah diisi cermin sisi kanan)
 *  - oval-frame-bouquet.webp : buket saja (piksel yang berbeda dari bingkai polos)
 * Pakai: node scripts/split-oval-frame.cjs <akar-proyek> <folder-keluaran> [Y0=360] [OPEN=4] [CLOSE=10]
 * lalu salin kedua file ke public/ornaments/palembang/oval-floral-frame-{plain,bouquet}.webp.
 */
const sharp = require(process.argv[2] + "/node_modules/sharp");
const [, , root, outDir] = process.argv;
const src = `${root}/public/ornaments/palembang/oval-floral-frame.webp`;

(async () => {
  const { data: O, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const px = (x, y) => (y * W + x) * 4;

  // 1) mirror axis: best alpha match on the clean upper part
  let best = { a: 0, e: Infinity };
  for (let a2 = Math.round(W * 0.9); a2 <= Math.round(W * 1.2); a2++) { // axis = a2/2
    let e = 0;
    for (let y = 60; y < 380; y += 2) for (let x = 20; x < W - 20; x += 2) {
      const xm = a2 - x; if (xm < 0 || xm >= W) { e += 255; continue; }
      e += Math.abs(O[px(x, y) + 3] - O[px(xm, y) + 3]);
    }
    if (e < best.e) best = { a: a2, e };
  }
  const A2 = best.a; console.log("axis", A2 / 2);

  // 2) zone weight: left of axis & below Y0, feathered
  const Y0 = Number(process.argv[4] ?? 360), FEATHER = 40;
  const zone = (x, y) => {
    const fy = Math.min(1, Math.max(0, (y - Y0) / FEATHER));
    const fx = Math.min(1, Math.max(0, (A2 / 2 - 6 - x) / 12));
    return fy * fx;
  };
  const F = Buffer.from(O);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const z = zone(x, y); if (!z) continue;
    const xm = A2 - x; const i = px(x, y);
    const m = xm >= 0 && xm < W ? px(xm, y) : -1;
    for (let c = 0; c < 4; c++) {
      const mv = m < 0 ? 0 : O[m + c];
      F[i + c] = Math.round(O[i + c] * (1 - z) + mv * z);
    }
  }
  // 3) bouquet layer: original pixels that differ from the plain frame (premultiplied compare)
  const L = Buffer.alloc(O.length);
  const K = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = px(x, y);
    const ao = O[i + 3] / 255, af = F[i + 3] / 255;
    let d = Math.abs(ao - af) * 255;
    for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(O[i + c] * ao - F[i + c] * af));
    K[y * W + x] = Math.min(1, Math.max(0, (d - 18) / 30));
  }
  // morphology: opening removes thin frame streaks, closing fills holes inside petals
  const morph = (src, r, fn) => {
    const tmp = new Float32Array(W * H), out = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = src[y * W + x]; for (let d = -r; d <= r; d++) { const xx = x + d; if (xx >= 0 && xx < W) v = fn(v, src[y * W + xx]); } tmp[y * W + x] = v; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = tmp[y * W + x]; for (let d = -r; d <= r; d++) { const yy = y + d; if (yy >= 0 && yy < H) v = fn(v, tmp[yy * W + x]); } out[y * W + x] = v; }
    return out;
  };
  const OPEN = Number(process.argv[5] ?? 4), CLOSE = Number(process.argv[6] ?? 10);
  let M = morph(morph(K, OPEN, Math.min), OPEN, Math.max);
  M = morph(morph(M, CLOSE, Math.max), CLOSE, Math.min);
  for (let j = 0; j < W * H; j++) {
    const x = j % W, y = Math.floor(j / W);
    // the left frame band above the roses: leaves & ring are the same gold, so leave it to the full frame
    const band = y < 505 && x > 36 && x < 102 ? 0 : 1;
    const i = j * 4, k = band * Math.max(M[j], Math.min(K[j], M[j] > 0 ? 1 : 0));
    L[i] = O[i]; L[i + 1] = O[i + 1]; L[i + 2] = O[i + 2]; L[i + 3] = Math.round(O[i + 3] * k);
  }
  await sharp(F, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(`${outDir}/oval-frame-plain.webp`);
  // soften the bouquet mask edge a little
  const Lb = await sharp(L, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  await sharp(Lb).webp({ quality: 90, alphaQuality: 100 }).toFile(`${outDir}/oval-frame-bouquet.webp`);
  // previews on a dark + light checker
  for (const [name, buf] of [["plain", F], ["bouquet", L]]) {
    const img = await sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
    await sharp({ create: { width: W, height: H, channels: 3, background: "#3a6" } }).composite([{ input: img }]).png().toFile(`${outDir}/prev-${name}.png`);
  }
  const both = await sharp(`${outDir}/oval-frame-plain.webp`).composite([{ input: `${outDir}/oval-frame-bouquet.webp` }]).png().toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#3a6" } }).composite([{ input: both }]).png().toFile(`${outDir}/prev-both.png`);
})();
