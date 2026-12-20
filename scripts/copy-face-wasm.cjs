/**
 * Menyalin mesin pelacak wajah (MediaPipe) dari node_modules ke public/filter/wasm sebelum dev/build,
 * supaya dilayani dari situs sendiri dan berkas 14 MB-nya tidak ikut masuk git.
 */
const fs = require("fs");
const path = require("path");
const from = path.join(__dirname, "../node_modules/@mediapipe/tasks-vision/wasm");
const to = path.join(__dirname, "../public/filter/wasm");
fs.mkdirSync(to, { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) fs.copyFileSync(path.join(from, f), path.join(to, f));
