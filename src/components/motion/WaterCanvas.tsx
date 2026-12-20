"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Air mulai dari pecahan tinggi lukisan ini (lihat scripts/ampera-marun.cjs). */
const TOP = 0.71015625;
/** Kotak seukuran lukisan 9:16 dengan letak yang sama seperti object-cover 42% 38% pada panggung. */
const WIDTH = "max(100cqw, 56.25cqh)";
const HEIGHT = "max(100cqh, 177.778cqw)";
const FIT: CSSProperties = {
  width: WIDTH,
  height: `calc(${HEIGHT} * ${1 - TOP})`,
  left: `calc((100cqw - ${WIDTH}) * 0.42)`,
  top: `calc((100cqh - ${HEIGHT}) * 0.38 + ${HEIGHT} * ${TOP})`,
};
const FRAME_MS = 1000 / 31;

const VERTEX = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x, 1.0 - p.y) * .5 + vec2(.5, 0.); gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D art, mask;
uniform float t;
float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q){
  vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
void main(){
  float m = texture2D(mask, uv).r;
  if (m < .01) { gl_FragColor = vec4(0.); return; }
  // Makin dekat ke kita, riaknya makin lebar dan renggang.
  float near = uv.y + .1;
  float row = log(near);
  float drift = noise(vec2(uv.x * 5. + t * .12, row * 6. - t * .25)) * 5.;
  float a = sin(row * 24. + uv.x * 5. - t * 1.25 + drift);
  float b = sin(row * 41. - uv.x * 9. - t * 1.7 + drift * 1.4);
  float c = sin(row * 78. + uv.x * 17. - t * 2.5 + drift * 2.);
  float swell = a * .5 + b * .32 + c * .18;
  vec2 d = vec2(swell * .0125, (a * .6 + b * .4) * .0062) * near * m;
  vec3 col = texture2D(art, clamp(uv + d, 0., 1.)).rgb;
  col *= 1. + swell * .085 * m;
  // Kilau matahari: sapuan mendatar yang hidup-padam, paling rapat di jalur cahaya.
  float k = noise(vec2(uv.x * 17. + t * .22 + drift * .3, row * 78. - t * 1.5)) * noise(vec2(uv.x * 29. - t * .3, row * 112. - t * 2.3) + 9.);
  float beam = exp(-pow((uv.x - .522) / (.06 + uv.y * .13), 2.));
  float glint = smoothstep(.3, .6, k) * (.14 + .72 * beam) * m;
  col = mix(col, vec3(.85, .6, .49), glint * .75);
  gl_FragColor = vec4(col * m, m);
}`;

function load(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/**
 * Air sungai di lukisan Ampera yang beriak pelan (WebGL). Digambar tepat di atas lukisannya,
 * jadi bila WebGL tidak tersedia yang tampak hanyalah lukisan diamnya.
 */
export function WaterCanvas({ art, mask, active }: { art: string; mask: string; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef(active);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    run.current = active;
    if (active) wake.current();
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;
    let raf = 0;
    let gone = false;
    const lost = () => {
      gone = true;
      canvas.style.opacity = "0";
    };
    canvas.addEventListener("webglcontextlost", lost);
    const ro = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2, 1100 / canvas.clientWidth);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    });

    Promise.all([load(art), load(mask)]).then(
      ([painting, shape]) => {
        if (gone) return;
        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
          const shader = gl.createShader(type);
          if (!shader) return;
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const at = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

        // Hanya potongan airnya yang dikirim ke GPU.
        const crop = document.createElement("canvas");
        crop.width = painting.naturalWidth;
        crop.height = Math.round(painting.naturalHeight * (1 - TOP));
        crop.getContext("2d")?.drawImage(painting, 0, crop.height - painting.naturalHeight);
        [crop, shape].forEach((source, unit) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
        });
        gl.uniform1i(gl.getUniformLocation(program, "art"), 0);
        gl.uniform1i(gl.getUniformLocation(program, "mask"), 1);
        const time = gl.getUniformLocation(program, "t");
        ro.observe(canvas);

        // Jam sendiri: berhenti saat tidak terlihat, lalu lanjut tanpa melompat.
        let clock = 0;
        let last = 0;
        const draw = (now: number) => {
          raf = 0;
          if (gone || !run.current) return;
          raf = requestAnimationFrame(draw);
          const dt = now - last;
          if (dt < FRAME_MS - 2) return;
          last = now;
          clock += Math.min(dt, 100) / 1000;
          gl.uniform1f(time, clock);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        wake.current = () => {
          if (!raf) raf = requestAnimationFrame(draw);
        };
        wake.current();
      },
      () => {},
    );

    return () => {
      gone = true;
      wake.current = () => {};
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [art, mask]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute" style={FIT} />;
}
