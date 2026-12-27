import { useEffect, useMemo, useRef, useState } from "react";
import {
  AI, BARS, C, ICONS, LOGO_FILES, PIECE_FILES, TOKENS, appIcon, crop, iconSVG, logo, markSVG,
  pattern, pieces, savePNG, saveSVG, saveText, saveZip, uri, wordmark,
} from "./brand/assets.js";

const NAV = [
  ["portada", "Portada"], ["esencia", "Esencia"], ["valores", "Valores"], ["logo", "Logotipo"], ["uso", "Uso incorrecto"],
  ["sistema", "Sistema gráfico"], ["color", "Color"], ["tipografia", "Tipografía"], ["iconos", "Iconografía"], ["layout", "Layout"],
  ["foto", "Fotografía"], ["voz", "Voz"], ["papeleria", "Papelería"], ["digital", "Digital"], ["motion", "Motion"], ["descargas", "Descargas"],
];

/* ─── Piezas compartidas ─── */
const Img = ({ svg, alt = "", ...p }) => <img src={uri(svg)} alt={alt} {...p} />;
const Mark = ({ color = "currentColor", nodes = true, className = "" }) => (
  <svg className={`mark ${className}`} viewBox="32 34 136 132" fill="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: markSVG(color, nodes) }} />
);
const Sec = ({ id, tone = "white", title, intro, children, className = "" }) => (
  <section id={id} className={`sec ${tone} ${className}`}>
    {title && <header className="head"><h2>{title}</h2>{intro && <p className="intro">{intro}</p>}</header>}
    {children}
  </section>
);
function Action({ children, done = "Listo", run, solid }) {
  const [st, setSt] = useState("");
  const go = async () => {
    setSt("…");
    try { await run(); setSt(done); } catch { setSt("No se pudo, intenta de nuevo"); }
    setTimeout(() => setSt(""), 1800);
  };
  return <button className={solid ? "btn solid" : "btn"} onClick={go} aria-live="polite">{st || children}</button>;
}
const Frame = ({ children, className = "" }) => <div className={`frame ${className}`}>{children}</div>;

