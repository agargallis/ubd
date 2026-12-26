// Instagram profile pictures (1080×1080, shown as a circle): light and dark.
import fs from 'fs';
import { chain } from './genF.mjs';
const CY = '#0097b2', INK = '#0c1b2b';
const V = {
  light: { bg: 'radial-gradient(90% 90% at 30% 20%, #ffffff 0%, #f1f8fc 55%, #e3f1f9 100%)', gap: '#f6fbfd', color: INK, opt: {} },
  dark: { bg: 'radial-gradient(95% 95% at 30% 15%, #12305a 0%, #0a1a30 50%, #07111f 100%)', gap: '#0b1c33', color: '#fff', opt: { b: ['#ffffff', '#c9d6e2'] } },
};
for (const [name, v] of Object.entries(V)) {
  fs.writeFileSync(new URL(`./insta-${name}.html`, import.meta.url), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Syne';src:url('../assets/fonts/syne.woff2') format('woff2');font-weight:400 800}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1080px;background:${v.bg};display:flex;align-items:center;justify-content:center}
.w{display:inline-flex;align-items:baseline;font-family:'Syne';font-weight:800;letter-spacing:-.05em;line-height:1;font-size:250px;color:${v.color};transform:translate(-8px,22px)}
.lk{display:inline-block;margin-left:.05em;transform:translateY(-.5em)}.ch{display:block;width:.62em;height:.3em;overflow:visible}
</style></head><body><span class="w"><span style="color:${CY}">u</span>bd<span class="lk">${chain({ bg: v.gap, ...v.opt })}</span></span></body></html>`);
}
