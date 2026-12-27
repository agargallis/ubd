// Sheet: «ubd» with b and d interlocking like the chain link. Four colour versions.
import fs from 'fs';
import { mark, CY, INK } from './bdlink.mjs';
const DARK = '#07111f', CYG = ['#3fd0ea', '#0088a3'], INKG = ['#2a4360', '#0b1726'], WG = ['#ffffff', '#c9d6e2'];
const XD = 495;
const V = [
  { name: 'Κυανό u + κυανό d', note: 'Το u και το d στο κυανό, το b σκούρο: οι δύο κρίκοι ξεχωρίζουν καθαρά.', light: { cu: CY, cb: INK, cdd: CY }, dark: { cu: CY, cb: '#fff', cdd: CY } },
  { name: 'Με διαβάθμιση', note: 'Ίδιο με το 1, με τη διαβάθμιση του κρίκου μας στο d.', light: { cu: CY, cb: INK, cdd: CYG }, dark: { cu: CY, cb: '#fff', cdd: CYG } },
  { name: 'Premium κρίκος', note: 'Και τα δύο γράμματα με διαβάθμιση, όπως οι κρίκοι που εγκρίναμε.', light: { cu: CY, cb: INKG, cdd: CYG }, dark: { cu: CY, cb: WG, cdd: CYG } },
  { name: 'Σκούρο u', note: 'Μόνο το d κυανό: όλο το βλέμμα πάει στον κρίκο που σχηματίζουν b και d.', light: { cu: INK, cb: INK, cdd: CYG }, dark: { cu: '#fff', cb: '#fff', cdd: CYG } },
];
const card = (v, i) => `<div class="v">
  <div class="head"><b>${i + 1}</b><span>${v.name}</span></div>
  <div class="big light">${mark({ xd: XD, bg: '#fff', height: 230, ...v.light })}</div>
  <div class="foot"><div class="small dark">${mark({ xd: XD, bg: DARK, height: 110, ...v.dark })}</div>
  <div class="app">${mark({ xd: XD, bg: DARK, height: 64, noU: true, ...v.dark })}</div></div>
  <p>${v.note}</p></div>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:2400px;background:#eef3f7;font-family:'Inter Display',sans-serif;color:${INK};padding:70px 80px 60px}
h1{font-size:60px;font-weight:900;letter-spacing:-.03em}.sub{margin:10px 0 44px;font-size:24px;color:#5b6b7c}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:44px}.v{display:flex;flex-direction:column;gap:16px}
.head{display:flex;align-items:center;gap:14px;font-size:26px;font-weight:700}
.head b{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:${INK};color:#fff;font-size:20px}
.big{display:flex;align-items:center;justify-content:center;height:380px;border-radius:30px}
.light{background:#fff;box-shadow:0 20px 50px -30px rgba(12,27,43,.35)}
.foot{display:grid;grid-template-columns:1fr 200px;gap:16px}
.small{display:flex;align-items:center;justify-content:center;height:200px;border-radius:26px}
.dark{background:radial-gradient(120% 140% at 30% 0%,#0f2440 0%,${DARK} 60%)}
.app{display:flex;align-items:center;justify-content:center;width:200px;height:200px;border-radius:46px;background:radial-gradient(120% 120% at 30% 0%,#11294a,${DARK} 65%)}
p{font-size:19px;line-height:1.45;color:#4a5a6b}
</style></head><body>
<h1>ubd · το b και το d γίνονται ο κρίκος</h1><p class="sub">Τα γράμματα είναι τα πραγματικά της Syne. Οι κοιλιές του b και του d πλέκονται όπως οι κρίκοι: πάνω περνάει το b, κάτω το d. Στο εικονίδιο μένει μόνο το «bd».</p>
<div class="grid">${V.map(card).join('')}</div></body></html>`;
fs.writeFileSync(new URL('./logo-bd.html', import.meta.url), html);