/* ─── Navegación ─── */
function Nav() {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState("Portada");
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const on = () => {
      let at = NAV[0], el = null;
      for (const n of NAV) { const e = document.getElementById(n[0]); if (e && e.getBoundingClientRect().top <= 80) { at = n; el = e; } }
      setCur(at[1]); setDark(!el || el.classList.contains("black"));
    };
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = e => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  return (
    <>
      <nav className={open || dark ? "nav on-dark" : "nav"}>
        <a href="#portada" aria-label="Ir a la portada" onClick={() => setOpen(false)}><Mark nodes={false} /></a>
        <span className="cur">{open ? "Índice" : cur}</span>
        <a className="nav-dl" href="#descargas" onClick={() => setOpen(false)}>Descargas</a>
        <button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Cerrar" : "Índice"}</button>
      </nav>
      {open && <div className="index">{NAV.map(([id, t]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{t}</a>)}</div>}
    </>
  );
}

/* ─── Portada ─── */
const Cover = () => (
  <section id="portada" className="cover black">
    <svg className="cover-mark" viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <g className="guides" stroke={C.white} strokeWidth=".18">
        {[38, 51, 100, 149, 162].map(y => <path key={y} d={`M-600 ${y}H600`} />)}
        {[36, 74, 87, 113, 126, 164].map(x => <path key={x} d={`M${x} -400V600`} />)}
      </g>
      {BARS.map((b, i) => <rect key={i} className={`bar b${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx="3.5" fill={C.white} />)}
      <g className="nodes" fill={C.black}><circle cx="160.5" cy="44.5" r="2.2" /><circle cx="39.5" cy="155.5" r="2.2" /><circle cx="100" cy="100" r="3" fill="none" stroke={C.white} strokeWidth="1" /></g>
    </svg>
    <div className="cover-foot">
      <h1 aria-label="Sanznova">
        <svg viewBox={`${wordmark.box[0]} ${wordmark.box[1]} ${wordmark.box[2] - wordmark.box[0]} ${wordmark.box[3] - wordmark.box[1]}`}><path d={wordmark.d} fill={C.white} /></svg>
      </h1>
      <div className="cover-meta"><span>Guía de marca</span><span>Software &amp; Infrastructure</span><span>Versión 1.1, 2026</span></div>
    </div>
  </section>
);

/* ─── Logotipo ─── */
const Construction = () => (
  <svg className="construct" viewBox="0 0 400 236" fill="none" role="img" aria-label="Construcción del isotipo en una retícula de 13 unidades">
    <g transform="translate(100 18)">
      <g stroke={C.graphite} strokeWidth=".35">
        {Array.from({ length: 32 }, (_, i) => <path key={i} d={`M${-103 + i * 13} -18V218`} />)}
        {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M-100 ${-14 + i * 13}H300`} />)}
      </g>
      <g dangerouslySetInnerHTML={{ __html: markSVG(C.white, false) }} />
      <circle cx="100" cy="100" r="3.4" stroke={C.white} strokeWidth="1" />
      <circle cx="160" cy="44.5" r="2.2" fill={C.black} /><circle cx="40" cy="155.5" r="2.2" fill={C.black} />
      <g stroke={C.silver} strokeWidth=".5">
        <path d="M74 28H164M74 25v6M164 25v6M26 100V162M23 100h6M23 162h6" />
        <path className="lead-lines" d="M168 44.5H204M108 100H204M44 155.5V178H204" />
      </g>
      <g className="ct">
        <text x="119" y="22" textAnchor="middle">90</text><text x="19" y="133" textAnchor="end">62</text>
        <g className="names"><text x="209" y="43">Entrada</text><text x="209" y="51" className="dim">llega el problema</text>
        <text x="209" y="98.5">Inflexión</text><text x="209" y="106.5" className="dim">ocurre la transformación</text>
        <text x="209" y="176.5">Salida</text><text x="209" y="184.5" className="dim">resultado en automático</text>
        <text x="-88" y="205" className="dim">Trazo de 13, brazos de 90 y 62</text></g>
      </g>
    </g>
  </svg>
);
const VERSIONS = [
  ["vertical", C.white, C.black, "Vertical sobre Obsidian"], ["vertical", C.black, C.white, "Vertical sobre Snow"],
  ["horizontal", C.black, C.pearl, "Horizontal sobre Pearl"], ["horizontal", C.white, C.charcoal, "Horizontal sobre Charcoal"],
];
const WRONG = [
  ["No rotar", { transform: "rotate(15deg)" }], ["No estirar", { transform: "scaleX(1.45)" }], ["No comprimir", { transform: "scaleY(.65)" }],
  ["No agregar sombras", { filter: "drop-shadow(5px 6px 5px rgba(0,0,0,.45))" }], ["No distorsionar", { transform: "skewX(14deg)" }],
  ["No usar sobre fondos complejos", null],
];

/* ─── Sistema gráfico ─── */
function OpenBracket() {
  const [v, setV] = useState(70);
  const box = useRef(null);
  const [sz, setSz] = useState([1200, 560]);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSz([e.contentRect.width, e.contentRect.height]));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const [w, h] = sz, k = v / 100, m = w < 700 ? 20 : 56;
  const s = Math.min(w, h) / 230, mix = (a, b) => a + (b - a) * k;
  // posición inicial: el isotipo armado al centro; final: las esquinas
  const ax = mix(w / 2 - 26 * s, m), ay = mix(h / 2 - 62 * s, m);
  const bx = mix(w / 2 + 26 * s, w - m), by = mix(h / 2 + 62 * s, h - m);
  const R = (x, y, W, H) => <rect x={x} y={y} width={W * s} height={H * s} rx={3.5 * s} fill={C.white} />;
  return (
    <figure className="open">
      <div ref={box} className="open-stage">
        <svg width={w} height={h} aria-hidden="true">
          {R(ax, ay, 90, 13)}{R(ax, ay, 13, 62)}{R(bx - 90 * s, by - 13 * s, 90, 13)}{R(bx - 13 * s, by - 62 * s, 13, 62)}
        </svg>
        <p style={{ opacity: Math.max(0, (k - .45) / .3) }}>Todo lo que entra,<br />sale resuelto.</p>
      </div>
      <figcaption>
        <label htmlFor="abrir">Del símbolo al marco</label>
        <input id="abrir" type="range" min="0" max="100" value={v} onChange={e => setV(+e.target.value)} />
        <span>Mueve el control: el bracket de arriba abre, el de abajo cierra. Lo que queda en medio es el contenido.</span>
      </figcaption>
    </figure>
  );
}
const Opt = ({ on, set, children }) => <button className={on ? "opt on" : "opt"} aria-pressed={on} onClick={set}>{children}</button>;
function PatternLab() {
  const [kind, setKind] = useState("flujo");
  const [scale, setScale] = useState(.7);
  const [light, setLight] = useState(false);
  const [active, setActive] = useState(true);
  const svg = useMemo(() => pattern({ kind, scale, active, fg: light ? C.black : C.white, bg: light ? C.white : C.black }), [kind, scale, light, active]);
  const name = `sanznova-trama-${kind}`;
  return (
    <div className="lab">
      <Img svg={svg} alt={`Trama ${kind} de Sanznova`} />
      <div className="lab-bar">
        <div><Opt on={kind === "flujo"} set={() => setKind("flujo")}>Flujo</Opt><Opt on={kind === "reticula"} set={() => setKind("reticula")}>Retícula</Opt></div>
        <div><Opt on={!light} set={() => setLight(false)}>Oscura</Opt><Opt on={light} set={() => setLight(true)}>Clara</Opt></div>
        <Opt on={active} set={() => setActive(!active)}>Línea activa</Opt>
        <label htmlFor="escala">Escala <input id="escala" type="range" min=".3" max="1.8" step=".05" value={scale} onChange={e => setScale(+e.target.value)} /></label>
        <div className="end"><Action run={() => saveSVG(name, svg)}>SVG</Action><Action run={() => savePNG(name, svg, 3200)}>PNG</Action></div>
      </div>
      <p className="note">En «Flujo», la salida de cada símbolo es la entrada del siguiente. En «Retícula», los módulos se repiten con aire. La línea activa marca un solo recorrido; el resto baja al 16 %.</p>
    </div>
  );
}

