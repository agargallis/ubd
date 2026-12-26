// Direction 03-A, same font (Syne 800): twelve detail variations of «ubd.»
import fs from 'fs';
const INK = '#0c1b2b', DARK = '#07111f', GOLD = '#e7b65a', CY = '#0097b2', CYS = '#34c6e0';
const GRAD = `linear-gradient(135deg, ${CYS}, ${GOLD})`;
const V = [
  { name: 'Χρυσή τελεία (το A)', note: 'Η βάση: σκούρο ubd και χρυσή τελεία.' },
  { name: 'Τελεία κυανό → χρυσό', dot: GRAD, note: 'Η τελεία κρατάει και τα δύο χρώματα της UBD.' },
  { name: 'Κυανή τελεία', dot: CY, note: 'Πιο ψυχρό, πιο «digital».' },
  { name: 'Τελεία που ανεβαίνει', up: true, note: 'Η τελεία ανεβαίνει στο ύψος των γραμμάτων: αναβάθμιση.' },
  { name: 'Ρόμβος αντί για τελεία', shape: 'diamond', note: 'Ο χρυσός ρόμβος που ήδη έχουν οι τίτλοι του ubd.gr.' },
  { name: 'Κρίκος αντί για τελεία', shape: 'link', note: 'Ο κρίκος του παλιού logo γίνεται η υπογραφή στο τέλος.' },
  { name: 'Κυανό u', u: CY, note: 'Το πρώτο γράμμα στο χρώμα της UBD, η τελεία σε χρυσό.' },
  { name: 'Κεφαλαία UBD.', upper: true, note: 'Ίδια γραμματοσειρά, πιο επίσημο, πιο κοντά στο σημερινό UBD.' },
  { name: 'Τελεία με δαχτυλίδι', shape: 'ring', note: 'Η τελεία με έναν λεπτό κύκλο γύρω της, σαν «στόχος».' },
  { name: 'Περίγραμμα', outline: true, note: 'Μόνο το περίγραμμα των γραμμάτων: ελαφρύ, για ειδικές χρήσεις.' },
  { name: 'Με tagline', tag: true, note: 'Το «upgrading business digitally» σε μία γραμμή από κάτω.' },
  { name: 'Μέσα σε πλαίσιο', box: true, note: 'Το ubd. μέσα σε στρογγυλεμένο πλαίσιο, σαν σφραγίδα.' },
];
const mark = (v, size) => {
  const g = v.dot || GOLD;
  if (v.shape === 'diamond') return `<i class="dia" style="background:${g}"></i>`;
  if (v.shape === 'ring') return `<i class="ring" style="border-color:${g}"><i style="background:${g}"></i></i>`;
  if (v.shape === 'link') return `<svg class="lnk" viewBox="0 0 60 30"><rect x="3" y="5" width="32" height="20" rx="10" fill="none" stroke="${CYS}" stroke-width="5"/><rect x="25" y="5" width="32" height="20" rx="10" fill="none" stroke="${GOLD}" stroke-width="5"/></svg>`;
  return `<i class="dot${v.up ? ' up' : ''}" style="background:${g}"></i>`;
};
const word = (v, color, size, iconOnly) => {
  const txt = v.upper ? (iconOnly ? 'U' : 'UBD') : (iconOnly ? 'u' : 'ubd');
  const letters = v.u && !iconOnly ? `<span style="color:${v.u}">${txt[0]}</span>${txt.slice(1)}` : (v.u && iconOnly ? `<span style="color:${v.u}">${txt}</span>` : txt);
  const st = v.outline ? `color:transparent;-webkit-text-stroke:${Math.max(2, size / 40)}px ${color}` : `color:${color}`;
  return `<span class="w" style="font-size:${v.upper ? size * 0.82 : size}px;${st}">${letters}${mark(v, size)}</span>`;
};
const cell = (v, i, color, size, bg) => {
  const w = word(v, color, size);
  const inner = v.tag ? `<div class="stack">${w}<span class="tg" style="color:${color === '#fff' ? '#9fb2c6' : '#5b6b7c'}">upgrading business digitally</span></div>` : w;
  return v.box ? `<div class="boxed" style="border-color:${color}">${inner}</div>` : inner;
};
const card = (v, i) => `<div class="v">
  <div class="head"><b>${i + 1}</b><span>${v.name}</span></div>
  <div class="big light">${cell(v, i, INK, 130)}</div>
  <div class="foot"><div class="small dark">${cell(v, i, '#fff', 62)}</div><div class="app" style="background:${DARK}">${word(v, '#fff', 76, true)}</div></div>
  <p>${v.note}</p></div>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url('../assets/fonts/syne.woff2') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 2400px; background: #eef3f7; font-family: 'Inter Display', sans-serif; color: ${INK}; padding: 70px 80px 50px; }
h1 { font-size: 60px; font-weight: 900; letter-spacing: -.03em; }
.sub { margin: 10px 0 44px; font-size: 24px; color: #5b6b7c; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 34px 34px; }
.v { display: flex; flex-direction: column; gap: 14px; }
.head { display: flex; align-items: center; gap: 14px; font-size: 24px; font-weight: 700; }
.head b { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: ${INK}; color: #fff; font-size: 19px; }
.big { display: flex; align-items: center; justify-content: center; height: 270px; border-radius: 28px; }
.light { background: #fff; box-shadow: 0 20px 50px -30px rgba(12,27,43,.35); }
.foot { display: grid; grid-template-columns: 1fr 140px; gap: 14px; }
.small { display: flex; align-items: center; justify-content: center; height: 140px; border-radius: 24px; }
.dark { background: ${DARK}; }
.app { display: flex; align-items: center; justify-content: center; width: 140px; height: 140px; border-radius: 34px; }
.w { display: inline-flex; align-items: baseline; font-family: 'Syne'; font-weight: 800; letter-spacing: -.05em; line-height: 1; }
.dot { display: inline-block; width: .19em; height: .19em; margin-left: .06em; border-radius: 50%; }
.dot.up { transform: translateY(-.36em); }
.dia { display: inline-block; width: .16em; height: .16em; margin-left: .1em; transform: rotate(45deg) translateY(-.02em); }
.ring { display: inline-flex; align-items: center; justify-content: center; width: .3em; height: .3em; margin-left: .04em; border: .035em solid; border-radius: 50%; transform: translateY(.05em); }
.ring i { width: .13em; height: .13em; border-radius: 50%; }
.lnk { width: .44em; height: .22em; margin-left: .07em; }
.stack { display: flex; flex-direction: column; align-items: flex-start; }
.tg { margin-top: .5em; font-family: 'Inter Display'; font-size: 20px; font-weight: 600; letter-spacing: .12em; }
.small .tg { font-size: 11px; }
.boxed { padding: .12em .32em .2em; border: 6px solid; border-radius: 28px; font-size: 1em; }
.small .boxed { border-width: 3px; border-radius: 16px; }
p { font-size: 18px; line-height: 1.45; color: #4a5a6b; }
</style></head><body>
<h1>«ubd.» · Εναλλακτικές λεπτομέρειες</h1><p class="sub">Ίδια γραμματοσειρά (Syne), δώδεκα παραλλαγές στο χρώμα, στην τελεία και στη σύνθεση.</p>
<div class="grid">${V.map(card).join('')}</div></body></html>`;
fs.writeFileSync(new URL('./logo-A.html', import.meta.url), html);
