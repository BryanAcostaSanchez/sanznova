// Genera los videos de marca en public/videos.
// Uso: node scripts/videos.mjs [filtro]   Necesita ffmpeg y playwright (npm i --no-save playwright).
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const ROOT = new URL("..", import.meta.url).pathname, OUT = `${process.env.OUT || `${ROOT}public/videos`}`;
const T = JSON.parse(readFileSync(`${ROOT}src/brand/outlines.json`, "utf8"));
const SIZES = { vertical: [1080, 1920], horizontal: [1920, 1080], cuadrado: [1080, 1080] };
const DUR = { entrada: 2.6, cierre: 3.2 };
// En la versión transparente la entrada termina abriéndose sobre el video y el cierre empieza cerrándose
const DUR_ALPHA = { entrada: 3.1, cierre: 3.2 };

function setup(T) {
  const clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const io = p => (p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
  // cubic-bezier(.16, 1, .3, 1), la curva de la marca
  const out = x => {
    if (x <= 0 || x >= 1) return clamp(x);
    let a = 0, b = 1, u = .5;
    for (let i = 0; i < 24; i++) { u = (a + b) / 2; (3 * (1 - u) ** 2 * u * .16 + 3 * (1 - u) * u * u * .3 + u ** 3 < x) ? a = u : b = u; }
    return 3 * (1 - u) ** 2 * u + 3 * (1 - u) * u * u + u ** 3;
  };
  // Letras del nombre, una por una: S A N Z N O V A
  const subs = T.wordmark.d.match(/M[^M]*/g), counts = [1, 2, 1, 1, 1, 2, 1, 2];
  if (subs.length !== 11) throw new Error("El trazo del nombre cambió; revisa counts");
  let k = 0; const letters = counts.map(n => new Path2D(subs.slice(k, k += n).join("")));
  const desc = new Path2D(T.descriptor.d), web = new Path2D(T.web.d);
  const cv = document.querySelector("canvas"), c = cv.getContext("2d");
  const W = "#FFFFFF";

  const rr = (x, y, w, h) => { if (w <= .01 || h <= .01) return; c.beginPath(); c.roundRect(x, y, w, h, Math.min(3.5, w / 2, h / 2)); c.fill(); };
  // Un solo recorrido: entrada, inflexión, salida
  const draw = p => {
    const L = [90, 62, 62, 90], tot = 304; let d = p * tot;
    const s = L.map(n => { const v = Math.min(n, Math.max(0, d)); d -= n; return v; });
    c.fillStyle = W;
    const a = Math.max(13, s[0]); rr(164 - a, 38, a, 13);
    if (s[1]) rr(74, 38, 13, Math.max(13, s[1]));
    if (s[2]) rr(113, 100, 13, s[2]);
    if (s[3]) rr(126 - Math.max(13, s[3]), 149, Math.max(13, s[3]), 13);
  };
  // Punto de inflexión: el nodo entre los dos brackets
  const node = (x, y, s, p) => { if (p <= 0) return; c.globalAlpha = p; c.strokeStyle = W; c.lineWidth = 1.8 * s; c.beginPath(); c.arc(x, y, 4.2 * s * p, 0, 7); c.stroke(); c.globalAlpha = 1; };
  const bracket = (x, y, s, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, flip ? -s : s); c.fillStyle = W; rr(0, 0, 90, 13); rr(0, 0, 13, 62); c.restore(); };

  window.frame = (kind, w, h, t, alpha) => {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.fillStyle = "#0A0A0A"; c.fillRect(0, 0, w, h);
    const wide = w > h, u = Math.min(w, h) / 1080;
    // Composición final: horizontal con el nombre al lado, vertical con el nombre abajo
    const S = (wide ? 2.5 : 3.1) * u, fs = (wide ? 1.3 : 1.02) * u, wmW = 671.3 * fs;
    const gap = 64 * u, lockW = 128 * S + gap + wmW, cx = w / 2, cy = h / 2;
    const isClose = kind === "cierre";
    const t0 = isClose ? .8 : 1.05;                                   // empieza el nombre
    const name = out(seg(t, t0 + .02, t0 + .75));                     // el símbolo se acomoda
    const end = wide ? [cx - lockW / 2 + 64 * S, cy - (isClose ? 34 * u : 0)] : [cx, cy - (isClose ? 130 : 100) * u];
    const mx = mix(cx, end[0], name), my = mix(cy, end[1], name);
    const open = alpha && !isClose ? io(seg(t, 2.25, 3.05)) : isClose ? 1 - io(seg(t, alpha ? -.1 : -.6, .95)) : 0;
    const gone = alpha && !isClose ? seg(t, 2.1, 2.32) : 0;

    if (!isClose && !open) {
      const p = io(seg(t, -.12, 1.05)), cam = out(seg(t, .1, 1.35)), z = mix(3.1, 1, cam) * S;
      const fx = mix(150, 100, cam), fy = mix(60, 100, cam);
      c.save(); c.translate(mx, my); c.scale(z, z); c.translate(-fx, -fy);
      // Líneas de construcción, como en la portada del brandbook
      c.globalAlpha = .22 * (1 - seg(t, .8, 1.25)); c.fillStyle = "#A3A3A3";
      const lw = 1.5 * u / z;
      for (const x of [36, 74, 87, 113, 126, 164]) c.fillRect(x - lw / 2, -900, lw, 2000);
      for (const y of [38, 51, 100, 149, 162]) c.fillRect(-900, y - lw / 2, 2000, lw);
      c.globalAlpha = 1; draw(p);
      const r = out(seg(t, .5, .8));
      node(100, 100, 1, r);
      c.restore();
    } else {
      // Los dos brackets se separan hasta salir de cuadro, o entran y se unen
      const s = mix(S, S * 1.7, open), A = [mx - 26 * S, my - 62 * S], B = [mx + 26 * S, my + 62 * S];
      const a = [mix(A[0], -95 * s, open), mix(A[1], -95 * s, open)], b = [mix(B[0], w + 95 * s, open), mix(B[1], h + 95 * s, open)];
      if (alpha && open > 0) {
        const g = clamp(open * 6), mxx = (a[0] + b[0]) / 2, myy = (a[1] + b[1]) / 2, i = 6 * s;
        const x0 = mix(mxx, a[0] + i, g), y0 = mix(myy, a[1] + i, g), x1 = mix(mxx, b[0] - i, g), y1 = mix(myy, b[1] - i, g);
        c.clearRect(x0, y0, x1 - x0, y1 - y0);
      }
      bracket(...a, s, false); bracket(...b, s, true);
      node(mx, my, S, isClose ? out(seg(t, .72, 1.1)) : 1 - gone);
    }

    // Nombre: cada letra sube desde su línea base
    if (t > t0 && gone < 1) {
      const nx = wide ? mx + 64 * S + gap : cx - wmW / 2, ny = wide ? my + 24 * u : my + 62 * S + 150 * u;
      c.save(); c.globalAlpha = 1 - gone; c.translate(nx - 5 * fs, ny); c.scale(fs, fs);
      c.beginPath(); c.rect(-20, -82, 760, 88); c.clip(); c.fillStyle = W;
      letters.forEach((l, i) => { const p = out(seg(t, t0 + .08 + i * .035, t0 + .73 + i * .035)); if (p <= 0) return; c.save(); c.translate(0, (1 - p) * 92); c.fill(l); c.restore(); });
      c.restore();
      const o = seg(t, t0 + .55, t0 + .95) * (1 - gone), db = T.descriptor.box, ds = wmW / (db[2] - db[0]);
      c.save(); c.globalAlpha = o; c.fillStyle = "#A3A3A3"; c.translate(nx - db[0] * ds, ny + 58 * u); c.scale(ds, ds); c.fill(desc); c.restore();
      if (isClose) {
        const q = out(seg(t, 1.75, 2.35)), k = (wide ? .6 : .52) * u, ww = 672.9 * k;
        c.save(); c.globalAlpha = q; c.fillStyle = W;
        c.translate((wide ? nx : cx - ww / 2) - 4.4 * k, ny + (wide ? 164 : 210) * u + (1 - q) * 24 * u); c.scale(k, k); c.fill(web); c.restore();
      }
    }
  };
}

