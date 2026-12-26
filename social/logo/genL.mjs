// Final direction: Syne «ubd» with a cyan u, and the old chain link redrawn as the full stop.
import fs from 'fs';
const INK = '#0c1b2b', DARK = '#07111f', GOLD = '#e7b65a', CY = '#0097b2', CYS = '#34c6e0';
let id = 0;
// two interlocking stadium links, proper over/under with gaps in the background colour
export const link = (bg, a, b, w = 9.5) => {
  const c = 'k' + id++;
  const defs = [];
  const paint = (p) => { if (!Array.isArray(p)) return p; const g = 'q' + id++; defs.push(`<linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>`); return `url(#${g})`; };
  const pa = paint(a), pb = paint(b);
  const A = (s, sw) => `<rect x="4" y="4" width="58" height="30" rx="15" fill="none" stroke="${s}" stroke-width="${sw}"/>`;
  const B = (s, sw) => `<rect x="38" y="4" width="58" height="30" rx="15" fill="none" stroke="${s}" stroke-width="${sw}"/>`;
  return `<svg class="lk" viewBox="-3 -3 106 44"><defs>${defs.join('')}<clipPath id="${c}"><rect x="38" y="-6" width="24" height="25"/></clipPath></defs>
  ${A(pa, w)}${B(bg, w + 6)}${B(pb, w)}<g clip-path="url(#${c})">${A(bg, w + 6)}${A(pa, w)}</g></svg>`;
};
const V = [
  { name: 'Κρίκος σε σκούρο', note: 'Ο κρίκος σου όπως τον ξέρεις, ξανασχεδιασμένος: ίδιο πάχος με τα γράμματα, καθαρό πλέξιμο.', a: (c) => c, b: (c) => c },
  { name: 'Κρίκος κυανό + σκούρο', note: 'Ο πρώτος κρίκος παίρνει το κυανό του u: το logo «κλείνει» με το χρώμα που άνοιξε.', a: () => CY, b: (c) => c },
  { name: 'Κρίκος κυανό → χρυσό', note: 'Το κυανό του u περνάει στον κρίκο και καταλήγει σε χρυσό.', a: () => [CYS, CY], b: () => [GOLD, '#c9953f'] },
  { name: 'Κρίκος που ανεβαίνει', note: 'Ο κρίκος ανεβαίνει στο ύψος των γραμμάτων, σαν «αναβάθμιση».', a: () => CY, b: (c) => c, up: true },
];
const word = (v, color, size, bg) => `<span class="w" style="font-size:${size}px;color:${color}"><span style="color:${CY}">u</span>bd<span class="lkw${v.up ? ' up' : ''}">${link(bg, v.a(color), v.b(color))}</span></span>`;
const icon = (v, bg) => `<span class="w" style="font-size:78px;color:#fff"><span style="color:${CY}">u</span><span class="lkw${v.up ? ' up' : ''}">${link(bg, v.a('#fff'), v.b('#fff'))}</span></span>`;
const card = (v, i) => `<div class="v">
  <div class="head"><b>${i + 1}</b><span>${v.name}</span></div>
  <div class="big light">${word(v, INK, 150, '#fff')}</div>
  <div class="foot"><div class="small dark">${word(v, '#fff', 74, DARK)}</div><div class="app">${icon(v, DARK)}</div></div>
  <p>${v.note}</p></div>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url('../assets/fonts/syne.woff2') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 2400px; background: #eef3f7; font-family: 'Inter Display', sans-serif; color: ${INK}; padding: 70px 80px 50px; }
h1 { font-size: 60px; font-weight: 900; letter-spacing: -.03em; }
.sub { margin: 10px 0 44px; font-size: 24px; color: #5b6b7c; }
.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; }
.v { display: flex; flex-direction: column; gap: 16px; }
.head { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 700; }
.head b { display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 12px; background: ${INK}; color: #fff; font-size: 20px; }
.big { display: flex; align-items: center; justify-content: center; height: 330px; border-radius: 30px; }
.light { background: #fff; box-shadow: 0 20px 50px -30px rgba(12,27,43,.35); }
.foot { display: grid; grid-template-columns: 1fr 170px; gap: 16px; }
.small { display: flex; align-items: center; justify-content: center; height: 170px; border-radius: 26px; }
.dark { background: ${DARK}; }
.app { display: flex; align-items: center; justify-content: center; width: 170px; height: 170px; border-radius: 40px; background: ${DARK}; }
.w { display: inline-flex; align-items: baseline; font-family: 'Syne'; font-weight: 800; letter-spacing: -.05em; line-height: 1; }
.lkw { display: inline-block; margin-left: .06em; }
.lk { display: block; width: .64em; height: .266em; overflow: visible; }
.lkw.up { transform: translateY(-.46em); }
p { font-size: 19px; line-height: 1.45; color: #4a5a6b; }
</style></head><body>
<h1>ubd + κρίκος</h1><p class="sub">Το 7 (κυανό u) με τον κρίκο σου ξανασχεδιασμένο στη θέση της τελείας. Τέσσερις εκδοχές.</p>
<div class="grid">${V.map(card).join('')}</div></body></html>`;
fs.writeFileSync(new URL('./logo-link.html', import.meta.url), html);
