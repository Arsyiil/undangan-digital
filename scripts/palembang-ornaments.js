// Jalankan: node scripts/palembang-ornaments.js <folder-keluaran>
//   lalu salin ornament-bottom.webp → public/ornaments/palembang/pucuk-rebung-lakuer.webp
//   dan edge-wash.webp → public/ornaments/palembang/sapuan-tepi.webp
// Ornamen cat air "Adat Palembang Minimalis": Pucuk Rebung + sulur Lakuer + sapuan tepi.
// Digambar sebagai SVG lalu di-raster dengan sharp (librsvg) memakai filter cat air.
const sharp = require('sharp');
const fs = require('fs');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const BURG = '#7A2E2E', BURG_L = '#9B4A44', BURG_D = '#5E2020';
const GOLD = '#C5A059', GOLD_D = '#A8843F', GOLD_L = '#E0C48A';
const CHAMP = '#E6D5C1', CHAMP_D = '#D6BC9A';

// Acak deterministik
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);

/* ---------- Filter cat air ---------- */
const FILTERS = `
<filter id="wash" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="4" seed="7" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="2.2" result="soft"/>
  <feMorphology in="soft" operator="erode" radius="4" result="er"/>
  <feGaussianBlur in="er" stdDeviation="4" result="erb"/>
  <feComposite in="soft" in2="erb" operator="arithmetic" k1="0" k2="1" k3="-0.5" k4="0" result="edge"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="3" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.55 1.2" result="grainA"/>
  <feComposite in="edge" in2="grainA" operator="in"/>
</filter>
<filter id="ink" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="11" result="w"/>
  <feDisplacementMap in="SourceGraphic" in2="w" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="0.7" result="s"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="21" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.5 1.15" result="gA"/>
  <feComposite in="s" in2="gA" operator="in"/>
</filter>
<filter id="bigwash" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="4" seed="5" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="7" result="soft"/>
  <feGaussianBlur in="soft" stdDeviation="16" result="erb"/>
  <feComposite in="soft" in2="erb" operator="arithmetic" k1="0" k2="1" k3="-0.45" k4="0" result="edge"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="9" result="bloom"/>
  <feColorMatrix in="bloom" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.55" result="bloomA"/>
  <feComposite in="edge" in2="bloomA" operator="in" result="b2"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="4" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.3" result="grainA"/>
  <feComposite in="b2" in2="grainA" operator="in"/>
</filter>
<filter id="washSm" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="13" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feGaussianBlur in="d" stdDeviation="0.9" result="soft"/>
  <feMorphology in="soft" operator="erode" radius="1.5" result="er"/>
  <feGaussianBlur in="er" stdDeviation="2" result="erb"/>
  <feComposite in="soft" in2="erb" operator="arithmetic" k1="0" k2="1" k3="-0.3" k4="0" result="edge"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="8" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.45 1.15" result="grainA"/>
  <feComposite in="edge" in2="grainA" operator="in"/>
</filter>
<filter id="fleck" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="0.5"/>
</filter>
<radialGradient id="goldleaf" cx="35%" cy="30%" r="80%">
  <stop offset="0" stop-color="${GOLD_L}"/><stop offset="0.55" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_D}"/>
</radialGradient>`;

