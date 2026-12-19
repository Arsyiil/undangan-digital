/**
 * Bingkai isi undangan yang dipahat dari lukisan gapura yang sama dengan latarnya.
 *   node scripts/carved-frames.cjs <gapura-senja.jpg>
 *
 * - photo-gate.webp : gapura kecil berlubang lengkung untuk foto (Our Story & galeri).
 * - carved.webp     : kisi bunga tanjung, border-image sembilan potong (video, jembatan, rekening).
 * Angka di bawah adalah koordinat piksel pada lukisan 1512 x 2688.
 */
const sharp = require("sharp");
const path = require("path");

const out = path.join(__dirname, "../public/images/page-frames");
const O = 17; // garis luar ukiran
const BAND = 100; // tepi dalam pita kisi
const POST = 119; // tepi dalam tiang (pita + garis gelap)
const CX = 756; // sumbu simetri
const SPRING = 755; // kaki lengkung, tepat di atas kepala tiang
const PV = 62; // panjang satu bunga kisi tegak
const REPEAT = 17;
const tone = (img) => img.modulate({ brightness: 1.3, saturation: 1.12 });

(async () => {
  // Tiang lukisan makin ke bawah makin gelap; pitanya diratakan seterang bagian atasnya.
  const raw = await sharp(process.argv[2]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = raw;
  const mean = (y0) => {
    let s = 0;
    for (let y = y0; y < y0 + PV; y++) for (let x = O; x < POST; x++) s += data[(y * info.width + x) * 3];
    return s / (PV * (POST - O));
  };
  const ref = mean(258);
  const gain = Array.from({ length: SPRING }, (_, y) => (y < 258 + PV / 2 ? 1 : ref / mean(Math.min(SPRING - PV, Math.round(y - PV / 2)))));
  for (let y = 0; y < SPRING; y++) for (let x = O; x < POST; x++) for (let c = 0; c < 3; c++) { const k = (y * info.width + x) * 3 + c; data[k] = Math.min(255, data[k] * gain[y]); }
  const src = await sharp(data, { raw: info }).png().toBuffer();
  const cut = (left, top, width, height) => sharp(src).extract({ left, top, width, height });

  /* ---------- gapura kecil ---------- */
  const half = CX - O;
  const foot = 258 - O; // sudut bawah = cerminan sudut atas beserta sulurnya
  const H = SPRING - O + REPEAT * PV + foot;
  const layers = [{ input: await cut(O, O, half, SPRING - O).png().toBuffer(), left: 0, top: 0 }];
  const post = await cut(O, SPRING - PV, POST - O, PV).png().toBuffer();
  for (let i = 0; i < REPEAT; i++) layers.push({ input: post, left: 0, top: SPRING - O + i * PV });
  layers.push({ input: await cut(O, O, POST - O, foot).flip().png().toBuffer(), left: 0, top: H - foot });
  // Pita bawah; garis gelap dalamnya diambil di kolom yang tidak tersentuh pucuk lengkung.
  layers.push({ input: await cut(POST, O, CX - POST, BAND - O).flip().png().toBuffer(), left: POST - O, top: H - (BAND - O) });
  layers.push({ input: await sharp(await cut(300, BAND, 8, POST - BAND).flip().png().toBuffer()).resize(CX - POST, POST - BAND, { fit: "fill" }).png().toBuffer(), left: POST - O, top: H - (POST - O) });
  const left = await sharp({ create: { width: half, height: H, channels: 3, background: "#2a0c0d" } }).composite(layers).png().toBuffer();
  const full = await sharp({ create: { width: half * 2, height: H, channels: 3, background: "#2a0c0d" } })
    .composite([{ input: left, left: 0, top: 0 }, { input: await sharp(left).flop().png().toBuffer(), left: half, top: 0 }])
    .png().toBuffer();

  // Lubang lengkung: menyusuri sisi dalam lis krem dari pucuk ke kaki, lalu melebar ke tiang.
  const L = [[CX, 163], "Q", [712, 203], [640, 222], "Q", [560, 238], [503, 254], "Q", [440, 285], [408, 340], "Q", [390, 375], [380, 411], "Q", [330, 412], [290, 444], "Q", [228, 500], [214, 580], "Q", [206, 625], [210, 680], "Q", [206, 728], [172, SPRING]];
  const at = (m) => ([x, y]) => `${(m ? 2 * half - (x - O) : x - O).toFixed(1)} ${(y - O).toFixed(1)}`;
  const side = (m) => L.map((p, i) => (p === "Q" ? "Q" : i === 0 ? `M${at(m)(p)}` : at(m)(p))).join(" ");
  const floor = H - (POST - O);
  const hole = [false, true].map((m) => `<path d="${side(m)} L${at(m)([POST, SPRING])} L${m ? 2 * half - (POST - O) : POST - O} ${floor} L${half} ${floor} Z"/>`).join("");
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${half * 2}" height="${H}"><g fill="#000" stroke="#000" stroke-width="1">${hole}</g></svg>`);
  const gate = await tone(sharp(full)).png().toBuffer();
  const holed = await sharp(gate).ensureAlpha().composite([{ input: mask, blend: "dest-out" }]).png().toBuffer();
  const g = await sharp(holed).resize({ width: 820 }).webp({ quality: 80, alphaQuality: 90 }).toFile(path.join(out, "photo-gate.webp"));
  console.log("photo-gate", g.width, g.height, g.size);

  /* ---------- kisi sembilan potong ---------- */
  const C = BAND - O;
  const cell = 86 - O; // kotak bunga sudut, sebelum sulur dimulai
  const PH = 63;
  const N = C * 2 + PH;
  const M = C * 2 + PV;
  const tl = await sharp(await cut(O, O, C, C).png().toBuffer())
    .composite([
      { input: await cut(268 - (C - cell), O, C - cell, cell).png().toBuffer(), left: cell, top: 0 },
      { input: await cut(O, 320 - (C - cell), cell, C - cell).png().toBuffer(), left: 0, top: cell },
    ]).png().toBuffer();
  const top = await cut(268, O, PH, C).png().toBuffer();
  const lf = await cut(O, 320, C, PV).png().toBuffer();
  const flip = (b, v, h) => { let s = sharp(b); if (v) s = s.flip(); if (h) s = s.flop(); return s.png().toBuffer(); };
  const nine = await sharp({ create: { width: N, height: M, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: tl, left: 0, top: 0 }, { input: await flip(tl, false, true), left: N - C, top: 0 },
      { input: await flip(tl, true, false), left: 0, top: M - C }, { input: await flip(tl, true, true), left: N - C, top: M - C },
      { input: top, left: C, top: 0 }, { input: await flip(top, true, false), left: C, top: M - C },
      { input: lf, left: 0, top: C }, { input: await flip(lf, false, true), left: N - C, top: C },
    ]).png().toBuffer();
  const c = await tone(sharp(nine)).webp({ quality: 86 }).toFile(path.join(out, "carved.webp"));
  console.log("carved", c.width, c.height, c.size, "irisan", C);
})();
