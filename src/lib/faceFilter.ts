import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { asset } from "@/lib/asset";

/** Pelacak wajah & mahkota Wedding Filter: semuanya berjalan di perangkat tamu. Bingkainya di filterFrames.ts. */

const METRICS_HOST = "https://odml.pa.googleapis.com/";
let guarded = false;
/**
 * Pustaka MediaPipe berkala mengirim metrik pemakaian ke Google dan tidak menyediakan tombol mati.
 * Kita menjanjikan tidak ada data yang keluar, jadi permintaan ke alamat itu dijawab di tempat.
 */
function blockMetrics() {
  if (guarded) return;
  guarded = true;
  const original = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    return url.startsWith(METRICS_HOST) ? Promise.resolve(new Response(null, { status: 204 })) : original(input, init);
  };
}

let engine: Promise<FaceLandmarker> | null = null;
/** Pelacak wajah; diunduh sekali saat filter pertama kali dibuka. */
export function loadFaceLandmarker() {
  engine ??= (async () => {
    blockMetrics();
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(asset("/filter/wasm"));
    const create = (delegate: "GPU" | "CPU") =>
      FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: asset("/filter/face_landmarker.task"), delegate },
        runningMode: "VIDEO",
        numFaces: 4,
      });
    return create("GPU").catch(() => create("CPU"));
  })().catch((error) => {
    engine = null; // boleh dicoba lagi
    throw error;
  });
  return engine;
}

/**
 * Wajah di foto galeri. Pelacaknya dibuat untuk swafoto sehingga melewatkan wajah yang kecil;
 * karena itu foto juga diperiksa sepotong demi sepotong, makin rapat bila belum ada yang ketemu.
 */
export async function detectStill(tracker: FaceLandmarker, image: ImageBitmap) {
  const { width: W, height: H } = image;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const ctx = tile.getContext("2d", { willReadFrequently: true });
  const found: NormalizedLandmark[][] = [];
  const add = (faces: NormalizedLandmark[][]) => {
    for (const face of faces) {
      const span = (f: NormalizedLandmark[]) => Math.hypot((f[FOREHEAD].x - f[CHIN].x) * W, (f[FOREHEAD].y - f[CHIN].y) * H);
      const same = found.some((f) => Math.hypot((f[1].x - face[1].x) * W, (f[1].y - face[1].y) * H) < Math.max(span(f), span(face)) * 0.6);
      if (!same && found.length < 12) found.push(face);
    }
  };
  await tracker.setOptions({ runningMode: "IMAGE" });
  add(tracker.detect(image).faceLandmarks);
  for (const zoom of [1, 2, 3.2]) {
    if (!ctx || (zoom > 2 && found.length)) break;
    const size = Math.min(W, H) / zoom;
    const steps = (full: number) => Math.max(1, Math.ceil((full - size) / (size / 2)) + 1);
    const [cols, rows] = [steps(W), steps(H)];
    for (let i = 0; i < cols * rows; i++) {
      const x = cols > 1 ? ((W - size) * (i % cols)) / (cols - 1) : 0;
      const y = rows > 1 ? ((H - size) * Math.floor(i / cols)) / (rows - 1) : 0;
      ctx.drawImage(image, x, y, size, size, 0, 0, tile.width, tile.height);
      add(tracker.detect(tile).faceLandmarks.map((face) => face.map((p) => ({ ...p, x: (x + p.x * size) / W, y: (y + p.y * size) / H }))));
    }
  }
  await tracker.setOptions({ runningMode: "VIDEO" });
  return found;
}

export function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/** Titik wajah MediaPipe yang dipakai. */
const FOREHEAD = 10;
const CHIN = 152;
const EYES = [33, 263] as const;
const TEMPLES = [127, 356] as const;

/** Letak mahkota di satu wajah, dalam piksel kanvas. Sisi kiri & kanan terpisah agar ikut menoleh. */
export type Pose = { x: number; y: number; angle: number; left: number; right: number; size: number };
export type Crop = { x: number; y: number; scale: number; width: number; mirror: boolean };