/* ---------- Bentuk dasar ---------- */
// Daun runcing: pangkal (x,y), arah sudut a (derajat, 0 = kanan), panjang L, lebar W
function leaf(x, y, a, L, W, curl = 0.25) {
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const tip = P(L, L * curl * 0.3), m1 = P(L * 0.45, -W), m2 = P(L * 0.55, W * 0.8);
  return `M${f(x)},${f(y)} Q${f(m1[0])},${f(m1[1])} ${f(tip[0])},${f(tip[1])} Q${f(m2[0])},${f(m2[1])} ${f(x)},${f(y)}Z`;
}
// Bunga tanjung: bintang 5 kelopak runcing (khas ukiran Lakuer)
function tanjung(cx, cy, R, rot = -90) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = ((rot + i * 72) * Math.PI) / 180, a1 = a - 0.42, a2 = a + 0.42;
    const tip = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
    const b1 = [cx + R * 0.42 * Math.cos(a1), cy + R * 0.42 * Math.sin(a1)];
    const b2 = [cx + R * 0.42 * Math.cos(a2), cy + R * 0.42 * Math.sin(a2)];
    d += `M${f(cx)},${f(cy)} Q${f(b1[0])},${f(b1[1])} ${f(tip[0])},${f(tip[1])} Q${f(b2[0])},${f(b2[1])} ${f(cx)},${f(cy)}Z `;
  }
  return d;
}
// Teratai kuncup (kipas 5 kelopak) berpangkal di (x,y) menghadap ke atas
function lotus(x, y, s) {
  const p = (dx, h, w) => `M${f(x)},${f(y)} C${f(x + dx - w)},${f(y - h * 0.4)} ${f(x + dx - w * 0.6)},${f(y - h)} ${f(x + dx)},${f(y - h)} C${f(x + dx + w * 0.6)},${f(y - h)} ${f(x + dx + w)},${f(y - h * 0.4)} ${f(x)},${f(y)}Z `;
  return p(0, 34 * s, 10 * s) + p(-15 * s, 26 * s, 9 * s) + p(15 * s, 26 * s, 9 * s) + p(-26 * s, 15 * s, 8 * s) + p(26 * s, 15 * s, 8 * s);
}
// Sulur gelung: batang melengkung keluar-naik dari (x0,y0), lalu menggulung ke atas & ke dalam.
// dir = +1 ke kanan, -1 ke kiri.
function sulur(x0, y0, dir, len, turns = 1.25, lift = 0.3) {
  const pts = [];
  const R0 = len * 0.24, ex = x0 + dir * len, ey = y0 - len * lift;
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    pts.push([x0 + dir * len * t, y0 - len * lift * (t * t * (3 - 2 * t)) - Math.sin(t * Math.PI) * len * 0.08]);
  }
  const cx = ex, cy = ey - R0;
  for (let i = 1; i <= 80; i++) {
    const t = i / 80, th = Math.PI / 2 - t * turns * 2 * Math.PI, R = R0 * (1 - t * 0.75);
    pts.push([cx + dir * R * Math.cos(th), cy + R * Math.sin(th)]);
  }
  return { d: 'M' + pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' L'), pts, center: [cx, cy] };
}

/* ---------- Pucuk rebung ---------- */
// Segitiga tumpal berpangkal di garis y=base, puncak di (cx, base-h)
function pucuk(cx, base, w, h, detail) {
  const ink = [], wash = [], washGold = [];
  const L = cx - w / 2, R = cx + w / 2, top = base - h;
  ink.push(`<path d="M${f(L)},${f(base)} L${f(cx)},${f(top)} L${f(R)},${f(base)}" fill="none" stroke="${GOLD_D}" stroke-width="${detail ? 3.2 : 2.6}" stroke-linejoin="round"/>`);
  const k = detail ? 13 : 10; // garis dalam
  const iL = L + k * 1.6, iR = R - k * 1.6, iTop = top + k * 2.6;
  ink.push(`<path d="M${f(iL)},${f(base - 4)} L${f(cx)},${f(iTop)} L${f(iR)},${f(base - 4)}" fill="none" stroke="${GOLD}" stroke-width="1.4" stroke-linejoin="round"/>`);
  // isi burgundi encer
  wash.push(`<path d="M${f(iL + 4)},${f(base - 6)} L${f(cx)},${f(iTop + 8)} L${f(iR - 4)},${f(base - 6)}Z" fill="${BURG}" opacity="${detail ? 0.74 : 0.62}"/>`);
  // batang rebung + daun berpasangan
  const sTop = iTop + h * 0.16;
  ink.push(`<path d="M${f(cx)},${f(base - 8)} L${f(cx)},${f(sTop)}" stroke="${GOLD_D}" stroke-width="2" fill="none"/>`);
  const pairs = detail ? 4 : 3;
  for (let i = 0; i < pairs; i++) {
    const t = (i + 0.6) / (pairs + 0.4), y = base - 14 - t * (base - 14 - sTop) * 0.92;
    const sz = (1 - t * 0.55) * w * 0.2;
    wash.push(`<path d="${leaf(cx, y, -150, sz, sz * 0.32)} ${leaf(cx, y, -30, sz, sz * 0.32, -0.25)}" fill="${BURG_D}" opacity="0.92"/>`);
  }
  if (detail) {
    washGold.push(`<path d="${tanjung(cx, sTop - 4, w * 0.085)}" fill="${GOLD}" opacity="0.95"/>`);
    wash.push(`<path d="${lotus(cx, base - 6, w * 0.011)}" fill="${BURG_L}" opacity="0.85"/>`);
  } else {
    washGold.push(`<circle cx="${f(cx)}" cy="${f(sTop - 3)}" r="${f(w * 0.035)}" fill="${GOLD}"/>`);
  }
  return { ink, wash, washGold };
}

