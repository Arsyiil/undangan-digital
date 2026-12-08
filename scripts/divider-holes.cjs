/**
 * Membuat topeng "lubang" ukiran pita songket (public/images/songket-divider-holes.png):
 * piksel transparen yang terkurung rel atas & bawah pita (tidak tersambung ke tepi atas/bawah
 * gambar). Dipakai CreamPage untuk mengisi celah ukiran dengan tekstur halaman krem agar
 * putih halaman di baliknya tidak tembus.
 *
 *   node scripts/divider-holes.cjs [root]
 */
const path = require("path");
const sharp = require("sharp");

const root = process.argv[2] ?? path.join(__dirname, "..");
const src = path.join(root, "public/images/songket-divider.webp");
const out = path.join(root, "public/images/songket-divider-holes.png");

(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const open = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) open[i] = data[i * 4 + 3] < 128 ? 1 : 0;

  // Banjiri ruang terbuka dari tepi atas & bawah: yang tak terjangkau = celah di dalam pita.
  const seen = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (open[y * W + x]) stack.push(y * W + x);
  while (stack.length) {
    const i = stack.pop();
    if (seen[i] || !open[i]) continue;
    seen[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }

  // Topeng putih pada celah + seluruh piksel emas (agar tepi antialias ikut tertutup), lalu
  // sedikit dilebarkan supaya tidak ada garis tipis di pinggir celah.
  const mask = Buffer.alloc(W * H);
  let holes = 0;
  for (let i = 0; i < W * H; i++) {
    const hole = open[i] && !seen[i];
    if (hole) holes++;
    mask[i] = hole || !open[i] ? 255 : 0;
  }
  // Buang bagian emas yang menempel ke ruang luar (mahkota/ujung lengkung) — cukup isi celah
  // dan rel pita; tepi luar emas tetap dipotong oleh gambar aslinya di atasnya.
  for (let i = 0; i < W * H; i++) if (seen[i]) mask[i] = 0;

  await sharp(mask, { raw: { width: W, height: H, channels: 1 } })
    .blur(0.6)
    .toColourspace("b-w")
    .png()
    .toFile(out);
  console.log(`${W}x${H}, ${holes} piksel celah -> ${path.relative(root, out)}`);
})();