/** Gambar sumber memenuhi kanvas W×H, berpusat di tengah. */
export function coverCrop(srcW: number, srcH: number, W: number, H: number, mirror: boolean): Crop {
  const scale = Math.max(W / srcW, H / srcH);
  return { x: (srcW - W / scale) / 2, y: (srcH - H / scale) / 2, scale, width: W, mirror };
}

/**
 * Letak foto dari galeri: memenuhi bingkai dan berpusat pada wajah. Bila wajah-wajahnya terlalu
 * berjauhan (foto ramai-ramai), fotonya diperkecil sampai semuanya muat.
 */
export function groupCrop(srcW: number, srcH: number, W: number, H: number, faces: NormalizedLandmark[][]): Crop {
  const cover = coverCrop(srcW, srcH, W, H, false);
  if (!faces.length) return cover;
  const xs = faces.flatMap((f) => TEMPLES.map((i) => f[i].x * srcW));
  const ys = faces.map((f) => f[FOREHEAD].y * srcH);
  const faceW = Math.max(...faces.map((f) => Math.abs(f[TEMPLES[0]].x - f[TEMPLES[1]].x) * srcW));
  const [left, right] = [Math.min(...xs) - faceW * 0.3, Math.max(...xs) + faceW * 0.3];
  const scale = Math.max(Math.min(cover.scale, (W * 0.94) / (right - left)), Math.min(W / srcW, H / srcH));
  const place = (center: number, full: number, part: number) => (part >= full ? (full - part) / 2 : Math.min(Math.max(center - part / 2, 0), full - part));
  const [w, h] = [W / scale, H / scale];
  // Wajah diletakkan sedikit di atas tengah, menyisakan ruang untuk nama. Bila fotonya pendek, celahnya di bawah, di balik bayangan nama.
  const y = h > srcH ? (srcH - h) * (h > srcH * 1.4 ? 0.42 : 0) : place((Math.min(...ys) + Math.max(...ys)) / 2 + h * 0.12, srcH, h);
  return { x: place((left + right) / 2, srcW, w), y, scale, width: W, mirror: false };
}

export function facePose(face: NormalizedLandmark[], srcW: number, srcH: number, crop: Crop): Pose {
  const at = (i: number) => {
    const x = (face[i].x * srcW - crop.x) * crop.scale;
    return { x: crop.mirror ? crop.width - x : x, y: (face[i].y * srcH - crop.y) * crop.scale };
  };
  const ordered = ([a, b]: readonly [number, number]) => (at(a).x <= at(b).x ? [at(a), at(b)] : [at(b), at(a)]);
  const top = at(FOREHEAD);
  const chin = at(CHIN);
  const [eyeL, eyeR] = ordered(EYES);
  const [templeL, templeR] = ordered(TEMPLES);
  const angle = Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x);
  const along = (p: { x: number; y: number }) => (p.x - top.x) * Math.cos(angle) + (p.y - top.y) * Math.sin(angle);
  const l = -along(templeL);
  const r = along(templeR);
  const mean = Math.max((l + r) / 2, 1);
  // Saat menoleh lebar wajah menyusut; tinggi wajah menjaga ukuran mahkotanya.
  const size = Math.max(mean, Math.hypot(top.x - chin.x, top.y - chin.y) * 0.36);
  const side = (v: number) => size * Math.min(Math.max(v / mean, 0.6), 1.4);
  return { x: top.x, y: top.y, angle, left: side(l), right: side(r), size };
}

/** Meredam getaran antar-bingkai; wajah dicocokkan dengan yang terdekat di bingkai sebelumnya. */
export function smoothPoses(previous: Pose[], next: Pose[]): Pose[] {
  return next.map((n) => {
    const p = previous.find((q) => Math.hypot(q.x - n.x, q.y - n.y) < n.size * 0.7);
    if (!p) return n;
    const k = 0.55;
    const mix = (a: number, b: number) => a + (b - a) * k;
    return { x: mix(p.x, n.x), y: mix(p.y, n.y), angle: mix(p.angle, n.angle), left: mix(p.left, n.left), right: mix(p.right, n.right), size: mix(p.size, n.size) };
  });
}

