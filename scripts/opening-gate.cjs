/**
 * Ornamen adegan pembuka, dipotong dari dua bingkai isi undangan:
 *   node scripts/opening-gate.cjs <gapura-senja.jpg>
 * - gate.webp  : gapura ukir, tiang & pagar batu (langit/airnya transparan), dipakai sebagai
 *                border-image tiga potong. Irisan dalam px hasil: atas 820, bawah 579.
 * - peony.webp : bunga sudut dari page-frames/floral.webp; bidang di dalam garisnya diisi krem
 *                supaya tetap terbaca di atas panel marun.
 */
const sharp = require("sharp");
const path = require("path");
const img = path.join(__dirname, "../public/images");
const W = 1170;

// Tepi gapura (paruh kiri, px gambar asli 1512×2688); paruh kanan dicerminkan.
const EDGE =
  "M0 0H756V152C738 172 718 188 696 198C640 220 560 226 500 247C450 268 418 305 400 345C390 370 385 392 378 411C350 406 318 414 290 432C245 462 212 512 204 575C201 625 214 660 212 700C208 735 196 755 180 772L184 795L178 816C160 845 152 875 136 897L134 925L123 940V1032L117 1040V1958L122 1966V2052L150 2106V2188H296L285 2168L288 2150L305 2137L381 2141L378 2166L370 2180L372 2370L386 2392L396 2402L401 2455L368 2486L300 2492L205 2570L40 2688H0Z";

(async () => {
  const src = process.argv[2];
  const left = await sharp(src).extract({ left: 0, top: 0, width: 756, height: 2688 }).toBuffer();
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1512" height="2688" fill="#fff"><path d="${EDGE}"/><path d="${EDGE}" transform="translate(1512 0) scale(-1 1)"/></svg>`);
  const full = await sharp(src).composite([{ input: await sharp(left).flop().toBuffer(), left: 756, top: 0 }]).png().toBuffer();
  // Dicerahkan: lukisan asalnya senja, adegan pembuka siang.
  const bright = await sharp(full).modulate({ brightness: 1.32, saturation: 1.18 }).ensureAlpha().png().toBuffer();
  const cut = await sharp(bright).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const g = await sharp(cut).resize({ width: W }).webp({ quality: 80, alphaQuality: 90 }).toFile(path.join(img, "cover/gate.webp"));
  console.log("gate", g.width, g.height, g.size);

  const { data: d, info } = await sharp(path.join(img, "page-frames/floral.webp")).extract({ left: 94, top: 97, width: 474, height: 522 }).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const outside = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (outside[p] || d[p * 4 + 3] > 70) continue;
    outside[p] = 1;
    const x = p % w;
    const y = (p / w) | 0;
    if (x) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  const FILL = [247, 232, 210];
  const o = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = d[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) o[i * 4 + c] = d[i * 4 + c] * a + FILL[c] * (1 - a);
    o[i * 4 + 3] = outside[i] ? d[i * 4 + 3] : 255;
  }
  const p = await sharp(o, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 95 }).toFile(path.join(img, "cover/peony.webp"));
  console.log("peony", p.width, p.height, p.size);
})();
