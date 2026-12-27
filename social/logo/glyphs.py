# Extract Syne 800 outlines for u, b, d as SVG paths (font units, y up) -> glyphs.json
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
f = TTFont('../assets/fonts/syne.woff2')
if 'fvar' in f:
    f = instantiateVariableFont(f, {'wght': 800})
gs = f.getGlyphSet(); cmap = f.getBestCmap()
out = {'upm': f['head'].unitsPerEm}
for ch in 'ubd':
    g = gs[cmap[ord(ch)]]
    p = SVGPathPen(gs); g.draw(p)
    b = BoundsPen(gs); g.draw(b)
    out[ch] = {'d': p.getCommands(), 'adv': g.width, 'bounds': b.bounds}
json.dump(out, open('glyphs.json', 'w'))
print({k: (v['adv'], v['bounds']) for k, v in out.items() if k != 'upm'}, out['upm'])
