"""Extrai contornos da Anybody (Google Fonts, licença OFL) em 6 mestres: wdth 50, 100, 150 x wght 300, 900.

Uso: python scripts/build_glyphs.py "Anybody[wdth,wght].ttf" prototipo/glifos.js
Requer fonttools.
"""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
src, out = sys.argv[1], sys.argv[2]
chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÃÓÇÁÉÍs.#"
M = [(w, g) for g in (300, 900) for w in (50, 100, 150)]
res = {}
for w, g in M:
    f = instancer.instantiateVariableFont(TTFont(src), {"wdth": w, "wght": g})
    gs, cm = f.getGlyphSet(), f.getBestCmap()
    cap = f["OS/2"].sCapHeight
    for c in chars:
        pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen)
        ops, pts = "", []
        for op, a in pen.value:
            if op == "moveTo": ops += "M"; pts += a[0]
            elif op == "lineTo": ops += "L"; pts += a[0]
            elif op == "qCurveTo":
                a = list(a); assert a[-1] is not None
                for i in range(len(a) - 1):
                    q = a[i]; e = a[i+1] if i == len(a)-2 else ((q[0]+a[i+1][0])/2, (q[1]+a[i+1][1])/2)
                    ops += "Q"; pts += [q[0], q[1], e[0], e[1]]
            elif op == "closePath": ops += "Z"
        pts = [round(p * 1000 / cap) for p in pts]
        r = res.setdefault(c, {"o": ops, "a": [], "p": []})
        assert r["o"] == ops, (c, w, g, r["o"], ops)
        r["a"].append(round(gs[cm[ord(c)]].width * 1000 / cap)); r["p"].append(pts)
open(out, "w").write("window.GLYPHS=" + json.dumps(res, separators=(",", ":"), ensure_ascii=False) + ";\n")
for c in "MAIO1s": print(c, res[c]["a"])
