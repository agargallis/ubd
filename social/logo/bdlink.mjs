// «ubd» where the mirrored bowls of b and d interlock like the chain link.
// Glyphs are the real Syne 800 outlines (glyphs.json); the weave is done with masks.
import fs from 'fs';
const G = JSON.parse(fs.readFileSync(new URL('./glyphs.json', import.meta.url)));
export const CY = '#0097b2', INK = '#0c1b2b';
let n = 0;
// crossings: computed by lens() in the browser beforehand and passed in (font units, y up)
export const mark = ({ xd = 700, bg = '#fff', cu = CY, cb = INK, cdd = INK, gap = 34, height = 200, noU = false }) => {
  const k = 'm' + n++;
  const uAdv = G.u.adv - 50, bx = noU ? 0 : uAdv, dx = bx + xd;
  const W = dx + G.d.bounds[2] + 40, H = 760;
  const paint = (c, id) => Array.isArray(c) ? [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="690" x2="0" y2="-20"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`, `url(#${id})`] : ['', c];
  const [gb, fb] = paint(cb, k + 'gb'), [gd, fd] = paint(cdd, k + 'gd'), [gu, fu] = paint(cu, k + 'gu');
  const b = (fill, sw = 0, st = 'none') => `<path transform="translate(${bx} 0)" d="${G.b.d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const d = (fill, sw = 0, st = 'none') => `<path transform="translate(${dx} 0)" d="${G.d.d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return `<svg class="bd" viewBox="0 ${-H + 720} ${W} ${H}" style="height:${height}px" overflow="visible">
  <defs>${gb}${gd}${gu}
    <clipPath id="${k}t"><rect x="${bx + 300}" y="246" width="900" height="600"/></clipPath>
    <clipPath id="${k}b"><rect x="${bx + 300}" y="-200" width="900" height="446"/></clipPath>
    <mask id="${k}m" maskUnits="userSpaceOnUse" x="-200" y="-300" width="${W + 400}" height="1300"><rect x="-200" y="-300" width="${W + 400}" height="1300" fill="#fff"/><g clip-path="url(#${k}t)">${b('#000', gap * 2, '#000')}</g></mask>
  </defs>
  <g transform="translate(0 690) scale(1 -1)">
    ${noU ? '' : `<path d="${G.u.d}" fill="${fu}"/>`}
    ${b(fb)}
    <g clip-path="url(#${k}b)">${d(bg, gap * 2, bg)}</g>
    <g mask="url(#${k}m)">${d(fd)}</g>
  </g></svg>`;
};
