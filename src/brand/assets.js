import T from "./outlines.json";

export const C = {
  black: "#0A0A0A", dark: "#141414", charcoal: "#1E1E1E", graphite: "#2A2A2A",
  steel: "#3D3D3D", iron: "#525252", smoke: "#6B6B6B", ash: "#8A8A8A",
  silver: "#A3A3A3", fog: "#D4D4D4", cloud: "#E8E8E8", pearl: "#F5F5F5",
  mist: "#FAFAFA", white: "#FFFFFF", blue: "#0066FF",
  green: "#22C55E", red: "#EF4444", amber: "#F59E0B",
};

/* Geometría del isotipo en una retícula de 200 × 200 */
export const BARS = [
  { x: 74, y: 38, w: 90, h: 13 }, { x: 74, y: 38, w: 13, h: 62 },
  { x: 113, y: 100, w: 13, h: 62 }, { x: 36, y: 149, w: 90, h: 13 },
];
const bars = (list, c) => list.map(b => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3.5" fill="${c}"/>`).join("");
export const markSVG = (c, nodes = true) => bars(BARS, c) + (nodes
  ? `<circle cx="100" cy="100" r="3" stroke="${c}" stroke-width="1.5" fill="none" opacity=".25"/><circle cx="160.5" cy="44.5" r="2.5" fill="${c}" opacity=".3"/><circle cx="39.5" cy="155.5" r="2.5" fill="${c}" opacity=".3"/>`
  : "");

/* Texto en trazos. x,y es la línea base; anchor: 0 izquierda, .5 centro, 1 derecha */
export const txt = (key, x, y, size, fill, anchor = 0) => {
  const { d, box } = T[key], s = size / 100;
  const dx = x - (box[0] + (box[2] - box[0]) * anchor) * s;
  return `<path transform="translate(${dx.toFixed(2)} ${y}) scale(${s})" d="${d}" fill="${fill}"/>`;
};
export const wordmark = T.wordmark;

const wrap = (w, h, inner, vb = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" fill="none">${inner}</svg>`;
const place = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

/* ─── Logo: tres versiones, sin fondo, recortadas al contenido ─── */
const sub = c => (c === C.white ? C.silver : C.smoke);
export const logo = {
  vertical: c => wrap(220, 215, markSVG(c) + txt("wordmark", 100, 263 - 41, 32, c, .5) + txt("descriptor", 100, 286 - 41, 9.5, sub(c), .5), "-10 34 220 215"),
  horizontal: c => wrap(496, 132, markSVG(c) + txt("wordmark", 200, 110, 48, c) + txt("descriptor", 200, 138, 14.2, sub(c)), "32 34 496 132"),
  isotipo: c => wrap(136, 132, markSVG(c), "32 34 136 132"),
};
export const appIcon = (bg = C.black, fg = C.white, r = 44) =>
  wrap(200, 200, `<rect width="200" height="200" rx="${r}" fill="${bg}"/>` + place(markSVG(fg, false), 20, 20, .8));

/* ─── Sistema gráfico ─── */
export function pattern({ kind = "flujo", w = 1600, h = 900, scale = .6, fg = C.white, bg = C.black, active = true, shift = 0 }) {
  let g = "";
  const box = [36, 38, 164, 162];
  const add = (x, y, o) => {
    if (x + box[2] * scale < 0 || y + box[3] * scale < 0 || x + box[0] * scale > w || y + box[1] * scale > h) return;
    g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})" opacity="${o}">${bars(BARS, fg)}</g>`;
  };
  if (kind === "flujo") {
    // La salida de un símbolo es la entrada del siguiente
    const n = Math.ceil(w / (128 * scale)) + 2, rise = n * 111 * scale;
    const rows = Math.ceil((h + rise) / (150 * scale)) + 2, on = Math.round(rows / 2) + shift;
    for (let j = -1; j < rows; j++) for (let i = -1; i < n; i++)
      add((i * 128 - 60) * scale, (j * 150 - i * 111) * scale, active ? (j === on ? 1 : .16) : 1);
  } else {
    const step = 176 * scale, nx = Math.ceil(w / step) + 1, ny = Math.ceil(h / step) + 1;
    const ox = (w - (nx - 1) * step) / 2 - 100 * scale, oy = (h - (ny - 1) * step) / 2 - 100 * scale;
    const on = Math.floor(ny / 2) * nx + Math.floor(nx * .62);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
      add(ox + i * step, oy + j * step, active ? (j * nx + i === on ? 1 : .16) : 1);
  }
  return wrap(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/>${g}`);
}
export const crop = ({ w = 1600, h = 900, fg = C.white, bg = C.black, s = 11, x = -.02, y = -.62, o = 1 }) =>
  wrap(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/><g opacity="${o}">${place(bars(BARS, fg), w * x, h * y, s)}</g>`);

/* Marco: los dos brackets se separan y contienen */
export const frame = (x, y, w, h, t, c) => {
  const a = t * 90 / 13, b = t * 62 / 13, r = t * 3.5 / 13;
  const R = (X, Y, W, H) => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${r}" fill="${c}"/>`;
  return R(x, y, a, t) + R(x, y, t, b) + R(x + w - a, y + h - t, a, t) + R(x + w - t, y + h - b, t, b);
};

/* ─── Piezas ─── */
export const pieces = {
  cardFront: () => wrap(1050, 600, `<rect width="1050" height="600" fill="${C.dark}"/><g opacity=".07">${place(bars(BARS, C.white), 330, -190, 5.2)}</g>` +
    place(markSVG(C.white), 24, 14, .9) + txt("name", 64, 424, 44, C.white) + txt("role", 64, 462, 17, C.silver) +
    txt("mail", 64, 536, 21, C.fog) + txt("phone", 986, 536, 21, C.fog, 1)),
  cardBack: () => wrap(1050, 600, `<rect width="1050" height="600" fill="${C.mist}"/>` +
    place(markSVG(C.black), 385, 55, 1.4) + txt("wordmark", 525, 400, 46, C.black, .5) + txt("descriptor", 525, 440, 13.6, C.smoke, .5)),
  signature: () => wrap(650, 170, `<rect width="650" height="170" fill="${C.black}"/>` + place(markSVG(C.white), 2, 5, .8) +
    `<path d="M166 30v110" stroke="${C.steel}"/>` + txt("name", 192, 60, 24, C.white) + txt("roleLong", 192, 85, 14, C.silver) +
    txt("mail", 192, 118, 14, C.fog) + txt("phone", 192, 139, 14, C.fog)),
  avatar: () => wrap(1200, 1200, `<rect width="1200" height="1200" fill="${C.black}"/>` + place(markSVG(C.white, false), 200, 200, 4)),
  og: () => wrap(1200, 630, `<rect width="1200" height="630" fill="${C.black}"/><g opacity=".1">${place(bars(BARS, C.white), 420, -330, 6.2)}</g>` +
    place(markSVG(C.white, false), 28, 22, 1) + txt("tagline", 64, 500, 83, C.white) + txt("web", 64, 562, 24, C.silver)),
  post: () => wrap(1080, 1350, `<rect width="1080" height="1350" fill="${C.black}"/>` + frame(80, 80, 920, 1190, 34, C.white) +
    txt("mantra1", 170, 690, 132, C.white) + txt("mantra2", 170, 830, 132, C.white) + txt("wordmark", 170, 1130, 26, C.silver)),
  postLight: () => wrap(1080, 1350, `<rect width="1080" height="1350" fill="${C.white}"/>${place(bars(BARS, C.black), -330, -250, 8.6)}` +
    `<rect y="1130" width="1080" height="220" fill="${C.white}"/>` + txt("wordmark", 80, 1262, 44, C.black)),
  banner: () => {
    const p = pattern({ w: 1584, h: 396, scale: .62, shift: -5 }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return wrap(1584, 396, p + `<rect x="700" width="884" height="396" fill="${C.black}"/>` +
      txt("essence1", 770, 188, 70, C.white) + txt("essence2", 770, 268, 70, C.white));
  },
};

/* ─── Íconos ─── */
export const ICONS = [
  ["clock", '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/>'],
  ["grid", '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M3 9h18"/>'],
  ["list", '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ["check", '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'],
  ["plus", '<path d="M12 3v18M3 12h18"/>'],
  ["refresh", '<path d="M21 12a9 9 0 11-4-7.5"/><path d="M21 3v5h-5"/>'],
  ["close", '<path d="M4 4l16 16M20 4L4 20"/>'],
  ["arrow", '<path d="M5 12h14M12 5l7 7-7 7"/>'],
];
export const iconSVG = (paths, c = C.black) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

/* ─── Descargas ─── */
export const uri = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
function save(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export const saveSVG = (name, svg) => save(`${name}.svg`, new Blob([svg], { type: "image/svg+xml" }));
export const saveText = (name, text) => save(name, new Blob([text], { type: "text/plain" }));
export async function toPNG(svg, width) {
  const [, w, h] = svg.match(/viewBox="\S+ \S+ (\S+) (\S+)"/).map(Number);
  const W = width || Math.max(w, 2000), H = Math.round(W * h / w);
  const img = new Image();
  img.src = uri(svg.replace(/width="[^"]+" height="[^"]+"/, `width="${W}" height="${H}"`));
  await img.decode();
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  cv.getContext("2d").drawImage(img, 0, 0, W, H);
  return new Promise(r => cv.toBlob(r, "image/png"));
}
export const savePNG = async (name, svg, width) => save(`${name}.png`, await toPNG(svg, width));

const TONES = [["negro", C.black], ["blanco", C.white]];
export const LOGO_FILES = Object.keys(logo).flatMap(v => TONES.map(([t, c]) =>
  ({ name: `sanznova-${v}-${t}`, label: `${v[0].toUpperCase() + v.slice(1)} ${t}`, svg: logo[v](c), dark: t === "blanco" })));
export const PIECE_FILES = [
  ["tarjeta-frente", "Tarjeta, frente", "cardFront", "1050 × 600"], ["tarjeta-vuelta", "Tarjeta, vuelta", "cardBack", "1050 × 600"],
  ["firma-correo", "Firma de correo", "signature", "650 × 170"], ["avatar", "Avatar para redes", "avatar", "1200 × 1200"],
  ["imagen-og", "Imagen al compartir", "og", "1200 × 630"], ["banner-linkedin", "Banner de LinkedIn", "banner", "1584 × 396"],
  ["post-oscuro", "Post oscuro", "post", "1080 × 1350"], ["post-claro", "Post claro", "postLight", "1080 × 1350"],
].map(([n, label, k, size]) => ({ name: `sanznova-${n}`, label, size, svg: pieces[k](), width: parseInt(size) * (parseInt(size) < 1060 ? 2 : 1) }));

export const VIDEOS = [
  ["entrada", "Entrada", "Al inicio del video. Sin fondo, los brackets se abren y dejan ver tu toma."],
  ["cierre", "Cierre", "Al final, con sanznova.com. Sin fondo, los brackets se cierran sobre tu toma."],
].map(([k, title, use]) => ({ k, title, use, files: [["vertical", "Vertical 9:16", "Reels, TikTok, historias"], ["horizontal", "Horizontal 16:9", "YouTube, presentaciones"], ["cuadrado", "Cuadrado 1:1", "Feed"]].map(([s, label, where]) =>
  ({ s, label, where, mp4: `/videos/sanznova-${k}-${s}.mp4`, mov: `/videos/sanznova-${k}-${s}-transparente.mov` })) }));

export async function saveZip() {
  const { default: Zip } = await import("jszip");
  const z = new Zip();
  for (const f of LOGO_FILES) { z.file(`logos/${f.name}.svg`, f.svg); z.file(`logos/${f.name}.png`, toPNG(f.svg)); }
  for (const f of PIECE_FILES) { z.file(`piezas/${f.name}.svg`, f.svg); z.file(`piezas/${f.name}.png`, toPNG(f.svg, f.width)); }
  for (const [n, p] of ICONS) for (const [t, c] of TONES) z.file(`iconos/sanznova-${n}-${t}.svg`, iconSVG(p, c));
  for (const px of [16, 32, 48, 64, 128, 512]) z.file(`icono-de-app/sanznova-app-${px}.png`, toPNG(appIcon(), px));
  z.file("icono-de-app/sanznova-app.svg", appIcon());
  for (const kind of ["flujo", "reticula"]) z.file(`tramas/sanznova-${kind}.svg`, pattern({ kind }));
  for (const { mp4 } of VIDEOS.flatMap(v => v.files)) z.file(mp4.slice(1), fetch(mp4).then(r => { if (!r.ok) throw new Error(mp4); return r.blob(); }));
  z.file("tokens.css", TOKENS); z.file("instrucciones-ia.txt", AI);
  save("sanznova-marca.zip", await z.generateAsync({ type: "blob" }));
}

export const TOKENS = `:root {
  /* Primarios */
  --sz-obsidian: #0A0A0A; --sz-carbon: #141414; --sz-charcoal: #1E1E1E; --sz-snow: #FFFFFF; --sz-mist: #FAFAFA;
  /* Grises */
  --sz-graphite: #2A2A2A; --sz-steel: #3D3D3D; --sz-iron: #525252; --sz-smoke: #6B6B6B; --sz-ash: #8A8A8A;
  --sz-silver: #A3A3A3; --sz-fog: #D4D4D4; --sz-cloud: #E8E8E8; --sz-pearl: #F5F5F5;
  /* Funcionales: solo estados de interfaz */
  --sz-blue: #0066FF; --sz-green: #22C55E; --sz-red: #EF4444; --sz-amber: #F59E0B;
  /* Tipografía */
  --sz-display: 'Plus Jakarta Sans', system-ui, sans-serif; /* títulos: peso 500, espaciado -0.035em, sin cursiva */
  --sz-sans: 'Plus Jakarta Sans', system-ui, sans-serif;
  --sz-mono: 'JetBrains Mono', monospace;
  /* Movimiento */
  --sz-ease: cubic-bezier(0.16, 1, 0.3, 1); --sz-micro: 200ms; --sz-medio: 350ms; --sz-page: 500ms;
}
`;
export const AI = `Diseña siguiendo la marca Sanznova.
Slogan, siempre junto al logotipo: Software, automatización e IA.
Idea: pensamiento sistémico, ejecución precisa.
Color: escala de grises. Obsidian #0A0A0A, Carbon #141414, Charcoal #1E1E1E, Snow #FFFFFF, Mist #FAFAFA. Azul #0066FF solo en enlaces, botones y estados de interfaz, nunca como color decorativo.
Tipografía: Plus Jakarta Sans para todo: peso 500 con espaciado de -0.035em en títulos grandes, 300 a 600 en texto e interfaz, nunca en cursiva; JetBrains Mono para código, etiquetas y datos.
Elemento gráfico: dos brackets, ┌ arriba a la izquierda y ┘ abajo a la derecha. Pueden enmarcar un contenido, recortarse a gran escala o repetirse en trama. Nunca se rotan, estiran, inclinan ni llevan sombra.
Layout: módulo de 8 px, 12 columnas, gutter de 24 px, márgenes de 64 px en escritorio y 24 px en celular, mucho espacio negativo.
Íconos: trazo de 1.5 px en 24 × 24, puntas redondeadas, sin relleno.
Fotografía: tecnología en contexto real, desaturada, angulada, con grano sutil. Sin stock, sin apretones de manos, sin rostros como foco.
Voz: español directo. Precisos, técnicos, seguros y directos, sin ser verbosos, crípticos, arrogantes ni fríos.
Movimiento: cubic-bezier(0.16, 1, 0.3, 1), de 200 a 500 ms, siempre con función.`;