/* ─── Color ─── */
const MAIN = [
  ["Obsidian", C.black, "Texto principal y fondos de impacto", 5], ["Snow", C.white, "Fondo principal", 4],
  ["Carbon", C.dark, "Fondos oscuros", 2], ["Charcoal", C.charcoal, "Superficies", 2], ["Mist", C.mist, "Fondo secundario", 2],
];
const GRAYS = [["Graphite", C.graphite, 800], ["Steel", C.steel, 700], ["Iron", C.iron, 600], ["Smoke", C.smoke, 500], ["Ash", C.ash, 400], ["Silver", C.silver, 300], ["Fog", C.fog, 200], ["Cloud", C.cloud, 100], ["Pearl", C.pearl, 50]];
const FUNC = [["Signal Blue", C.blue, "Botones y enlaces"], ["System Green", C.green, "Éxito, activo"], ["System Red", C.red, "Error, destructivo"], ["System Amber", C.amber, "Advertencia"]];
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + .05) / (y + .05)).toFixed(1); };
const inkOn = h => (ratio(h, C.white) >= 4.5 ? C.white : C.black);
function Swatch({ name, hex, use, grow, className = "" }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(hex); setOk(true); setTimeout(() => setOk(false), 1300); } catch { /* sin permiso de portapapeles */ } };
  return (
    <button className={`sw ${className}`} style={{ background: hex, color: inkOn(hex), flexGrow: grow }} onClick={copy} title={`Copiar ${hex}`}>
      <b>{name}</b><code>{ok ? "Copiado" : hex}</code>{use && <span>{use}</span>}
    </button>
  );
}

