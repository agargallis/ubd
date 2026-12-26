// Builds logo-concepts.html: three upgrade directions for the UBD logo, each on light, dark, icon and in use.
import fs from 'fs';
const CY = '#0097b2', CYS = '#34c6e0', GO = '#c9953f', GOS = '#e7b65a', INK = '#0c1b2b', DARK = '#07111f';
let gid = 0;
const grad = (a, b) => { const id = 'g' + gid++; return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`]; };

// 1. Evolution: two interlocking links (cyan + gold) + UBD wordmark
const links = (bg, s = 1) => {
  const [ga, da] = grad(CYS, CY); const [gb, db] = grad(GOS, GO); const cid = 'c' + gid++;
  const A = (st, w) => `<rect x="6" y="16" width="80" height="40" rx="20" fill="none" stroke="${st}" stroke-width="${w}"/>`;
  const B = (st, w) => `<rect x="54" y="28" width="80" height="40" rx="20" fill="none" stroke="${st}" stroke-width="${w}"/>`;
  return `<svg width="${140 * s}" height="${84 * s}" viewBox="0 0 140 84"><defs>${da}${db}<clipPath id="${cid}"><rect x="74" y="14" width="24" height="30"/></clipPath></defs>
  <g transform="rotate(-20 70 42)">
  ${A(`url(#${ga})`, 10)}${B(bg, 18)}${B(`url(#${gb})`, 10)}
  <g clip-path="url(#${cid})">${A(bg, 18)}${A(`url(#${ga})`, 10)}</g>
  </g></svg>`;
};
// 2. Upgrade: U whose right stem rises into an arrow
const uArrow = (s = 1, col) => {
  const [g, d] = grad(CYS, GOS);
  const st = col || `url(#${g})`;
  return `<svg width="${90 * s}" height="${100 * s}" viewBox="0 0 90 100"><defs>${d}</defs>
  <path d="M16 44 V62 a29 29 0 0 0 58 0 V26" fill="none" stroke="${st}" stroke-width="15" stroke-linecap="round"/>
  <path d="M52 30 L74 6 L96 30" transform="translate(-11 0)" fill="none" stroke="${st}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

const wm1 = (c, tag) => `<div class="wm1" style="color:${c}"><span class="w">UBD</span><span class="tg" style="color:${tag}">UPGRADING BUSINESS DIGITALLY</span></div>`;
const L1 = (bg, c, tag) => `<div class="lock">${links(bg)}${wm1(c, tag)}</div>`;
const L2 = (c, tag) => `<div class="lock">${uArrow()}<div class="wm2" style="color:${c}"><span class="w">UBD</span><span class="tg" style="color:${tag}">Upgrading Business Digitally</span></div></div>`;
const L3 = (c, tag) => `<div class="wm3" style="color:${c}"><span class="w">ubd<i class="dot"></i></span><span class="tg" style="color:${tag}">upgrading business digitally</span></div>`;

const icon1 = `<div class="app" style="background:${DARK}">${links(DARK, 0.95)}</div>`;
const icon2 = `<div class="app" style="background:linear-gradient(135deg,${CY},#0b5f8a)">${uArrow(0.95, '#fff')}</div>`;
const icon3 = `<div class="app" style="background:${INK}"><span class="ic3">u<i class="dot"></i></span></div>`;

const header = (logo) => `<div class="hdr"><div class="hl">${logo}</div><div class="nav"><span>Υπηρεσίες</span><span>Έργα</span><span>Επικοινωνία</span></div></div>`;
const avatar = (ic) => `<div class="ava">${ic}<div class="meta"><b>ubd.gr</b><small>Υπηρεσία επιχειρηματικής ανάπτυξης</small></div></div>`;

const rows = [
  ['01', 'Εξέλιξη', 'Το UBD που ήδη αναγνωρίζεται, με τον κρίκο να γίνεται δύο αλυσιδωτοί κρίκοι σε κυανό και χρυσό: η επιχείρηση δεμένη με το ψηφιακό. Καθαρό tagline.',
    L1('#ffffff', INK, '#5b6b7c'), L1(DARK, '#fff', '#9fb2c6'), icon1, `<div class="sm">${links('#f4f8fb', 0.5)}<span class="smw" style="color:${INK}">UBD</span></div>`],
  ['02', 'Σύμβολο «Upgrade»', 'Το U ανεβαίνει σε βέλος: αναβάθμιση με μια ματιά. Το σύμβολο στέκεται και μόνο του σε avatar, favicon και γωνία reel.',
    L2(INK, '#5b6b7c'), L2('#fff', '#9fb2c6'), icon2, `<div class="sm">${uArrow(0.42)}<span class="smw2" style="color:${INK}">UBD</span></div>`],
  ['03', 'Μοντέρνο wordmark', 'Μόνο γράμματα, πεζά, γεωμετρικά, με τη χρυσή τελεία ως υπογραφή. Λιτό, σίγουρο, tech.',
    L3(INK, '#5b6b7c'), L3('#fff', '#9fb2c6'), icon3, `<div class="sm"><span class="smw3" style="color:${INK}">ubd<i class="dot"></i></span></div>`],
];
const icons = [icon1, icon2, icon3];

const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Syne'; src: url('../assets/fonts/syne.woff2') format('woff2'); font-weight: 400 800; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 2400px; background: #eef3f7; font-family: 'Inter Display', sans-serif; color: ${INK}; padding: 70px 80px; }
h1 { font-size: 64px; font-weight: 900; letter-spacing: -.03em; }
.sub { margin: 10px 0 50px; font-size: 24px; color: #5b6b7c; }
.row { display: grid; grid-template-columns: 330px 560px 560px 200px 1fr; gap: 26px; align-items: stretch; margin-bottom: 34px; }
.info { padding: 30px 6px; }
.num { font-size: 22px; font-weight: 800; color: ${GO}; letter-spacing: .1em; }
.info h2 { margin: 6px 0 12px; font-size: 38px; font-weight: 900; letter-spacing: -.02em; }
.info p { font-size: 19px; line-height: 1.45; color: #4a5a6b; }
.card { display: flex; align-items: center; justify-content: center; height: 300px; border-radius: 28px; }
.light { background: #fff; box-shadow: 0 20px 50px -30px rgba(12,27,43,.35); }
.dark { background: ${DARK}; }
.lock { display: flex; align-items: center; gap: 22px; }
.wm1, .wm2, .wm3 { display: flex; flex-direction: column; }
.wm1 .w { font-size: 108px; font-weight: 900; letter-spacing: -.045em; line-height: .9; }
.wm1 .tg { margin-top: 10px; font-size: 13.5px; font-weight: 700; letter-spacing: .28em; }
.wm2 .w { font-family: 'Syne'; font-size: 104px; font-weight: 700; letter-spacing: -.03em; line-height: .9; }
.wm2 .tg { margin-top: 10px; font-size: 18px; font-weight: 600; letter-spacing: .04em; }
.wm3 { align-items: flex-start; }
.wm3 .w { font-family: 'Syne'; font-size: 130px; font-weight: 800; letter-spacing: -.05em; line-height: .85; }
.dot { display: inline-block; width: .2em; height: .2em; margin-left: .05em; border-radius: 50%; background: ${GOS}; }
.wm3 .tg { margin-top: 14px; font-size: 19px; font-weight: 500; letter-spacing: .06em; }
.ico { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; height: 300px; }
.app { display: flex; align-items: center; justify-content: center; width: 150px; height: 150px; border-radius: 36px; box-shadow: 0 20px 40px -20px rgba(0,0,0,.5); }
.ic3 { font-family: 'Syne'; font-size: 96px; font-weight: 800; color: #fff; letter-spacing: -.05em; margin-top: -14px; }
.fav { display: flex; gap: 14px; align-items: center; }
.fav .app { width: 48px; height: 48px; border-radius: 12px; overflow: hidden; }
.fav .app svg { transform: scale(.32); }
.fav .ic3 { font-size: 30px; margin-top: -4px; }
.use { display: flex; flex-direction: column; gap: 16px; justify-content: center; height: 300px; }
.hdr { display: flex; align-items: center; justify-content: space-between; gap: 30px; height: 84px; padding: 0 28px; border-radius: 22px; background: #fff; box-shadow: 0 16px 40px -28px rgba(12,27,43,.4); }
.hl { display: flex; align-items: center; }
.sm { display: flex; align-items: center; gap: 10px; flex: none; white-space: nowrap; }
.smw { font-size: 40px; font-weight: 900; letter-spacing: -.045em; }
.smw2 { font-family: 'Syne'; font-size: 38px; font-weight: 700; letter-spacing: -.04em; }
.smw3 { font-family: 'Syne'; font-size: 46px; font-weight: 800; letter-spacing: -.05em; }
.nav { display: flex; gap: 22px; font-size: 16px; font-weight: 600; color: #5b6b7c; }
.ava { display: flex; align-items: center; gap: 20px; height: 150px; padding: 0 28px; border-radius: 22px; background: #fff; box-shadow: 0 16px 40px -28px rgba(12,27,43,.4); }
.ava .app { width: 104px; height: 104px; border-radius: 50%; box-shadow: none; overflow: hidden; }
.ava .app svg { transform: scale(.7); }
.ava .ic3 { font-size: 64px; margin-top: -10px; }
.meta { display: flex; flex-direction: column; gap: 4px; }
.meta b { font-size: 24px; } .meta small { font-size: 17px; color: #6b7b8c; }
</style></head><body>
<h1>UBD · Νέο logo</h1><p class="sub">Τρεις κατευθύνσεις αναβάθμισης: σε ανοιχτό, σε σκούρο, ως εικονίδιο και σε πραγματική χρήση.</p>
${rows.map(([n, t, d, l, dk, ic, sm], i) => `<div class="row">
<div class="info"><div class="num">${n}</div><h2>${t}</h2><p>${d}</p></div>
<div class="card light">${l}</div><div class="card dark">${dk}</div>
<div class="ico">${ic}<div class="fav">${icons[i]}<small style="font-size:14px;color:#6b7b8c">favicon</small></div></div>
<div class="use">${header(sm)}${avatar(icons[i])}</div></div>`).join('')}
</body></html>`;
fs.writeFileSync(new URL('./logo-concepts.html', import.meta.url), html);
