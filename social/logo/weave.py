# Clean vector weave of Syne b + d: interlocked bowls, no masks.
# Usage: python3 weave.py xd gap  -> prints JSON {u, b, d, w} (font units, y up)
import json, sys
import pathops
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.svgPathPen import SVGPathPen

xd = float(sys.argv[1]); gap = float(sys.argv[2])
f = instantiateVariableFont(TTFont('../assets/fonts/syne.woff2'), {'wght': 800})
gs = f.getGlyphSet(); cmap = f.getBestCmap()

def glyph(ch, dx):
    p = pathops.Path()
    gs[cmap[ord(ch)]].draw(TransformPen(p.getPen(), (1, 0, 0, 1, dx, 0)))
    return pathops.simplify(p)

def op(a, b, kind):
    return pathops.op(a, b, kind)

def dilate(p, g):
    s = pathops.Path(p)  # copy
    s.stroke(2 * g, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads()
    return op(p, s, pathops.PathOp.UNION)

def contours(p):
    out = []
    for c in p.contours:
        q = pathops.Path()
        c.draw(q.getPen())
        out.append(q)
    return out

uadv = gs[cmap[ord('u')]].width - 50
U = glyph('u', 0)
B = glyph('b', uadv)
D = glyph('d', uadv + xd)
# where b's halo eats d (b over d) and where d's halo eats b (d over b)
eatD = op(dilate(B, gap), D, pathops.PathOp.INTERSECTION)
eatB = op(dilate(D, gap), B, pathops.PathOp.INTERSECTION)
top = lambda q: (q.bounds[1] + q.bounds[3]) / 2 > 245
cD = [q for q in contours(eatD) if top(q)]
cB = [q for q in contours(eatB) if not top(q)]
info = {'eatD': [tuple(round(v) for v in q.bounds) for q in contours(eatD)], 'eatB': [tuple(round(v) for v in q.bounds) for q in contours(eatB)]}
for q in cD: D = op(D, q, pathops.PathOp.DIFFERENCE)
for q in cB: B = op(B, q, pathops.PathOp.DIFFERENCE)

def svg(p):
    pen = SVGPathPen(None); p.draw(pen); return pen.getCommands()
x0, y0, x1, y1 = op(op(U, B, pathops.PathOp.UNION), D, pathops.PathOp.UNION).bounds
print(json.dumps({'u': svg(U), 'b': svg(B), 'd': svg(D), 'bounds': [x0, y0, x1, y1], 'bx': uadv, 'info': info}))