/** Setengah lebar mahkota terhadap setengah lebar wajah, dan garis pada gambarnya yang menempel di dahi. */
const CROWN_REACH = 1.5;
const CROWN_REST = 0.76;

export function drawCrown(ctx: CanvasRenderingContext2D, crown: HTMLImageElement, pose: Pose) {
  const w = crown.naturalWidth;
  const h = crown.naturalHeight;
  const height = (pose.size * CROWN_REACH * 2 * h) / w;
  const left = pose.left * CROWN_REACH;
  const right = pose.right * CROWN_REACH;
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.angle);
  ctx.drawImage(crown, 0, 0, w / 2, h, -left, -height * CROWN_REST, left + 0.5, height);
  ctx.drawImage(crown, w / 2, 0, w / 2, h, 0, -height * CROWN_REST, right, height);
  ctx.restore();
}

/** Menggeser foto dengan jari tanpa membuka celah di tepi bingkai. */
export function panCrop(crop: Crop, srcW: number, srcH: number, W: number, H: number, dx: number, dy: number): Crop {
  const move = (at: number, by: number, full: number, part: number) => (part >= full ? at : Math.min(Math.max(at - by / crop.scale, 0), full - part));
  return { ...crop, x: move(crop.x, dx, srcW, W / crop.scale), y: move(crop.y, dy, srcH, H / crop.scale) };
}

let feather: HTMLCanvasElement | null = null;

/** Foto atau video sumber memenuhi kanvas sesuai `crop`. */
export function drawSource(ctx: CanvasRenderingContext2D, source: CanvasImageSource, srcW: number, srcH: number, crop: Crop) {
  const { width: W, height: H } = ctx.canvas;
  ctx.save();
  if (crop.mirror) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }
  if (crop.x < 0 || crop.y < 0) {
    // Foto tidak memenuhi bingkai: sisanya diisi foto yang sama, dikaburkan dengan mengecilkannya dulu.
    const tiny = document.createElement("canvas");
    tiny.width = 18;
    tiny.height = 32;
    const fill = coverCrop(srcW, srcH, tiny.width, tiny.height, false);
    tiny.getContext("2d")?.drawImage(source, -fill.x * fill.scale, -fill.y * fill.scale, srcW * fill.scale, srcH * fill.scale);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(tiny, 0, 0, W, H);
    ctx.fillStyle = "rgba(62,14,17,.35)";
    ctx.fillRect(0, 0, W, H);
  }
  const top = -crop.y * crop.scale;
  const bottom = top + srcH * crop.scale;
  feather ??= document.createElement("canvas");
  const soft = crop.y < 0 ? feather.getContext("2d") : null;
  if (!soft) ctx.drawImage(source, -crop.x * crop.scale, -crop.y * crop.scale, srcW * crop.scale, srcH * crop.scale);
  else {
    // Tepi atas & bawah foto yang pendek dilebur ke isiannya agar tidak tampak sebagai garis.
    feather.width = W;
    feather.height = H;
    soft.drawImage(source, -crop.x * crop.scale, -crop.y * crop.scale, srcW * crop.scale, srcH * crop.scale);
    soft.globalCompositeOperation = "destination-out";
    const melt = (edge: number, inward: number) => {
      const g = soft.createLinearGradient(0, edge, 0, edge + inward);
      g.addColorStop(0, "#000");
      g.addColorStop(1, "transparent");
      soft.fillStyle = g;
      soft.fillRect(0, Math.min(edge, edge + inward), W, Math.abs(inward));
    };
    if (top > 1) melt(top, H * 0.09);
    if (bottom < H - 1) melt(bottom, -H * 0.09);
    ctx.drawImage(feather, 0, 0);
  }
  ctx.restore();
}
