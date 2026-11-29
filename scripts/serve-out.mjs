// Coba hasil build statis (folder out/) seperti di GitHub Pages.
// Pakai: NEXT_PUBLIC_BASE_PATH=/undangan-digital npm run build && node scripts/serve-out.mjs
// lalu buka http://localhost:3400/undangan-digital/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const out = new URL("../out/", import.meta.url).pathname;
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/undangan-digital";
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain",
};

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!path.startsWith(base)) return res.writeHead(302, { location: `${base}/` }).end();
  let file = join(out, normalize(path.slice(base.length) || "/"));
  if (!file.startsWith(out.slice(0, -1))) return res.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404).end("404");
  }
}).listen(Number(process.env.PORT ?? 3400), "127.0.0.1", () => console.log("ready"));
