// Final mark: Syne «ubd» with cyan u and a raised, truly interlocked chain link (cyan + ink), premium shading.
import fs from 'fs';
const INK = '#0c1b2b', DARK = '#07111f', CY = '#0097b2';
let n = 0;
// Two links, the second one higher (ascending). They cross exactly twice: A over B at the top-left
// crossing, B over A at the bottom-right one, with a hair gap and a soft contact shadow.
export const chain = ({ bg, a = ['#3fd0ea', '#0088a3'], b = ['#22384f', '#0b1726'], w = 9 }) => {
  // Seam-free weave: A drawn whole; B masked out where A passes over it (top-left crossing);
  // a background-coloured halo under B only where B passes over A (bottom-right crossing).
  const k = n++, g = w / 2 + 1.8;
  const A = (s, sw) => `<rect x="4" y="16" width="64" height="30" rx="15" fill="none" stroke="${s}" stroke-width="${sw}"/>`;
  const B = (s, sw) => `<rect x="40" y="4" width="64" height="30" rx="15" fill="none" stroke="${s}" stroke-width="${sw}"/>`;
  return `<svg class="ch" viewBox="-2 -2 112 54">
  <defs>
    <linearGradient id="a${k}" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="52"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient>
    <linearGradient id="b${k}" gradientUnits="userSpaceOnUse" x1="0" y1="-2" x2="0" y2="40"><stop offset="0" stop-color="${b[0]}"/><stop offset="1" stop-color="${b[1]}"/></linearGradient>
    <clipPath id="p${k}"><circle cx="40.3" cy="16" r="10.5"/></clipPath>
    <clipPath id="q${k}"><circle cx="67.7" cy="34" r="10.5"/></clipPath>
    <mask id="m${k}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="120" height="60"><rect x="-5" y="-5" width="120" height="60" fill="#fff"/><g clip-path="url(#p${k})">${A('#000', g * 2)}</g></mask>
  </defs>
  ${A(`url(#a${k})`, w)}
  <g clip-path="url(#q${k})">${B(bg, g * 2)}</g>
  <g mask="url(#m${k})">${B(`url(#b${k})`, w)}</g>
</svg>`;
};
const dark = { bg: DARK, b: ['#ffffff', '#c9d6e2'] };
const word = (color, size, opt) => `<span class="w" style="font-size:${size}px;color:${color}"><span style="color:${CY}">u</span>bd<span class="lk">${chain(opt)}</span></span>`;
const icon = (size, opt) => `<span class="w" style="font-size:${size}px;color:#fff"><span style="color:${CY}">u</span><span class="lk">${chain(opt)}</span></span>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url('../assets/fonts/syne.woff2') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 2400px; background: #eef3f7; font-family: 'Inter Display', sans-serif; color: ${INK}; padding: 70px 80px 60px; }
h1 { font-size: 60px; font-weight: 900; letter-spacing: -.03em; }
.sub { margin: 10px 0 40px; font-size: 24px; color: #5b6b7c; }
.row { display: grid; gap: 30px; margin-bottom: 30px; }
.r1 { grid-template-columns: 1.4fr 1fr; }
.r2 { grid-template-columns: 1fr 1fr 300px; }
.card { display: flex; align-items: center; justify-content: center; border-radius: 32px; }
.light { background: #fff; box-shadow: 0 24px 60px -34px rgba(12,27,43,.4); }
.dark { background: radial-gradient(120% 140% at 30% 0%, #0f2440 0%, ${DARK} 60%); }
.w { display: inline-flex; align-items: baseline; font-family: 'Syne'; font-weight: 800; letter-spacing: -.05em; line-height: 1; }
.lk { display: inline-block; margin-left: .05em; transform: translateY(-.5em); }
.ch { display: block; width: .62em; height: .3em; overflow: visible; }
.app { width: 300px; height: 300px; border-radius: 70px; background: radial-gradient(120% 120% at 30% 0%, #11294a, ${DARK} 65%); box-shadow: 0 30px 60px -30px rgba(0,0,0,.6); }
.label { margin: 0 0 12px 6px; font-size: 20px; font-weight: 700; color: #5b6b7c; letter-spacing: .04em; }
</style></head><body>
<h1>ubd · τελικό σήμα</h1><p class="sub">Το 4 με τους κρίκους ξανασχεδιασμένους: πραγματικά πλεγμένοι, ο δεύτερος πιο ψηλά (ανεβαίνει), με καθαρό κενό εκεί που ο ένας περνάει πάνω από τον άλλο.</p>
<div class="row r1">
  <div><div class="label">ΣΕ ΛΕΥΚΟ</div><div class="card light" style="height:460px">${word(INK, 230, { bg: '#fff' })}</div></div>
  <div><div class="label">ΟΙ ΚΡΙΚΟΙ ΑΠΟ ΚΟΝΤΑ</div><div class="card light" style="height:460px"><span style="font-size:780px;line-height:0">${chain({ bg: '#fff' })}</span></div></div>
</div>
<div class="row r2">
  <div><div class="label">ΣΕ ΣΚΟΥΡΟ</div><div class="card dark" style="height:300px">${word('#fff', 140, dark)}</div></div>
  <div><div class="label">ΜΙΚΡΟ ΜΕΓΕΘΟΣ</div><div class="card light" style="height:300px;gap:60px">${word(INK, 56, { bg: '#fff' })}${word(INK, 32, { bg: '#fff' })}</div></div>
  <div><div class="label">ΕΙΚΟΝΙΔΙΟ</div><div class="card app">${icon(150, dark)}</div></div>
</div>
</body></html>`;
fs.writeFileSync(new URL('./logo-final.html', import.meta.url), html);
