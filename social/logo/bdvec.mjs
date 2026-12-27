// «ubd» with interlocked b/d from weave.py (clean vector paths, no masks).
import { execFileSync } from 'child_process';
const cache = {};
export const geo = (xd = 440, gap = 30) => {
  const key = xd + ':' + gap;
  return (cache[key] ||= JSON.parse(execFileSync('python3', ['weave.py', String(xd), String(gap)], { cwd: new URL('.', import.meta.url).pathname })));
};
let n = 0;
const paint = (c, id) => Array.isArray(c)
  ? [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="-20"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`, `url(#${id})`]
  : ['', c];
export const ubd = ({ xd = 440, gap = 30, cu, cb, cd, height = 200, noU = false, pad = 30, depth = 0 }) => {
  const g = geo(xd, gap), k = 'v' + n++;
  const [gu, fu] = paint(cu, k + 'u'), [gb, fb] = paint(cb, k + 'b'), [gd, fd] = paint(cd, k + 'd');
  const x0 = noU ? g.bx + 60 : 30, x1 = g.bounds[2], y0 = -14, y1 = 690;
  const vb = `${x0 - pad} ${-(y1 + pad)} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}`;
  // depth: a soft contact shadow on the strand that passes underneath, only at its own crossing
  const sh = depth ? `<filter id="${k}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${18}"/></filter>
    <clipPath id="${k}cd"><path d="${g.d}"/></clipPath><clipPath id="${k}cb"><path d="${g.b}"/></clipPath>
    <clipPath id="${k}top"><rect x="-500" y="245" width="5000" height="1000"/></clipPath><clipPath id="${k}bot"><rect x="-500" y="-1000" width="5000" height="1245"/></clipPath>` : '';
  const shadows = depth ? `<g clip-path="url(#${k}cd)"><g clip-path="url(#${k}top)"><path d="${g.b}" fill="#000" opacity="${depth}" filter="url(#${k}f)" transform="translate(0 -14)"/></g></g>
    <g clip-path="url(#${k}cb)"><g clip-path="url(#${k}bot)"><path d="${g.d}" fill="#000" opacity="${depth}" filter="url(#${k}f)" transform="translate(0 -14)"/></g></g>` : '';
  return `<svg viewBox="${vb}" style="height:${height}px;display:block" overflow="visible"><defs>${gu}${gb}${gd}${sh}</defs><g transform="scale(1 -1)">
  ${noU ? '' : `<path d="${g.u}" fill="${fu}"/>`}<path d="${g.b}" fill="${fb}"/><path d="${g.d}" fill="${fd}"/>${shadows}</g></svg>`;
};