/* ---------- Komposisi ornamen tengah-bawah (pucuk menghadap atas) ---------- */
function ornamentBottom() {
  const W = 1000, H = 430, base = 392, cx = W / 2;
  const R = rng(42);
  const ink = [], wash = [], washGold = [], flecks = [];

  const main = pucuk(cx, base, 230, 300, true);
  const sideL = pucuk(cx - 168, base, 112, 168, false);
  const sideR = pucuk(cx + 168, base, 112, 168, false);
  for (const p of [main, sideL, sideR]) { ink.push(...p.ink); wash.push(...p.wash); washGold.push(...p.washGold); }

  // sulur Lakuer ke kiri & kanan
  for (const dir of [-1, 1]) {
    const x0 = cx + dir * 226;
    const s = sulur(x0, base - 8, dir, 150, 1.2, 0.42);
    ink.push(`<path d="${s.d}" fill="none" stroke="${GOLD_D}" stroke-width="2.6" stroke-linecap="round"/>`);
    // daun berselang di sepanjang batang (menghadap keluar-atas / bawah)
    for (const [i, side, L] of [[10, -1, 40], [20, 1, 34], [30, -1, 36], [40, 1, 28], [48, -1, 26]]) {
      const p = s.pts[i], q = s.pts[i + 2];
      const ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + side * 58 * dir;
      wash.push(`<path d="${leaf(p[0], p[1], ang, L, L * 0.34, side * 0.4)}" fill="${i % 20 ? BURG : BURG_D}" opacity="0.85"/>`);
    }
    // cabang kecil dengan bunga tanjung burgundi
    const m = s.pts[26], bx = m[0] - dir * 6, by = m[1] - 52;
    ink.push(`<path d="M${f(m[0])},${f(m[1])} Q${f(m[0] + dir * 10)},${f(m[1] - 30)} ${f(bx)},${f(by)}" fill="none" stroke="${GOLD_D}" stroke-width="1.6"/>`);
    wash.push(`<path d="${tanjung(bx, by, 17)}" fill="${BURG_L}" opacity="0.9"/>`);
    washGold.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="4" fill="${GOLD}"/>`);
    // tanjung emas di pusat gulungan
    washGold.push(`<path d="${tanjung(s.center[0], s.center[1], 13, -90)}" fill="${GOLD}"/>`);
    // sulur kecil yang menjuntai di ujung pita
    const s2 = sulur(x0 + dir * 150, base - 2, dir, 70, 1.1, 0.12);
    ink.push(`<path d="${s2.d}" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`);
  }

  // pita dasar: garis emas + deret gigi pucuk rebung kecil, memudar ke ujung
  ink.push(`<path d="M60,${base + 6} L940,${base + 6}" stroke="${GOLD_D}" stroke-width="1.8"/>`);
  ink.push(`<path d="M90,${base + 30} L910,${base + 30}" stroke="${GOLD}" stroke-width="1"/>`);
  let teeth = '';
  for (let x = 96; x < 904; x += 26) teeth += `M${x},${base + 28} L${x + 13},${base + 10} L${x + 26},${base + 28} `;
  ink.push(`<path d="${teeth}" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linejoin="round"/>`);
  for (let x = 109; x < 904; x += 26) wash.push(`<circle cx="${x}" cy="${base + 22}" r="2.6" fill="${BURG}" opacity="0.55"/>`);

  // sapuan sampanye di belakang
  const back = `<ellipse cx="${cx}" cy="${base - 60}" rx="330" ry="120" fill="${CHAMP}" opacity="0.75"/>
    <ellipse cx="${cx - 250}" cy="${base - 20}" rx="170" ry="70" fill="${CHAMP_D}" opacity="0.45"/>
    <ellipse cx="${cx + 250}" cy="${base - 20}" rx="170" ry="70" fill="${CHAMP_D}" opacity="0.45"/>`;

  // serpih daun emas
  for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI, rr = 120 + R() * 360;
    const x = cx + Math.cos(a) * rr * (R() < 0.5 ? -1 : 1), y = base - Math.sin(a) * rr * 0.55 + (R() - 0.5) * 40;
    const s = R() < 0.85 ? 0.8 + R() * 2.2 : 3 + R() * 3.5;
    if (s > 3) {
      const pts = Array.from({ length: 5 }, (_, j) => { const t = (j / 5) * Math.PI * 2 + R() * 0.8; const q = s * (0.6 + R() * 0.7); return `${f(x + Math.cos(t) * q)},${f(y + Math.sin(t) * q)}`; });
      flecks.push(`<polygon points="${pts.join(' ')}" fill="url(#goldleaf)" opacity="${f(0.75 + R() * 0.25)}"/>`);
    } else flecks.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${GOLD}" opacity="${f(0.5 + R() * 0.5)}"/>`);
  }

  // masker pudar di ujung pita
  const mask = `<linearGradient id="fadeX" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.16" stop-color="#fff"/><stop offset="0.84" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="fade"><rect width="${W}" height="${H}" fill="url(#fadeX)"/></mask>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FILTERS}${mask}</defs>
    <g mask="url(#fade)">
      <g filter="url(#bigwash)" opacity="0.9">${back}</g>
      <g filter="url(#wash)">${wash.join('')}</g>
      <g filter="url(#wash)" opacity="0.95">${washGold.join('')}</g>
      <g filter="url(#ink)">${ink.join('')}</g>
      <g filter="url(#fleck)">${flecks.join('')}</g>
    </g></svg>`;
}

