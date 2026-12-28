"""Convierte los textos de la marca en trazos (src/brand/outlines.json).
Uso: pip install fonttools brotli uharfbuzz && python scripts/outlines.py"""
import io, json, pathlib
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
FS = ROOT / "node_modules/@fontsource"
FONTS = {
    "sans": FS / "plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff2",
    "sans4": FS / "plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2",
    "display": FS / "sora/files/sora-latin-500-normal.woff2",
    "mono": FS / "jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2",
}
# clave: (texto, fuente, tracking en em)
TEXTS = {
    "wordmark": ("SANZNOVA", "sans", 0.18),
    "descriptor": ("SOFTWARE, AUTOMATIZACIÓN E IA", "mono", 0.18),
    "name": ("Bryan Sanz", "sans", 0),
    "role": ("FOUNDER & CEO", "mono", 0.12),
    "roleLong": ("Founder & CEO — Sanznova", "sans4", 0),
    "mail": ("b@sanznova.com", "sans4", 0),
    "phone": ("+52 55 6453 2868", "sans4", 0),
    "web": ("sanznova.com", "sans4", 0),
    "tagline": ("Infraestructura que escala.", "display", -0.045),
    "essence1": ("Pensamiento sistémico,", "display", -0.045),
    "essence2": ("ejecución precisa.", "display", -0.045),
    "mantra1": ("Si no escala,", "display", -0.045),
    "mantra2": ("no existe.", "display", -0.045),
}
SIZE = 100
out = {}
for key, (text, f, track) in TEXTS.items():
    tt = TTFont(FONTS[f]); tt.flavor = None
    raw = io.BytesIO(); tt.save(raw)
    font = hb.Font(hb.Face(raw.getvalue()))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {"liga": not track, "calt": False, "kern": True})
    gs, order, s = tt.getGlyphSet(), tt.getGlyphOrder(), SIZE / tt["head"].unitsPerEm
    pen, bp, x = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")), BoundsPen(gs), 0
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        m = (s, 0, 0, -s, x + p.x_offset * s, 0)
        for q in (pen, bp): gs[order[i.codepoint]].draw(TransformPen(q, m))
        x += p.x_advance * s + track * SIZE + (0.08 * SIZE if track < 0 and text[i.cluster] == " " else 0)
    out[key] = {"d": pen.getCommands(), "box": [round(v, 2) for v in bp.bounds]}
p = ROOT / "src/brand/outlines.json"; p.parent.mkdir(exist_ok=True)
p.write_text(json.dumps(out)); print({k: v["box"] for k, v in out.items()}, p.stat().st_size)
