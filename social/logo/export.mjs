// Export the approved mark: transparent PNGs + self-contained SVGs (font embedded).
import fs from 'fs';
import { chain } from './genF.mjs';
const font = fs.readFileSync(new URL('../assets/fonts/syne.woff2', import.meta.url)).toString('base64');
const CY = '#0097b2', INK = '#0c1b2b';
const css = `@font-face{font-family:'Syne';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:400 800}
html,body{margin:0;background:transparent}.w{display:inline-flex;align-items:baseline;font-family:'Syne';font-weight:800;letter-spacing:-.05em;line-height:1;padding:.22em .14em .16em .1em}
.lk{display:inline-block;margin-left:.05em;transform:translateY(-.5em)}.ch{display:block;width:.62em;height:.3em;overflow:visible}`;
const v = {
  'ubd-logo-light': { color: INK, bg: '#fff', opt: {}, text: 'bd' },
  'ubd-logo-dark': { color: '#fff', opt: { b: ['#ffffff', '#c9d6e2'] }, text: 'bd' },
  'ubd-icon-dark': { color: '#fff', opt: { b: ['#ffffff', '#c9d6e2'] }, text: '' },
  'ubd-icon-light': { color: INK, opt: {}, text: '' },
};
fs.mkdirSync(new URL('./final/', import.meta.url), { recursive: true });
for (const [name, o] of Object.entries(v)) {
  // background colour for the weave gap: transparent export needs a real knockout, so use the
  // page colour the mark is meant for (white for light, near-black for dark)
  const bg = name.includes('dark') ? '#07111f' : '#ffffff';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><span class="w" style="font-size:400px;color:${o.color}"><span style="color:${CY}">u</span>${o.text}<span class="lk">${chain({ bg, ...o.opt })}</span></span></body></html>`;
  fs.writeFileSync(new URL(`./final/${name}.html`, import.meta.url), html);
}
