// Render scene.html bingkai demi bingkai lewat Chrome headless (CDP) → JPEG.
//   node render.mjs <outDir> [fps=30]            → semua bingkai (00000.jpg …)
//   node render.mjs <outDir> --stills 2,5.5,9    → hanya bingkai di detik tertentu (pratinjau)
// Lalu gabungkan jadi MP4: swift encode.swift <outDir> <video.mp4> [fps]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(process.argv[2] ?? "frames");
const stillsArg = process.argv.indexOf("--stills");
const stills = stillsArg > 0 ? process.argv[stillsArg + 1].split(",").map(Number) : null;
const FPS = stills ? 0 : Number(process.argv[3] ?? 30);
mkdirSync(OUT, { recursive: true });

const PORT = 9341;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${PORT}`, "--window-size=1080,1920", "--hide-scrollbars",
  `--user-data-dir=${path.join(OUT, ".chrome")}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let targets;
  for (let i = 0; i < 40 && !targets; i++) {
    await sleep(250);
    targets = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).catch(() => undefined);
  }
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };

  await send("Page.enable");
  await send("Page.navigate", { url: pathToFileURL(path.join(here, "scene.html")).href + "?capture=1" });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) { await sleep(500); ready = await ev("window.sceneReady ? window.sceneReady : false").catch(() => false); }
  if (!ready) throw new Error("font/scene belum siap");
  const duration = await ev("window.DURATION");

  const grab = async (t) => {
    const url = await ev(`(render(${t}), document.getElementById('c').toDataURL('image/jpeg', 0.93))`);
    return Buffer.from(url.split(",")[1], "base64");
  };
  if (stills) {
    for (const t of stills) writeFileSync(path.join(OUT, `still-${t}.jpg`), await grab(t));
  } else {
    const n = Math.round(duration * FPS);
    for (let f = 0; f < n; f++) {
      writeFileSync(path.join(OUT, `${String(f).padStart(5, "0")}.jpg`), await grab(f / FPS));
      if (f % 60 === 0) console.log(`bingkai ${f}/${n}`);
    }
  }
  ws.close();
  console.log("selesai");
} finally {
  chrome.kill();
}
