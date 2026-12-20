"use client";

/* eslint-disable @next/next/no-img-element -- hasil foto berupa blob di perangkat tamu */
import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { Crown, Download, FlipHorizontal2, Image as ImageIcon, Info, RotateCcw, Share2, Sparkle, Sparkles, SwitchCamera, X } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "@/components/motion/SmoothScrollProvider";
import { useWedding } from "@/context/WeddingContext";
import { asset } from "@/lib/asset";
import { coverCrop, detectStill, drawCrown, drawSource, facePose, groupCrop, loadFaceLandmarker, loadImage, panCrop, smoothPoses, type Pose } from "@/lib/faceFilter";
import { drawFrame, drawSparkles, drawStudio, drawTone, FRAMES, newCanvas, STORY, TONES, type Fonts, type FrameId, type ToneId } from "@/lib/filterFrames";

/** Pratinjau digambar lebih kecil agar lancar; foto akhirnya seukuran Story (1080×1920). */
const PREVIEW_SCALE = 2 / 3;

type Photo = { image: ImageBitmap; faces: NormalizedLandmark[][] | null; dx: number; dy: number };
type Result = { url: string; file: File; png: Blob | null };
type Look = { frame: FrameId; tone: ToneId; sparkle: boolean; crown: boolean; mirror: boolean };

const ROUND = "grid shrink-0 place-items-center rounded-full border border-[#C9A96E]/60 bg-[#2B0709]/75 text-[#E6C687] transition hover:bg-[#4A0E12] disabled:opacity-40";
const PILL = "flex shrink-0 items-center gap-1 rounded-full border whitespace-nowrap transition";
const PILL_ON = "border-[#F5DFA9] bg-[linear-gradient(135deg,#E6C687,#C9A96E)] font-semibold text-[#2B0709]";
const PILL_OFF = "border-[#C9A96E]/45 bg-[#2B0709]/70 text-[#F4ECE1]";
const GOLD_BUTTON = "bg-[linear-gradient(90deg,#E6C687,#C9A96E)] font-semibold text-[#2B0709] transition hover:brightness-105";
const SMALL_BUTTON =
  "flex items-center justify-center gap-1.5 rounded-xl border border-[#C9A96E]/60 bg-[#2B0709] py-3 font-medium text-[#F0DCB4] transition hover:bg-[#4A0E12]";
const isAndroid = () => /android/i.test(navigator.userAgent);

/** Baris pil yang bisa digeser bila layarnya sempit, dan tetap di tengah bila muat. */
function PillRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto flex w-max gap-1 px-2 min-[400px]:gap-1.5">{children}</div>
    </div>
  );
}

