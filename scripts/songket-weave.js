/**
 * Pita kain songket Palembang yang terasa alami (bukan piksel kaku):
 *  1. Motif digambar sebagai bentuk halus (SVG): sulur bergelombang berdaun, deret pucuk
 *     rebung berisi tunas berdaun & bunga tanjung, kuntum tabur di sela-selanya.
 *  2. Motif "ditenun": benang emas halus per baris pakan, kilau logam yang tidak rata,
 *     titik ikat acak, sutra burgundi bertekstur kepar.
 *  3. Kain sedikit melambai (drape) + rumbai benang emas/burgundi & jumbai di ujung tumpal.
 *
 * Jalankan: node scripts/songket-weave.js
 * Hasil: public/ornaments/palembang/songket-weave-top.webp (+ -bottom.webp, dibalik vertikal)
 */
const path = require("path");
const sharp = require("sharp");

const W = 1000;
const H = 210;
const CH = 148; // tinggi kain (sisanya rumbai)
const P = 100; // lebar satu tumpal

let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const f = (n) => n.toFixed(2);

/* ---------- 1. Motif emas (putih = benang emas) ---------- */
function motifSvg() {
  const g = [];
  // tepi atas & garis-garis pembatas
  g.push(`<rect x="0" y="0" width="${W}" height="6"/>`, `<rect x="0" y="9" width="${W}" height="1.6"/>`);
  g.push(`<rect x="0" y="38" width="${W}" height="2.2"/>`, `<rect x="0" y="133.5" width="${W}" height="1.4"/>`);
  g.push(`<rect x="0" y="137" width="${W}" height="${CH - 137}"/>`);
  g.push(`<rect x="0" y="0" width="4" height="${CH}"/>`, `<rect x="${W - 4}" y="0" width="4" height="${CH}"/>`);

  // sulur bergelombang berdaun (bunga cina / awan larat)
  let d = "M0 24";
  for (let x = 0; x < W; x += 50) d += ` C${x + 12} 13 ${x + 13} 13 ${x + 25} 24 C${x + 37} 35 ${x + 38} 35 ${x + 50} 24`;
  g.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="2"/>`);
  for (let x = 0; x < W; x += 50) {
    // daun kecil & ikal di puncak/lembah gelombang
    g.push(`<path d="M${x + 12.5} 15.5 c-2 -5 2 -7 5 -5 c-1 3 -3 4 -5 5z"/>`);
    g.push(`<path d="M${x + 37.5} 32.5 c2 5 -2 7 -5 5 c1 -3 3 -4 5 -5z"/>`);
    g.push(`<circle cx="${x + 25}" cy="17" r="1.6"/>`, `<circle cx="${x + 50}" cy="31" r="1.6"/>`);
  }

  for (let i = 0; i < W / P; i++) {
    const c = P / 2 + i * P;
    // pucuk rebung: garis ganda
    g.push(`<path d="M${c - 47} 44 L${c} 130 L${c + 47} 44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>`);
    g.push(`<path d="M${c - 37} 50 L${c} 117 L${c + 37} 50" fill="none" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>`);
    // tunas: batang & pasangan daun melengkung
    g.push(`<path d="M${c} 64 L${c} 112" stroke="#fff" stroke-width="1.5"/>`);
    for (const [y, w] of [
      [78, 20],
      [91, 14],
      [103, 8],
    ]) {
      for (const s of [-1, 1]) {
        g.push(
          `<path d="M${c} ${y} C${c + s * w * 0.3} ${y - 9} ${c + s * w * 0.8} ${y - 9} ${c + s * w} ${y - 4} C${c + s * w * 0.7} ${y - 1} ${c + s * w * 0.3} ${y + 1} ${c} ${y}Z"/>`,
        );
      }
    }
    // bunga tanjung lima kelopak di dasar tumpal
    const fy = 57;
    for (let k = 0; k < 5; k++) {
      const a = (k * 72 - 90) * (Math.PI / 180);
      g.push(
        `<ellipse cx="${f(c + Math.cos(a) * 4.6)}" cy="${f(fy + Math.sin(a) * 4.6)}" rx="2.4" ry="4.4" transform="rotate(${k * 72} ${f(c + Math.cos(a) * 4.6)} ${f(fy + Math.sin(a) * 4.6)})"/>`,
      );
    }
    g.push(`<circle cx="${c}" cy="${fy}" r="1.7" fill="#000"/>`);
    // kuntum tabur di sela tumpal
    const tx = i * P;
    if (i > 0) {
      for (let k = 0; k < 4; k++) {
        const a = k * 90 * (Math.PI / 180);
        g.push(`<ellipse cx="${f(tx + Math.cos(a) * 3.6)}" cy="${f(62 + Math.sin(a) * 3.6)}" rx="1.9" ry="3.4" transform="rotate(${k * 90 + 90} ${f(tx + Math.cos(a) * 3.6)} ${f(62 + Math.sin(a) * 3.6)})"/>`);
      }
      g.push(`<circle cx="${tx}" cy="88" r="2"/>`, `<circle cx="${tx}" cy="104" r="1.3"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" fill="#fff">${g.join("")}</svg>`;
}

/* ---------- 3b. Rumbai & jumbai (diwarnai langsung, tidak ditenun) ---------- */
function fringeSvg() {
  const g = [];
  for (let x = 3; x < W - 2; x += 2.6) {
    const len = 9 + rnd() * 9;
    const sway = (rnd() - 0.5) * 3;
    const gold = rnd() < 0.7;
    const col = gold ? `rgb(${190 + rnd() * 40 | 0},${150 + rnd() * 35 | 0},${80 + rnd() * 25 | 0})` : `rgb(${110 + rnd() * 25 | 0},${38 + rnd() * 10 | 0},${40 + rnd() * 10 | 0})`;
    g.push(`<path d="M${f(x)} ${CH - 1} q${f(sway * 0.3)} ${f(len / 2)} ${f(sway)} ${f(len)}" stroke="${col}" stroke-width="1.05" fill="none" stroke-linecap="round"/>`);
  }
  // jumbai emas di bawah ujung tiap tumpal
  for (let i = 0; i < W / P; i++) {
    const c = P / 2 + i * P;
    const len = 34 + rnd() * 8;
    for (let k = -4; k <= 4; k++) {
      const col = `rgb(${200 + rnd() * 40 | 0},${158 + rnd() * 35 | 0},${82 + rnd() * 25 | 0})`;
      g.push(`<path d="M${c} ${CH + 7} q${f(k * 0.9)} ${f(len * 0.5)} ${f(k * 1.6 + (rnd() - 0.5) * 1.5)} ${f(len - Math.abs(k) * 1.2)}" stroke="${col}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`);
    }
    g.push(`<ellipse cx="${c}" cy="${CH + 6}" rx="3.6" ry="4.2" fill="rgb(176,132,62)"/><ellipse cx="${c - 1}" cy="${CH + 4.6}" rx="1.4" ry="1.6" fill="rgb(246,226,166)"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${g.join("")}</svg>`;
}

const raw = async (svg) => (await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })).data;

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

(async () => {
  const motif = await raw(motifSvg());
  const fringe = await raw(fringeSvg());

  // kilau logam tak rata: jumlah beberapa gelombang acak (frekuensi rendah)
  const waves = Array.from({ length: 5 }, () => ({ fx: 0.004 + rnd() * 0.02, fy: 0.01 + rnd() * 0.04, p: rnd() * 6.28, a: 0.05 + rnd() * 0.06 }));
  const shine = (x, y) => 1 + waves.reduce((s, w) => s + w.a * Math.sin(x * w.fx + y * w.fy + w.p), 0);
  // titik ikat: tiap baris pakan punya jarak & fase acak
  const ROW = 3;
  const ties = Array.from({ length: Math.ceil(H / ROW) }, () => ({ gap: 7 + Math.floor(rnd() * 5), ph: Math.floor(rnd() * 12), tone: 0.9 + rnd() * 0.2 }));

  const DARK = [118, 84, 34];
  const MID = [204, 165, 92];
  const LIGHT = [252, 236, 184];
  const SILK = [124, 44, 46];
  const SILK_D = [84, 26, 30];

  // drape: kain melambai pelan, makin terasa ke bawah
  const dyOf = (x, y) => (Math.min(y, CH) / CH) * (3.2 * Math.sin((x / 330) * 6.283 + 1.1) + 1.3 * Math.sin((x / 97) * 6.283));
  const slopeOf = (x, y) => dyOf(x + 1, y) - dyOf(x - 1, y);

  const flat = new Float32Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const t = ties[Math.floor(y / ROW)];
    const prof = Math.sin((Math.PI * ((y % ROW) + 0.5)) / ROW);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const fa = fringe[i + 3] / 255;
      if (y >= CH) {
        if (fa > 0) {
          const s = shine(x, y) * (0.85 + 0.25 * Math.sin((x + y) * 0.9));
          flat.set([fringe[i] * s, fringe[i + 1] * s, fringe[i + 2] * s, fa * 255], i);
        }
        continue;
      }
      const m = motif[i + 3] / 255;
      // sutra kepar
      const tw = (x + y * 2) % 5 === 0 ? 0.9 : 1;
      let silk = mix(SILK_D, SILK, 0.75 + 0.25 * Math.sin((x / W) * Math.PI)).map((v) => v * tw * (y % 2 ? 0.97 : 1.02));
      // benang emas melayang
      const sh = shine(x, y) * t.tone;
      let gold = mix(DARK, MID, prof);
      if (prof > 0.75) gold = mix(gold, LIGHT, (prof - 0.75) * 2.6 * (sh - 0.75));
      gold = gold.map((v) => v * sh);
      if ((x + t.ph) % t.gap === 0) gold = mix(gold, DARK, 0.5);
      const n = 1 + (rnd() - 0.5) * 0.06;
      const c = mix(silk, gold, m).map((v) => v * n);
      flat.set([c[0], c[1], c[2], 255], i);
    }
  }

  // terapkan drape (interpolasi linear vertikal) + cahaya dari kemiringan lipatan
  const out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sy = y - dyOf(x, y);
      const y0 = Math.floor(sy);
      const fy = sy - y0;
      const o = (y * W + x) * 4;
      if (y0 < 0 || y0 + 1 >= H) continue;
      const a = (y0 * W + x) * 4;
      const b = ((y0 + 1) * W + x) * 4;
      const light = 1 + slopeOf(x, y) * 0.9;
      for (let k = 0; k < 4; k++) {
        const v = flat[a + k] * (1 - fy) + flat[b + k] * fy;
        out[o + k] = Math.max(0, Math.min(255, k < 3 ? v * light : v));
      }
    }
  }

  const dir = path.join(__dirname, "..", "public", "ornaments", "palembang");
  const opt = { raw: { width: W, height: H, channels: 4 } };
  // bayangan lembut di bawah kain agar terasa menggantung di atas kertas
  const alpha = await sharp(out, opt).extractChannel(3).raw().toBuffer();
  alpha.fill(0, (CH + 5) * W); // bayangan hanya dari kain, bukan rumbai
  const shadow = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(5).extractChannel(0).raw().toBuffer();
  const shadowRgba = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const sy = Math.floor(p / W) - 4;
    const src = sy >= 0 ? shadow[sy * W + (p % W)] : 0;
    shadowRgba.set([61, 30, 24, src * 0.2], p * 4);
  }
  const final = await sharp(shadowRgba, opt).composite([{ input: out, raw: opt.raw }]).raw().toBuffer();

  const res = await Promise.all([
    sharp(final, opt).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, "songket-weave-top.webp")),
    sharp(final, opt).flip().webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, "songket-weave-bottom.webp")),
  ]);
  console.log(`${W}×${H}`, res.map((r) => `${r.size} B`).join(", "));
})();