/* ─── Motion ─── */
function BuildDemo() {
  const [n, setN] = useState(0);
  return (
    <div className="build">
      <svg key={n} viewBox="20 24 160 152" fill="none" aria-hidden="true">
        {BARS.map((b, i) => <rect key={i} className={`bar b${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx="3.5" fill={C.white} />)}
      </svg>
      <button className="btn" onClick={() => setN(n + 1)}>Repetir construcción</button>
    </div>
  );
}
function EaseDemo() {
  const [n, setN] = useState(0);
  return (
    <div className="ease">
      <svg viewBox="-6 -10 212 220" fill="none" aria-hidden="true">
        <path d="M0 200H200M0 200V0" stroke={C.fog} /><path d="M0 200C32 0 60 0 200 0" stroke={C.black} strokeWidth="3" />
      </svg>
      <div className="track"><i key={n} className={n ? "go" : ""} /></div>
      <button className="btn" onClick={() => setN(n + 1)}>Probar la curva</button>
    </div>
  );
}

/* ─── Descargas ─── */
const FileCard = ({ f, png }) => (
  <div className="file">
    <div className={`thumb ${f.dark ? "dark" : ""} ${f.size ? "piece" : ""}`}><Img svg={f.svg} alt={f.label} /></div>
    <b>{f.label}</b>{f.size && <small>{f.size} px</small>}
    <div><Action run={() => saveSVG(f.name, f.svg)}>SVG</Action><Action run={() => savePNG(f.name, f.svg, png)}>PNG</Action></div>
  </div>
);

export default function Brandbook() {
  return (
    <>
      <Nav />
      <main>
        <Cover />

        <Sec id="esencia" tone="white" className="essence">
          <p className="statement">Pensamiento sistémico, ejecución precisa.</p>
          <div className="split">
            <p className="lead">Sanznova es una firma tecnológica especializada en construir sistemas, automatización e infraestructura digital para empresas modernas. No vendemos código: diseñamos la arquitectura operativa que permite a las empresas escalar con inteligencia.</p>
            <dl className="figs">
              <div><dd>$20K</dd><dt>Proyecto mínimo, MXN</dt></div><div><dd>$100K+</dd><dt>Proyectos enterprise, MXN</dt></div><div><dd>∞</dd><dt>Escalabilidad por diseño</dt></div>
            </dl>
          </div>
          <div className="cols3 ruled">
            {[["Sistemas", "Arquitectura modular que conecta cada pieza de tu operación."], ["Automatización", "Flujos inteligentes que eliminan trabajo manual y reducen error."], ["Infraestructura", "Bases técnicas sólidas que sostienen el crecimiento real."]].map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </Sec>

        <Sec id="valores" tone="mist" title="Los principios que guían cada decisión.">
          <ul className="values">
            {[["Claridad sobre complejidad", "Reducimos lo complejo a lo esencial. Si no se puede explicar en una oración, no está listo."],
              ["Sistemas sobre soluciones", "No resolvemos problemas individuales. Construimos estructuras que previenen categorías enteras de problemas."],
              ["Precisión sobre velocidad", "Preferimos entregar una arquitectura correcta en 6 semanas que un parche en 2. La deuda técnica es deuda real."],
              ["Transparencia radical", "El cliente ve lo que construimos, cómo lo construimos y por qué lo construimos así. Sin cajas negras."]].map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </Sec>

        <section className="mantra black" style={{ backgroundImage: `url("${uri(crop({ s: 9, x: .3, y: -.75, o: .09 }))}")` }}>
          <Frame><p>Si no escala, no existe.</p></Frame>
          <span>Mantra interno</span>
        </section>

        <Sec id="logo" tone="black" title="Una S construida, no dibujada." intro="Dos brackets geométricos entrelazados forman una «S», la inicial de Sanznova oculta en la geometría del código. Tres nodos marcan entrada, inflexión y salida.">
          <Construction />
          <ul className="node-list"><li><b>Entrada</b> llega el problema</li><li><b>Inflexión</b> ocurre la transformación</li><li><b>Salida</b> resultado en automático</li></ul>
          <div className="cols2 story">
            <p>El isotipo nace de los brackets, el símbolo más fundamental en programación para definir estructura. Un bracket abre, otro cierra. Juntos, contienen la lógica. Se entrelazan sin ninguna curva: todo recto, todo preciso.</p>
            <p>El nodo central es hueco porque la mejor infraestructura no llama la atención sobre sí misma. Lo que importa es lo que fluye a través de ella.</p>
          </div>
        </Sec>
        <div className="tiles">
          {VERSIONS.map(([v, c, bg, t]) => <figure key={t} style={{ background: bg, color: inkOn(bg) }}><Img className={v} svg={logo[v](c)} alt={`Logo ${t}`} /><figcaption>{t}</figcaption></figure>)}
        </div>
        <Sec tone="white">
          <div className="cols3 rules">
            <div>
              <div className="clear"><i /><Img svg={logo.isotipo(C.black)} alt="" /></div>
              <h3>Zona de protección</h3><p>Espacio libre mínimo de 50 % del ancho del isotipo en todos los lados.</p>
            </div>
            <div>
              <div className="mins"><span><Img svg={logo.isotipo(C.black)} alt="" style={{ width: 24 }} /><small>24 px</small></span><span><Img svg={logo.vertical(C.black)} alt="" style={{ width: 80 }} /><small>80 px</small></span></div>
              <h3>Tamaño mínimo</h3><p>Isotipo desde 24 px. Logo completo desde 80 px.</p>
            </div>
            <div>
              <div className="bgs">{[C.white, C.mist, C.pearl, C.black, C.dark, C.charcoal].map(c => <span key={c} style={{ background: c, color: inkOn(c) }}><Mark nodes={false} /></span>)}</div>
              <h3>Fondos permitidos</h3><p>Los tres más claros y los tres más oscuros. Nunca grises medios.</p>
            </div>
          </div>
        </Sec>

        <Sec id="uso" tone="mist" title="Lo que nunca hacemos." intro="El logotipo se reproduce exactamente como se proporciona. Estas son las distorsiones más comunes.">
          <div className="wrong">
            {WRONG.map(([t, st]) => <figure key={t}><div className={st ? "" : "busy"}><span style={st || {}}><Mark color={st ? C.black : C.white} nodes={false} /></span></div><figcaption>{t}</figcaption></figure>)}
          </div>
        </Sec>

        <Sec id="sistema" tone="black" title="El bracket trabaja en toda la marca." intro="El logo no solo firma. Sus dos brackets se abren para enmarcar, se repiten para formar tramas y crecen hasta salirse del formato.">
          <OpenBracket />
          <PatternLab />
        </Sec>
        <div className="crops">
          <Img svg={crop({ w: 900, h: 900, s: 8.5, x: -.55, y: -.3 })} /><Img svg={crop({ w: 900, h: 900, s: 7, x: .02, y: -.62, fg: C.black, bg: C.white })} /><Img svg={crop({ w: 900, h: 900, s: 13, x: -.975, y: -1.496, fg: C.graphite, bg: C.black })} />
          <p>Recorte: el isotipo crece hasta salirse. Siempre recto, a un solo tono y con al menos un bracket reconocible. Es fondo, no sustituye al logo.</p>
        </div>

        <Sec id="color" tone="white" title="Reducción consciente." intro="La paleta opera en escala de grises para que la estructura y el contenido dominen. El azul se reserva para estados interactivos." />
        <div className="mains">{MAIN.map(([n, h, u, g]) => <Swatch key={n} name={n} hex={h} use={u} grow={g} />)}</div>
        <div className="grays">{GRAYS.map(([n, h, k]) => <Swatch key={n} name={n} hex={h} use={`Gray ${k}`} />)}</div>
        <Sec tone="white">
          <div className="split top">
            <div><h3>Funcionales</h3><p>Uso restringido a estados de interfaz. Nunca como color decorativo o de marca.</p></div>
            <div className="funcs">{FUNC.map(([n, h, u]) => <Swatch key={n} name={n} hex={h} use={u} />)}</div>
          </div>
          <div className="split top contrast">
            <div><h3>Contraste</h3><p>Mínimo 4.5:1 en texto, según WCAG AA.</p></div>
            <div>{[[C.black, C.white, "Obsidian sobre Snow"], [C.white, C.black, "Snow sobre Obsidian"], [C.smoke, C.white, "Smoke sobre Snow"], [C.blue, C.white, "Signal Blue sobre Snow"]].map(([f, b, t]) => <div key={t} className="cr" style={{ color: f, background: b }}><b>{ratio(f, b)}</b><span>{t}</span></div>)}</div>
          </div>
        </Sec>

        <Sec id="tipografia" tone="mist" title="Tres registros, una voz." />
        <div className="types">
          <div className="t-serif"><p>Arquitectura</p><footer><b>Instrument Serif</b><span>Display. Títulos y frases de impacto. Siempre itálica.</span></footer></div>
          <div className="t-sans"><p>Operación</p><footer><b>Plus Jakarta Sans</b><span>Texto. Interfaces, cuerpo y navegación. Pesos 300 a 600.</span></footer></div>
          <div className="t-mono"><p>{"{ sistema }"}</p><footer><b>JetBrains Mono</b><span>Código, etiquetas y datos técnicos.</span></footer></div>
        </div>
        <Sec tone="white">
          <div className="scale">
            {[["Display", 48, "f-serif", 400], ["H1", 36, "", 600], ["H2", 28, "", 600], ["H3", 22, "", 600], ["Body L", 17, "", 300], ["Body", 15, "", 400], ["Caption", 13, "", 400], ["Overline", 11, "f-mono", 500]].map(([n, s, f, w]) =>
              <div key={n}><small>{n}</small><small>{s} px</small><span className={f} style={{ fontSize: s, fontWeight: w }}>{n === "Overline" ? "ETIQUETA DE SISTEMA" : "Sanznova escala"}</span></div>)}
          </div>
        </Sec>

        <Sec id="iconos" tone="mist" title="Línea, no relleno." intro="Trazo de 1.5 px con terminaciones redondeadas, en 24 × 24 px con 2 px de margen. Obsidian sobre claro, Snow sobre oscuro. Clic para descargar.">
          <div className="icons">
            {ICONS.map(([n, p]) => <button key={n} onClick={() => saveSVG(`sanznova-icon-${n}`, iconSVG(p))}><span dangerouslySetInnerHTML={{ __html: iconSVG(p, "currentColor") }} />{n}</button>)}
          </div>
        </Sec>

        <Sec id="layout" tone="white" title="Espacio como herramienta." intro="Grid de 12 columnas, gutter de 24 px y márgenes de 64 px. Ritmo vertical en módulo de 8 px.">
          <div className="grid12"><div className="colsbg">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div><p className="g-t">Un título ocupa siete columnas.</p><p className="g-b">El texto vive en cinco, con aire a la izquierda. El espacio vacío también está diseñado.</p></div>
          <div className="cols4 ruled">
            {[["Radio de borde", "8 px base, 12 px tarjetas, 16 px hero"], ["Márgenes", "64 px escritorio, 24 px celular"], ["Ancho máximo", "1200 px contenido, 800 px texto"], ["Módulo base", "8 px: 8, 16, 24, 32, 48, 64"]].map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </Sec>

        <Sec id="foto" tone="black" title="Lo real, no lo aspiracional." intro="Sin stock genérico. Las imágenes muestran tecnología en contexto real: pantallas con interfaces, espacios de trabajo operativos, infraestructura física y digital.">
          <figure className="scene">
            <div className="screen"><pre>{`import { sistema } from "@sanznova/core"

const infra = build({
  scale: "infinite",
  precision: true,
})

infra.entrada(problema)
  .transformar()
  .salida(resultado)

// Si no escala, no existe.`}</pre></div>
            <figcaption>Estudio de composición: ángulo, profundidad y negros levantados a #1E1E1E. Se sustituye por fotografía propia.</figcaption>
          </figure>
          <dl className="cols3 photo">
            {[["Tono", "Desaturado, contraste controlado. Blanco y negro o color mínimo."], ["Sujetos", "Pantallas, código, servidores, arquitectura, manos trabajando. Nunca rostros como foco."], ["Composición", "Angulada, con profundidad de campo. Mucho espacio negativo para texto."], ["Tratamiento", "Grano sutil de 2 a 4 %, viñeta ligera. Levantar negros a #1E1E1E."], ["Prohibido", "Stock genérico, apretones de manos, personas señalando pantallas, gráficas falsas."], ["Formato", "WebP para web, TIFF para impresión. Mínimo 300 dpi."]].map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </Sec>

        <Sec id="voz" tone="white" title="Lo que decimos y cómo lo decimos.">
          <div className="voice">
            {[["Precisos, no verbosos", "Automatizamos tu operación en 4 semanas.", "Ofrecemos servicios integrales de transformación digital que abarcan múltiples áreas."],
              ["Técnicos, no crípticos", "Conectamos tu CRM con WhatsApp vía API para cerrar en automático.", "Implementamos soluciones de middleware omnicanal con endpoints RESTful."],
              ["Seguros, no arrogantes", "Esto es lo que tu operación necesita. Te mostramos por qué.", "Somos los mejores del mercado y nadie más puede hacer lo que hacemos."],
              ["Directos, no fríos", "Tu sistema actual pierde 40% de leads. Lo arreglamos.", "Tras un análisis preliminar, hemos detectado áreas de oportunidad en su pipeline."]].map(([t, y, n]) => <div key={t}><h3>{t}</h3><p className="yes">{y}</p><p className="no"><b>✕ Así no</b>{n}</p></div>)}
          </div>
          <div className="traits">{[["Minimalista", 95], ["Inteligente", 90], ["Premium", 85], ["Técnico", 80], ["Accesible", 60]].map(([t, v]) => <div key={t}><span>{t}</span><i><b style={{ width: `${v}%` }} /></i><small>{v}%</small></div>)}</div>
        </Sec>

        <Sec id="papeleria" tone="pearl" title="Identidad que se puede tocar.">
          <div className="cards"><Img svg={pieces.cardFront()} alt="Tarjeta de presentación, frente" /><Img svg={pieces.cardBack()} alt="Tarjeta de presentación, vuelta" /></div>
          <div className="paper">
            <article className="letter">
              <header><Img svg={logo.horizontal(C.black)} alt="Sanznova" /><address>sanznova.com<br />b@sanznova.com<br />Ciudad de México, MX</address></header>
              <p>15 de mayo, 2026</p><p><b>Estimado equipo de [Cliente],</b></p>
              <p>Adjunto encontrarán la propuesta técnica para la implementación del sistema de automatización. El documento detalla la arquitectura, el cronograma y la inversión requerida.</p>
              <footer><span>SANZNOVA · RFC: XXXX000000XX0</span><span>CDMX, México</span></footer>
            </article>
            <div className="envs">
              <article className="env"><Img svg={logo.horizontal(C.black)} alt="Sanznova" /><p>Ciudad de México, MX 06600</p></article>
              <article className="env back"><Img svg={crop({ w: 950, h: 412, s: 6, x: -.194, y: -.335 })} alt="Reverso del sobre" /></article>
              <p className="note">Hoja membretada A4 y sobre #10. El reverso del sobre lleva el recorte del isotipo.</p>
            </div>
          </div>
        </Sec>

        <Sec id="digital" tone="black" title="La marca en pantalla.">
          <Img className="wide" svg={pieces.banner()} alt="Banner de LinkedIn" />
          <div className="digital">
            <Img svg={pieces.post()} alt="Post oscuro" /><Img svg={pieces.postLight()} alt="Post claro" />
            <div className="stack">
              <Img svg={pieces.og()} alt="Imagen al compartir un enlace" />
              <Img svg={pieces.signature()} alt="Firma de correo" className="sig" />
              <div className="apps"><Img svg={pieces.avatar()} alt="Avatar" className="round" />{[72, 48, 32, 16].map(s => <Img key={s} svg={appIcon(C.white, C.black)} alt={`Ícono de ${s} px`} style={{ width: s }} />)}</div>
            </div>
          </div>
        </Sec>

        <Sec id="motion" tone="mist" title="Movimiento con propósito." intro="Toda animación tiene un objetivo funcional: guiar atención, confirmar acciones o revelar contenido. Nunca decorativa, nunca gratuita.">
          <div className="cols2 demos"><BuildDemo /><EaseDemo /></div>
          <div className="cols4 ruled">
            {[["Easing", "cubic-bezier(0.16, 1, 0.3, 1)", "Rápido al inicio, desaceleración suave."], ["Duración", "200, 350 y 500 ms", "Micro, medio y página. Nunca más de 600 ms en interfaz."], ["Entradas", "opacity 0→1, translateY 8px→0", "Desde abajo con fade, 50 ms entre hermanos."], ["Hover", "scale(1.02), 150 ms", "Escala sutil en tarjetas y botones."]].map(([t, v, d]) => <div key={t}><h3>{t}</h3><code>{v}</code><p>{d}</p></div>)}
          </div>
          <p className="principle">Si el usuario no nota la animación conscientemente, está bien ejecutada.</p>
        </Sec>

        <Sec id="descargas" tone="white" title="Todo listo para usar." intro="Los logos vienen sin fondo y con la letra convertida en trazos, así que se ven igual en cualquier equipo. SVG para diseño, PNG para Canva y documentos.">
          <div className="dl-top"><Action solid done="Descargado" run={saveZip}>Descargar todo en ZIP</Action><Action done="Copiado" run={() => navigator.clipboard.writeText(AI)}>Copiar instrucciones para IA</Action><Action run={() => saveText("sanznova-tokens.css", TOKENS)}>Tokens CSS</Action></div>
          <h3>Logotipo</h3><div className="files">{LOGO_FILES.map(f => <FileCard key={f.name} f={f} />)}</div>
          <h3>Papelería y redes</h3><div className="files">{PIECE_FILES.map(f => <FileCard key={f.name} f={f} png={f.width} />)}</div>
        </Sec>

        <section className="close black" style={{ backgroundImage: `url("${uri(pattern({ w: 1800, h: 1100, scale: .8 }))}")` }}>
          <p>La marca es la base.<br />La base hace posible todo lo demás.</p>
          <footer><span>b@sanznova.com</span><span>sanznova.com</span><span>Versión 1.1, diciembre 2026</span><span>Documento confidencial, uso interno. © 2026 Sanznova</span></footer>
        </section>
      </main>
    </>
  );
}