const b = await chromium.launch(), only = process.argv[2] || "";
mkdirSync(OUT, { recursive: true });
const jobs = [];
for (const kind of Object.keys(DUR)) for (const size of Object.keys(SIZES)) for (const alpha of [false, true]) jobs.push({ kind, size, alpha, file: `sanznova-${kind}-${size}${alpha ? "-transparente.mov" : ".mp4"}` });
async function render({ kind, size, alpha, file }) {
  const [w, h] = SIZES[size], fps = alpha ? 30 : 60, n = Math.round((alpha ? DUR_ALPHA : DUR)[kind] * fps);
  const p = await b.newPage(); await p.setContent("<canvas></canvas>"); await p.evaluate(setup, T);
  const codec = alpha
    ? ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuva444p10le", "-c:v", "prores_ks", "-profile:v", "4444", "-alpha_bits", "8", "-vendor", "apl0", "-qscale:v", "11"]
    : ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-movflags", "+faststart"];
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", fps, "-c:v", "png", "-i", "-", ...codec, "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-an", `${OUT}/${file}`], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r, j) => ff.on("close", x => (x ? j(new Error(file)) : r())));
  for (let i = 0; i < n; i++) {
    const d = await p.evaluate(a => { window.frame(...a); return document.querySelector("canvas").toDataURL("image/png"); }, [kind, w, h, i / fps, alpha]);
    if (!ff.stdin.write(Buffer.from(d.slice(22), "base64"))) await new Promise(r => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await done; await p.close(); console.log(file, n);
}
const queue = jobs.filter(j => j.file.includes(only));
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await render(queue.shift()); }));
await b.close();