/** Kamera Wedding Filter: bingkai, nuansa warna, kilau emas, dan mahkota pilihan; hasilnya siap untuk Story. */
export function FilterCamera({ onClose }: { onClose: () => void }) {
  const { config } = useWedding();
  const lenis = useLenis();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const [mode, setMode] = useState<"camera" | "photo" | "studio">("camera");
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [attempt, setAttempt] = useState(0);
  const [camera, setCamera] = useState<"starting" | "live" | "blocked">("starting");
  const [look, setLook] = useState<Look>({ frame: "ampera", tone: "normal", sparkle: true, crown: false, mirror: true });
  const [result, setResult] = useState<Result | null>(null);
  const [guide, setGuide] = useState(false);
  const [busy, setBusy] = useState(false);
  const [framed, setFramed] = useState(false);
  const [toast, setToast] = useState("");

  // Dibaca oleh putaran gambar tanpa memulai ulang kameranya.
  const now = useRef({ look, mode, paused: false });
  const fonts = useRef<Fonts | null>(null);
  const crownArt = useRef<HTMLImageElement | null>(null);
  const tracker = useRef<FaceLandmarker | null>(null);
  const detecting = useRef(false);
  const photo = useRef<Photo | null>(null);
  const poses = useRef<Pose[]>([]);
  const frames = useRef(new Map<FrameId, HTMLImageElement>());
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    now.current = { look, mode, paused: !!result };
  }, [look, mode, result]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Gulir halaman dikunci selama filter terbuka.
  useEffect(() => {
    const l = lenis.current;
    l?.stop();
    closeRef.current?.focus();
    return () => l?.start();
  }, [lenis]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (guide) setGuide(false);
      else if (result) setResult(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guide, result, onClose]);

  useEffect(() => {
    let alive = true;
    const css = getComputedStyle(document.documentElement);
    const family = (name: string, fallback: string) => `${css.getPropertyValue(name).trim() || fallback}, ${fallback}`;
    fonts.current = { serif: family("--font-cormorant-garamond", "serif"), sans: family("--font-label", "sans-serif") };
    Promise.all(FRAMES.map(async (f) => frames.current.set(f.id, await loadImage(asset(f.src))))).then(
      () => alive && setFramed(true),
      () => alive && setToast("Bingkai gagal dimuat. Periksa koneksi, lalu buka lagi filternya."),
    );
    return () => {
      alive = false;
    };
  }, []);

  /** Satu gambar utuh: sumber → nuansa → mahkota → kilau → bingkai. */
  const paint = useCallback((ctx: CanvasRenderingContext2D, t: number, final: boolean) => {
    const { look: l, mode: m } = now.current;
    const { width: w, height: h } = ctx.canvas;
    const scale = w / STORY.w;
    const video = videoRef.current;
    const still = photo.current;
    let worn: Pose[] = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (m === "camera" && video && video.readyState >= 2 && video.videoWidth) {
      const [vw, vh] = [video.videoWidth, video.videoHeight];
      const crop = coverCrop(vw, vh, w, h, l.mirror);
      drawSource(ctx, video, vw, vh, crop);
      if (l.crown && tracker.current && !detecting.current) {
        const found = tracker.current.detectForVideo(video, performance.now()).faceLandmarks.map((f) => facePose(f, vw, vh, crop));
        worn = final ? found : smoothPoses(poses.current, found);
        if (!final) poses.current = worn;
      }
    } else if (m === "photo" && still) {
      const { width: iw, height: ih } = still.image;
      const base = still.faces ? groupCrop(iw, ih, w, h, still.faces) : coverCrop(iw, ih, w, h, false);
      const crop = panCrop(base, iw, ih, w, h, still.dx * scale, still.dy * scale);
      drawSource(ctx, still.image, iw, ih, crop);
      if (l.crown && still.faces) worn = still.faces.map((f) => facePose(f, iw, ih, crop));
    } else {
      ctx.scale(scale, scale);
      drawStudio(ctx, t, final || m === "camera" ? null : fonts.current);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (m !== "studio") drawTone(ctx, l.tone);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Wajah terjauh (terkecil) digambar dulu.
    if (crownArt.current) for (const pose of [...worn].sort((a, b) => a.size - b.size)) drawCrown(ctx, crownArt.current, pose);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (l.sparkle) drawSparkles(ctx, t);
    const frame = frames.current.get(l.frame);
    if (frame) drawFrame(ctx, frame);
  }, []);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = 0;
    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      if (now.current.paused || ms - last < 30) return;
      last = ms;
      paint(ctx, ms / 1000, false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paint]);

  // Kamera hanya menyala selama mode kamera dipakai.
  useEffect(() => {
    const video = videoRef.current;
    if (mode !== "camera" || !video) return;
    let alive = true;
    let stream: MediaStream | null = null;
    const request = navigator.mediaDevices?.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    (request ?? Promise.reject(new Error("kamera tidak tersedia")))
      .then(async (s) => {
        stream = s;
        if (!alive) return s.getTracks().forEach((t) => t.stop());
        video.srcObject = s;
        await video.play();
        if (alive) setCamera("live");
      })
      .catch(() => alive && setCamera("blocked"));
    return () => {
      alive = false;
      poses.current = [];
      stream?.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    };
  }, [mode, facing, attempt]);

  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const findFaces = async (target: Photo) => {
    if (!tracker.current || target.faces) return;
    detecting.current = true;
    const faces = await detectStill(tracker.current, target.image).catch(() => []);
    detecting.current = false;
    target.faces = faces;
    if (!faces.length) setToast("Wajah tidak terdeteksi di foto ini");
  };

  const toggleCrown = async () => {
    if (look.crown) return setLook({ ...look, crown: false });
    setBusy(true);
    if (!tracker.current) setToast("Menyiapkan mahkota…");
    try {
      const [t, art] = await Promise.all([loadFaceLandmarker(), loadImage(asset("/ornaments/palembang/aesan-gede-crown.webp"))]);
      tracker.current = t;
      crownArt.current = art;
      if (photo.current) await findFaces(photo.current);
      setLook((l) => ({ ...l, crown: true }));
      setToast("Mahkota Aesan Gede terpasang");
    } catch {
      setToast("Mahkota gagal dimuat. Periksa koneksi, lalu coba lagi.");
    }
    setBusy(false);
  };

  const openCamera = (next: "user" | "environment") => {
    setCamera("starting");
    setFacing(next);
    setLook((l) => ({ ...l, mirror: next === "user" }));
    setMode("camera");
    setAttempt((n) => n + 1);
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const image = await createImageBitmap(file, { imageOrientation: "from-image" });
      const next: Photo = { image, faces: null, dx: 0, dy: 0 };
      if (look.crown) await findFaces(next);
      photo.current?.image.close();
      photo.current = next;
      setMode("photo");
      setToast("Geser foto untuk mengatur posisinya");
    } catch {
      setToast("Foto itu tidak bisa dibuka. Coba foto lain.");
    }
    setBusy(false);
  };

  const onDrag = (e: PointerEvent<HTMLCanvasElement>) => {
    const from = drag.current;
    if (!from || !photo.current || mode !== "photo") return;
    const unit = STORY.w / e.currentTarget.clientWidth;
    photo.current.dx += (e.clientX - from.x) * unit;
    photo.current.dy += (e.clientY - from.y) * unit;
    drag.current = { x: e.clientX, y: e.clientY };
  };

  const shoot = async () => {
    setBusy(true);
    try {
      const { canvas, ctx } = newCanvas(STORY.w, STORY.h);
      paint(ctx, performance.now() / 1000, true);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.94));
      if (!blob) throw new Error("foto gagal dibuat");
      // iPhone: salinan PNG untuk papan klip (papan klip Safari tidak menerima JPEG).
      const png = isAndroid() ? null : await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
      const name = `IG-Story-${config.brideNickname}-${config.groomNickname}.jpg`;
      setResult({ url: URL.createObjectURL(blob), file: new File([blob], name, { type: "image/jpeg" }), png });
    } catch {
      setToast("Foto gagal diambil. Coba sekali lagi.");
    }
    setBusy(false);
  };

  const save = (message = "Foto diunduh") => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = result.file.name;
    a.click();
    setToast(message);
  };
  // Membuka Instagram tanpa menu berbagi. Situs web tidak bisa menaruh foto langsung di editor Story
  // (hanya aplikasi yang bisa), jadi fotonya dititipkan: papan klip di iPhone, galeri di Android.
  const openStory = async () => {
    if (!result) return;
    if (!window.matchMedia("(pointer: coarse)").matches) return setToast("Instagram Story hanya bisa dibuat dari ponsel. Buka undangan ini di ponsel Anda");
    if (isAndroid()) {
      save("Foto tersimpan. Pilih foto terbaru di galeri Story");
      window.setTimeout(() => {
        window.location.href = "intent://www.instagram.com/create/story#Intent;scheme=https;package=com.instagram.android;S.browser_fallback_url=https%3A%2F%2Fwww.instagram.com%2F;end";
      }, 1200);
      return;
    }
    try {
      if (!result.png) throw new Error("salinan foto tidak ada");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": result.png })]);
    } catch {
      return setToast("Foto belum bisa disalin. Pakai tombol Bagikan, lalu pilih Instagram");
    }
    setToast("Foto tersalin. Tempel di Story");
    window.location.href = "instagram://story-camera";
  };
  /** Menu berbagi ponsel: fotonya langsung terlampir, tamu memilih aplikasinya. */
  const share = async () => {
    if (!result) return;
    if (!navigator.canShare?.({ files: [result.file] })) return save();
    try {
      await navigator.share({ files: [result.file] });
    } catch (error) {
      if ((error as Error).name !== "AbortError") save();
    }
  };

  const blocked = mode === "camera" && camera === "blocked";
  const status = mode === "photo" ? "Foto Galeri" : mode === "studio" || blocked ? "Studio Marun" : camera === "starting" ? "Membuka kamera…" : facing === "user" ? "Kamera Depan" : "Kamera Belakang";

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Wedding Filter" data-lenis-prevent className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-2.5 overflow-hidden bg-[#160608] pb-[env(safe-area-inset-bottom)] font-[family-name:var(--font-label)] text-[#F4ECE1]">
      <div className="relative aspect-[9/16] h-[min(100svh-13.25rem,177.78vw)] shrink-0 overflow-hidden bg-[#2B0709] shadow-[0_20px_60px_rgba(0,0,0,0.6)] sm:rounded-[18px]">
        <video ref={videoRef} playsInline muted className="pointer-events-none absolute size-px opacity-0" />
        <canvas
          ref={canvasRef}
          width={STORY.w * PREVIEW_SCALE}
          height={STORY.h * PREVIEW_SCALE}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={onDrag}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          className={`absolute inset-0 size-full ${mode === "photo" ? "cursor-grab touch-none" : ""}`}
        />

        {/* Berkumpul di kiri: sudut kanan atas ditempati hiasan bingkai Songket */}
        <div className="absolute top-2.5 left-2.5 flex gap-2">
          <button ref={closeRef} type="button" aria-label="Tutup filter" onClick={onClose} className={`size-9 ${ROUND}`}>
            <X className="size-[18px]" />
          </button>
          <button type="button" aria-label="Panduan" onClick={() => setGuide(true)} className={`size-9 ${ROUND}`}>
            <Info className="size-[18px]" />
          </button>
        </div>

        {blocked && (
          <div className="absolute inset-x-4 top-[46%] rounded-2xl border border-[#C9A96E]/60 bg-[#2B0709]/90 p-3.5 text-center">
            <p className="text-[12px] leading-snug">Kamera tidak aktif. Coba ulang izin kamera, unggah foto Anda, atau pakai latar studio marun.</p>
            <div className="mt-2.5 flex justify-center gap-2 text-[11px]">
              <button type="button" onClick={() => openCamera(facing)} className={`rounded-full px-3 py-1.5 ${GOLD_BUTTON}`}>
                Coba Ulang
              </button>
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded-full border border-[#C9A96E]/70 px-3 py-1.5 text-[#E6C687] hover:bg-[#4A0E12]">
                Unggah Foto
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-[500px] shrink-0 flex-col items-center gap-2.5">
        <div className="flex w-full items-center justify-between px-4">
          <button type="button" aria-label="Cerminkan kamera" aria-pressed={look.mirror} disabled={mode !== "camera"} onClick={() => setLook({ ...look, mirror: !look.mirror })} className={`size-8 ${ROUND}`}>
            <FlipHorizontal2 className="size-4 rotate-90" />
          </button>
          <p role="status" className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide">
            <span className={`size-2 rounded-full ${mode === "camera" && camera === "live" ? "bg-emerald-400" : "bg-[#E6C687]"}`} />
            {status}
          </p>
          <button type="button" aria-label={mode === "camera" ? "Ganti kamera depan atau belakang" : "Kembali ke kamera"} onClick={() => openCamera(mode === "camera" && !blocked ? (facing === "user" ? "environment" : "user") : facing)} className={`size-8 ${ROUND}`}>
            <SwitchCamera className="size-4" />
          </button>
        </div>
        <PillRow label="Nuansa warna dan efek">
          {TONES.map((t) => (
            <button key={t.id} type="button" aria-pressed={look.tone === t.id} onClick={() => setLook({ ...look, tone: t.id })} className={`px-2 py-1 text-[11px] min-[420px]:px-2.5 ${PILL} ${look.tone === t.id ? PILL_ON : PILL_OFF}`}>
              {t.label}
            </button>
          ))}
          <button type="button" aria-pressed={look.sparkle} onClick={() => setLook({ ...look, sparkle: !look.sparkle })} className={`px-2 py-1 text-[11px] min-[420px]:px-2.5 ${PILL} ${look.sparkle ? PILL_ON : PILL_OFF}`}>
            <Sparkles className="size-3" />
            Kilau
          </button>
          <button type="button" aria-pressed={look.crown} disabled={busy} onClick={toggleCrown} className={`px-2 py-1 text-[11px] min-[420px]:px-2.5 disabled:opacity-60 ${PILL} ${look.crown ? PILL_ON : PILL_OFF}`}>
            <Crown className="size-3" />
            Mahkota
          </button>
        </PillRow>
        <PillRow label="Bingkai">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" aria-pressed={look.frame === f.id} onClick={() => setLook({ ...look, frame: f.id })} className={`px-3 py-1.5 text-[11.5px] ${PILL} ${look.frame === f.id ? PILL_ON : PILL_OFF}`}>
              {f.label}
            </button>
          ))}
        </PillRow>
        <div className="flex items-center gap-8">
          <button type="button" aria-label="Pilih foto dari galeri" disabled={busy} onClick={() => fileRef.current?.click()} className={`size-11 ${ROUND}`}>
            <ImageIcon className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Ambil foto"
            disabled={busy || !framed || (mode === "camera" && camera === "starting")}
            onClick={shoot}
            className="size-[66px] rounded-full bg-[linear-gradient(135deg,#F5DFA9,#C9A96E_50%,#9E7C44)] p-1 shadow-[0_0_18px_rgba(230,198,135,0.28)] transition active:scale-95 disabled:opacity-50"
          >
            <span className="grid size-full place-items-center rounded-full border-2 border-[#4A0E12] bg-[linear-gradient(180deg,#FDF8EE,#EADBC0)] font-display text-[15px] font-bold tracking-tight text-[#4A0E12]">
              {config.brideNickname.charAt(0)}&amp;{config.groomNickname.charAt(0)}
            </span>
          </button>
          <button type="button" aria-label="Latar studio marun" aria-pressed={mode === "studio"} onClick={() => setMode("studio")} className={`size-11 ${ROUND}`}>
            <Sparkle className="size-5" />
          </button>
        </div>
      </div>

      {result && (
        <div className="absolute inset-0 z-10 flex flex-col items-center gap-3 bg-[#140406] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex w-full max-w-md items-center justify-between">
            <p className="text-[12px] font-medium tracking-[0.16em] text-[#E6C687] uppercase">Hasil Foto Story</p>
            <button type="button" aria-label="Tutup hasil" onClick={() => setResult(null)} className={`size-9 ${ROUND}`}>
              <X className="size-[18px]" />
            </button>
          </div>
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            <img src={result.url} alt="Hasil foto Wedding Filter" className="max-h-full max-w-full rounded-2xl border border-[#C9A96E]/70 object-contain" />
          </div>
          <div className="grid w-full max-w-md grid-cols-3 gap-2.5 text-[12px]">
            <button type="button" onClick={openStory} className={`col-span-3 flex items-center justify-center gap-2 rounded-xl py-3.5 text-[13.5px] ${GOLD_BUTTON}`}>
              <InstagramIcon className="size-[18px]" />
              Buka Instagram Story
            </button>
            <p className="col-span-3 text-center text-[12px] leading-snug text-[#EFE6D5]/85 pointer-fine:hidden">
              {isAndroid() ? "Foto otomatis tersimpan. Di Story, buka galeri dan pilih foto terbaru." : "Foto otomatis tersalin. Di Story, tekan lama layar lalu pilih Tempel (Paste)."}
            </p>
            <button type="button" onClick={share} className={SMALL_BUTTON}>
              <Share2 className="size-4" />
              Bagikan
            </button>
            <button type="button" onClick={() => save()} className={SMALL_BUTTON}>
              <Download className="size-4" />
              Unduh
            </button>
            <button type="button" onClick={() => setResult(null)} className={SMALL_BUTTON}>
              <RotateCcw className="size-4" />
              Ulangi
            </button>
          </div>
        </div>
      )}

      {guide && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#140406]/90 p-5 backdrop-blur-md">
          <div className="w-full max-w-xs rounded-2xl border border-[#C9A96E]/70 bg-[#2B0709] p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-[21px] font-semibold text-[#E6C687]">Panduan Filter</p>
              <button type="button" aria-label="Tutup panduan" onClick={() => setGuide(false)} className="text-[#E6C687]">
                <X className="size-5" />
              </button>
            </div>
            <ol className="list-decimal space-y-2.5 pl-4 text-[12.5px] leading-relaxed text-[#EFE6D5] marker:font-semibold marker:text-[#E6C687]">
              <li>Pilih bingkai, nuansa warna, dan kilau yang Anda suka. Ketuk Mahkota untuk mengenakan mahkota Aesan Gede.</li>
              <li>Ketuk tombol {config.brideNickname.charAt(0)}&amp;{config.groomNickname.charAt(0)} di tengah untuk mengambil foto.</li>
              <li>Ketuk Buka Instagram Story, lalu {isAndroid() ? "pilih foto terbaru dari galeri" : "tekan lama layar dan pilih Tempel"}. Sertakan tagar <strong className="break-all text-[#E6C687]">{config.hashtag}</strong>.</li>
            </ol>
            <p className="mt-3 text-[11.5px] leading-relaxed text-[#EFE6D5]/75">Foto diproses di ponsel Anda dan tidak dikirim ke mana pun.</p>
            <button type="button" onClick={() => setGuide(false)} className={`mt-4 w-full rounded-xl py-2.5 text-[12.5px] ${GOLD_BUTTON}`}>
              Mengerti
            </button>
          </div>
        </div>
      )}

      <p aria-live="polite" className={`pointer-events-none absolute top-16 left-1/2 z-30 w-max max-w-[86vw] -translate-x-1/2 rounded-full border border-[#C9A96E]/80 bg-[#2B0709]/95 px-4 py-2 text-center text-[12px] transition-opacity ${toast ? "opacity-100" : "opacity-0"}`}>
        {toast}
      </p>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
    </div>,
    document.body,
  );
}
