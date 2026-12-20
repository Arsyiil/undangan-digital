/**
 * Lukisan Ampera bernada marun, sewarna halaman merah (page-frames/gapura.webp), + mask airnya (untuk WaterCanvas).
 *   node scripts/ampera-marun.cjs [folder]
 *   → public/images/cover/ampera-marun.webp, ampera-water-mask.webp
 * Goresan tinta & tekstur cat air dipertahankan; hanya warna kertasnya yang diganti gradasi marun.
 */
const sharp = require("sharp");
const path = require("path");
const dir = path.join(__dirname, "../public/images/cover/");
const out = process.argv[2] ? process.argv[2] + "/" : dir;

/** Gradasi dari atas ke bawah: marun gelap, memudar di cakrawala, lalu air yang kembali gelap. */
const STOPS = [
  [0, "#4a1a20"], [0.2, "#5c262b"], [0.4, "#723935"], [0.56, "#8a5046"], [0.66, "#a26b59"], [0.69, "#a6715c"],
  [0.71, "#86504a"], [0.78, "#69322f"], [0.88, "#4c1b1e"], [1, "#3a1014"],
].map(([at, hex]) => [at, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]);
const SUN = { x: 752, y: 1520, r: 62 };
/** Tepi air pada lukisan 1440×2560: mengikuti sisi bawah jembatan dan kaki tiap pilar. */
const WATER =
  "0,2075 130,2033 260,2005 347,1994 342,2078 327,2086 327,2130 420,2149 540,2161 612,2161 667,2144 667,2100 654,2090 644,1993 627,1985 627,1964 700,1934 780,1907 856,1890 852,1955 838,1962 838,1984 930,2000 1040,2003 1092,1995 1092,1970 1082,1960 1072,1895 1060,1890 1060,1877 1110,1852 1143,1845 1131,1895 1131,1915 1230,1921 1288,1919 1288,1900 1283,1868 1440,1876 1440,2560 0,2560";

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function sky(t) {
  let i = 1;
  while (i < STOPS.length - 1 && t > STOPS[i][0]) i++;
  const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i];
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return ca.map((v, c) => v + (cb[c] - v) * k);
}

(async () => {
  const src = sharp(path.join(__dirname, "art/ampera-sky.webp")).removeAlpha();
  const { data: px, info } = await src.clone().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  // Terang rata-rata setempat: memisahkan goresan & awan dari warna kertas.
  const soft = await src.clone().greyscale().resize(W / 8, H / 8).blur(14).resize(W, H, { kernel: "cubic" }).extractChannel(0).raw().toBuffer();
  for (let y = 0; y < H; y++) {
    const base = sky(y / H);
    for (let x = 0; x < W; x++) {
      const i = y * W + x, p = i * 3;
      const r = px[p], g = px[p + 1], b = px[p + 2];
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      const red = smooth(48, 105, r - g);
      const ink = Math.min(1, l / 238);
      const air = y / H < 0.69;
      // Awan & sapuan cat: lebih terang dari sekitarnya = tersorot cahaya, lebih gelap = bayangan.
      const d = (l - soft[i]) / 255;
      const lit = air ? Math.max(0, d) * 2.6 : Math.max(0, d) * 1.1;
      const dx = x - SUN.x, dy = (y - SUN.y) * 1.15, dist = Math.hypot(dx, dy);
      const halo = air ? 0.75 * Math.exp(-dist / 230) + 0.25 * Math.exp(-dist / 520) : 0;
      const disc = air ? 1 - smooth(SUN.r - 3, SUN.r + 5, Math.hypot(dx, y - SUN.y)) : 0;
      // Jalur cahaya matahari di permukaan air, melebar ke arah kita.
      const path = air ? 0 : Math.exp(-((dx / (70 + (y - 0.69 * H) * 0.28)) ** 2)) * 0.5 * smooth(0.69, 0.74, y / H);
      const tone = Math.pow(ink, 1.25);
      const glow = [202, 148, 116], core = [226, 178, 146];
      for (let c = 0; c < 3; c++) {
        let v = base[c];
        v += (glow[c] - v) * Math.min(1, halo + path);
        v += (core[c] - v) * disc;
        v += ([196, 138, 116][c] - v) * Math.min(0.4, lit);
        v *= tone;
        // Jembatan & pantulannya tetap merah, diredupkan agar menyatu dengan marun.
        const bridge = px[p + c] * (0.5 + (0.3 * base[c]) / 255) * [0.94, 0.9, 0.95][c];
        px[p + c] = Math.max(0, Math.min(255, v + (bridge - v) * red));
      }
    }
  }
  const a = await sharp(px, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 84 }).toFile(out + "ampera-marun.webp");
  // Mask menyusut ke dalam agar riak tidak menyeret tepi pilar.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon points="${WATER}" fill="#fff"/></svg>`;
  const top = Math.round(H * 0.71);
  const full = await sharp(Buffer.from(svg)).extractChannel(0).blur(7).linear(2, -255).png().toBuffer();
  const m = await sharp(full).extract({ left: 0, top, width: W, height: H - top }).resize(720).webp({ quality: 90 }).toFile(out + "ampera-water-mask.webp");
  console.log(a.width, a.height, a.size, "| mask", m.width, m.height, m.size, "mulai", top / H);
})();