/* ---------- Sapuan tepi halaman (9:16) ---------- */
function edgeWash() {
  const W = 1080, H = 1920, R = rng(7);
  const blobs = [], deep = [], flecks = [];
  const blob = (x, y, rx, ry, c, o) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" opacity="${o}"/>`;
  // sudut & sisi
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    blobs.push(blob(x, y, 360 + R() * 80, 300 + R() * 80, CHAMP, 0.85));
    deep.push(blob(x + (x ? -60 : 60), y + (y ? -50 : 50), 170, 130, CHAMP_D, 0.6));
  }
  for (let i = 0; i < 7; i++) {
    const y = 240 + i * 240 + (R() - 0.5) * 80;
    blobs.push(blob(-30, y, 120 + R() * 70, 140 + R() * 60, CHAMP, 0.55));
    blobs.push(blob(W + 30, y + 90, 120 + R() * 70, 140 + R() * 60, CHAMP, 0.55));
  }
  // semburat burgundi sangat encer di sudut atas & bawah
  deep.push(blob(80, 60, 120, 80, BURG, 0.1), blob(W - 80, 60, 120, 80, BURG, 0.1), blob(80, H - 60, 120, 80, BURG, 0.1), blob(W - 80, H - 60, 120, 80, BURG, 0.1));
  // serpih emas di sekitar sapuan (tidak di tengah)
  for (let i = 0; i < 260; i++) {
    let x, y;
    do { x = R() * W; y = R() * H; } while (Math.abs(x - W / 2) < W * 0.3 && Math.abs(y - H / 2) < H * 0.36);
    const s = R() < 0.9 ? 0.8 + R() * 2.4 : 3 + R() * 4;
    flecks.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${s > 3 ? 'url(#goldleaf)' : GOLD}" opacity="${f(0.35 + R() * 0.55)}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FILTERS}</defs>
    <g filter="url(#bigwash)">${blobs.join('')}</g>
    <g filter="url(#bigwash)">${deep.join('')}</g>
    <g filter="url(#fleck)">${flecks.join('')}</g></svg>`;
}

/* ---------- Sudut Lakuer (kiri-atas) — untuk latar burgundi: ukiran emas seperti lakuer merah-emas ---------- */
function lakuerCorner() {
  const W = 520, H = 520, R = rng(17);
  const ink = [], wash = [], dark = [], flecks = [];
  // Separuh sisi atas; sisi kiri = cermin terhadap diagonal (simetris).
  ink.push(`<path d="M30,30 L480,30" stroke="${GOLD_D}" stroke-width="7"/>`, `<path d="M62,50 L430,50" stroke="${GOLD}" stroke-width="3"/>`);
  // deret gigi pucuk rebung kecil di bawah garis
  let teeth = '';
  for (let x = 160; x < 400; x += 30) teeth += `M${x},50 L${x + 15},72 L${x + 30},50 `;
  ink.push(`<path d="${teeth}" fill="none" stroke="${GOLD}" stroke-width="2.6" stroke-linejoin="round"/>`);
  // sulur yang menjuntai di bawah garis, menggulung ke dalam
  const y0 = 92, sl = sulur(130, y0, 1, 170, 1.25, 0.36);
  const flip = (d) => `<g transform="translate(0,${2 * y0}) scale(1,-1)">${d}</g>`;
  ink.push(flip(`<path d="${sl.d}" fill="none" stroke="${GOLD_D}" stroke-width="5.5" stroke-linecap="round"/>`));
  const lv = [];
  for (const [i, side, L] of [[12, -1, 50], [22, 1, 44], [32, -1, 42], [42, 1, 34]]) {
    const a = sl.pts[i], b = sl.pts[i + 2];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + side * 58;
    lv.push(`<path d="${leaf(a[0], a[1], ang, L, L * 0.38, side * 0.4)}" fill="${GOLD}" opacity="0.95"/>`);
  }
  wash.push(flip(lv.join('')));
  wash.push(flip(`<path d="${tanjung(sl.center[0], sl.center[1], 18)}" fill="${GOLD_L}"/>`));
  dark.push(flip(`<circle cx="${f(sl.center[0])}" cy="${f(sl.center[1])}" r="5" fill="${BURG_D}"/>`));
  // kuncup di cabang
  const m = sl.pts[28];
  ink.push(flip(`<path d="M${f(m[0])},${f(m[1])} Q${f(m[0] + 10)},${f(m[1] - 30)} ${f(m[0] - 4)},${f(m[1] - 52)}" fill="none" stroke="${GOLD}" stroke-width="3.4"/>`));
  wash.push(flip(`<path d="${tanjung(m[0] - 4, m[1] - 58, 20)}" fill="${GOLD}" opacity="0.95"/>`));
  const half = { ink: ink.join(''), wash: wash.join(''), dark: dark.join('') };
  const mirror = (g) => `${g}<g transform="matrix(0,1,1,0,0,0)">${g}</g>`;

  // Bunga lakuer di sudut (simetris di diagonal): tanjung besar + roset kelopak
  let rosette = '';
  for (let k = 0; k < 8; k++) rosette += leaf(84, 84, k * 45 + 22.5, 56, 17, 0);
  const corner = {
    wash: `<path d="${rosette}" fill="${GOLD}" opacity="0.85"/><path d="${tanjung(84, 84, 36, -45)}" fill="${GOLD_L}"/>`,
    dark: `<path d="${tanjung(84, 84, 16, -45 + 36)}" fill="${BURG_D}" opacity="0.9"/><circle cx="84" cy="84" r="6" fill="${GOLD}"/>`,
    ink: '',
  };
  for (let i = 0; i < 46; i++) {
    const t = R(), along = 90 + t * 330, off = 70 + R() * 70, onTop = R() < 0.5;
    const x = onTop ? along : off, y = onTop ? off : along, sz = R() < 0.85 ? 1.6 + R() * 2.4 : 4 + R() * 3;
    flecks.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="${sz > 4 ? 'url(#goldleaf)' : GOLD_L}" opacity="${f(0.45 + R() * 0.5)}"/>`);
  }
  const fadeMask = `<radialGradient id="cf" cx="0" cy="0" r="1" gradientUnits="objectBoundingBox"><stop offset="0.62" stop-color="#fff"/><stop offset="0.98" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="cfade"><rect width="${W}" height="${H}" fill="url(#cf)"/></mask>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FILTERS}${fadeMask}</defs>
    <g mask="url(#cfade)">
      <g filter="url(#washSm)">${mirror(half.wash)}${corner.wash}</g>
      <g filter="url(#washSm)">${mirror(half.dark)}${corner.dark}</g>
      <g filter="url(#ink)">${mirror(half.ink)}${corner.ink}</g>
      <g filter="url(#fleck)">${flecks.join('')}</g>
    </g></svg>`;
}

