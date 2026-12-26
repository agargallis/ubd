// Refinements of direction 03 (lowercase wordmark + dot): six variations, each on light, dark and as an icon.
import fs from 'fs';
const INK = '#0c1b2b', DARK = '#07111f', GOLD = '#e7b65a', CY = '#0097b2', CYS = '#34c6e0';
const V = [
  { n: 'A', font: 'Syne', w: 800, ls: '-.05em', name: 'Syne · χρυσή τελεία', dot: GOLD, note: 'Το 03 όπως το είδες, πιο σφιχτό και ισορροπημένο.' },
  { n: 'B', font: 'Sora', w: 800, ls: '-.035em', name: 'Sora · τελεία κυανό→χρυσό', dot: `linear-gradient(135deg, ${CYS}, ${GOLD})`, note: 'Πιο στρογγυλά γράμματα, η τελεία παίρνει τα δύο χρώματα της UBD.' },
  { n: 'C', font: 'Outfit', w: 800, ls: '-.03em', name: 'Outfit · τελεία που «ανεβαίνει»', dot: GOLD, up: true, note: 'Η τελεία ανεβαίνει στο ύψος των γραμμάτων: αναβάθμιση, διακριτικά.' },
  { n: 'D', font: 'Unbounded', w: 700, ls: '-.04em', name: 'Unbounded · φαρδύ, μοντέρνο', dot: GOLD, note: 'Φαρδιά, δυνατά γράμματα με χαρακτήρα tech brand.' },
  { n: 'E', font: 'Manrope', w: 800, ls: '-.035em', name: 'Manrope · κυανό d', dot: GOLD, accent: true, note: 'Το d σε κυανό και η τελεία σε χρυσό: και τα δύο χρώματα, λιτά.' },
  { n: 'F', font: 'Space Grotesk', w: 700, ls: '-.05em', name: 'Space Grotesk · με tagline', dot: GOLD, tag: true, note: 'Πιο τεχνικό ύφος, με το «upgrading business digitally» δεμένο από κάτω.' },
];
const face = (f, file) => `@font-face { font-family: '${f}'; src: url('../assets/fonts/${file}.woff2') format('woff2'); font-weight: 100 900; }`;
const word = (v, color, size) => {
  const d = v.accent ? `<span style="color:${CY}">d</span>` : 'd';
  const dot = `<i class="dot${v.up ? ' up' : ''}" style="background:${v.dot}"></i>`;
  return `<span class="w" style="font-family:'${v.font}';font-weight:${v.w};letter-spacing:${v.ls};color:${color};font-size:${size}px">ub${d}${dot}</span>`;
};
const card = (v) => `<div class="v">
  <div class="head"><b>${v.n}</b><span>${v.name}</span></div>
  <div class="big light">${word(v, INK, 150)}${v.tag ? `<span class="tg" style="color:#5b6b7c">upgrading business digitally</span>` : ''}</div>
  <div class="foot">
    <div class="small dark">${word(v, '#fff', 74)}</div>
    <div class="app" style="background:${DARK}">${word({ ...v, accent: false }, '#fff', 80).replace('ub', '').replace(/>d</, '>u<')}</div>
  </div>
  <p>${v.note}</p></div>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
${face('Syne', 'syne')}${face('Sora', 'sora')}${face('Outfit', 'outfit')}${face('Unbounded', 'unbounded')}${face('Manrope', 'manrope')}${face('Space Grotesk', 'spacegrotesk')}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 2400px; background: #eef3f7; font-family: 'Inter Display', sans-serif; color: ${INK}; padding: 70px 80px 50px; }
h1 { font-size: 60px; font-weight: 900; letter-spacing: -.03em; }
.sub { margin: 10px 0 44px; font-size: 24px; color: #5b6b7c; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 34px; }
.v { display: flex; flex-direction: column; gap: 16px; }
.head { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 700; }
.head b { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: ${INK}; color: #fff; font-size: 20px; }
.big { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px; border-radius: 28px; }
.light { background: #fff; box-shadow: 0 20px 50px -30px rgba(12,27,43,.35); }
.foot { display: grid; grid-template-columns: 1fr 150px; gap: 16px; }
.small { display: flex; align-items: center; justify-content: center; height: 150px; border-radius: 24px; }
.dark { background: ${DARK}; }
.app { display: flex; align-items: center; justify-content: center; width: 150px; height: 150px; border-radius: 36px; }
.w { display: inline-flex; align-items: baseline; line-height: 1; }
.dot { display: inline-block; width: .19em; height: .19em; margin-left: .06em; border-radius: 50%; }
.dot.up { transform: translateY(-.36em); }
.tg { margin-top: 14px; font-family: 'Space Grotesk'; font-size: 22px; font-weight: 500; letter-spacing: .08em; }
p { font-size: 18px; line-height: 1.45; color: #4a5a6b; }
</style></head><body>
<h1>Κατεύθυνση 03 · Βελτιώσεις</h1><p class="sub">Έξι παραλλαγές του «ubd.»: ίδια ιδέα, διαφορετική γραμματοσειρά και λεπτομέρεια.</p>
<div class="grid">${V.map(card).join('')}</div></body></html>`;
fs.writeFileSync(new URL('./logo-03.html', import.meta.url), html);