/* ---------- Pemisah judul: tanjung di tengah + sulur kiri-kanan (emas, aksen burgundi) ---------- */
function lakuerDivider() {
  const W = 440, H = 130, cx = W / 2, cy = 66;
  const ink = [], wash = [], dark = [];
  for (const dir of [-1, 1]) {
    const sl = sulur(cx + dir * 34, cy + 8, dir, 120, 1.15, 0.24);
    ink.push(`<path d="${sl.d}" fill="none" stroke="${GOLD_D}" stroke-width="5" stroke-linecap="round"/>`);
    for (const [i, side, L] of [[14, -1, 36], [28, 1, 30], [40, -1, 26]]) {
      const a = sl.pts[i], b = sl.pts[i + 2];
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + side * 58 * dir;
      wash.push(`<path d="${leaf(a[0], a[1], ang, L, L * 0.4, side * 0.4)}" fill="${GOLD}" opacity="0.95"/>`);
    }
    wash.push(`<path d="${tanjung(sl.center[0], sl.center[1], 14)}" fill="${GOLD_L}"/>`);
    dark.push(`<circle cx="${f(sl.center[0])}" cy="${f(sl.center[1])}" r="4" fill="${BURG}"/>`);
    ink.push(`<circle cx="${cx + dir * 206}" cy="${cy + 8}" r="5" fill="${GOLD}"/>`);
  }
  // bunga tengah: roset emas + tanjung burgundi
  let ros = '';
  for (let k = 0; k < 8; k++) ros += leaf(cx, cy, k * 45 + 22.5, 38, 13, 0);
  wash.push(`<path d="${ros}" fill="${GOLD}" opacity="0.9"/>`);
  dark.push(`<path d="${tanjung(cx, cy, 23)}" fill="${BURG}" opacity="0.95"/>`);
  ink.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="${GOLD_L}"/><path d="M${cx},${cy - 60} L${cx + 8},${cy - 50} L${cx},${cy - 40} L${cx - 8},${cy - 50}Z" fill="${GOLD_D}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FILTERS}</defs>
    <g filter="url(#washSm)">${wash.join('')}</g>
    <g filter="url(#washSm)">${dark.join('')}</g>
    <g filter="url(#ink)">${ink.join('')}</g></svg>`;
}

(async () => {
  // Argumen ke-2 (opsional): nama ornamen yang dirender, dipisah koma.
  const only = process.argv[3] ? process.argv[3].split(',') : null;
  const jobs = [
    ['ornament-bottom', ornamentBottom, 900],
    ['edge-wash', edgeWash, 720],
    ['lakuer-corner', lakuerCorner, 360],
    ['lakuer-divider', lakuerDivider, 260],
  ].filter(([n]) => !only || only.includes(n));
  for (const [name, make, width] of jobs) {
    const svg = make();
    fs.writeFileSync(`${OUT}/${name}.svg`, svg);
    const png = await sharp(Buffer.from(svg), { density: name === 'edge-wash' ? 72 : 144 }).png().toBuffer();
    await sharp(png).resize({ width }).webp({ quality: 84, alphaQuality: 90 }).toFile(`${OUT}/${name}.webp`);
    await sharp(png).resize({ width: 700 }).flatten({ background: '#FAF6F0' }).jpeg({ quality: 90 }).toFile(`${OUT}/${name}-preview.jpg`);
    const m = await sharp(`${OUT}/${name}.webp`).metadata();
    console.log(name, m.width, m.height, Math.round(fs.statSync(`${OUT}/${name}.webp`).size / 1024) + 'KB');
  }
})();
