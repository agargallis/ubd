// Sheet: refined «ubd» (version 4) — smooth vector weave of b and d.
import fs from 'fs';
import { ubd } from './bdvec.mjs';
const INK = '#0c1b2b', DARK = '#07111f', CYG = ['#3fd0ea', '#0088a3'];
const L = { cu: INK, cb: INK, cd: CYG }, D = { cu: '#fff', cb: '#fff', cd: CYG };
const V = [
  { name: 'Καθαρό', note: 'Λείες καμπύλες, καθαρό κενό εκεί που περνάει ο ένας κρίκος μέσα από τον άλλο.', o: {} },
  { name: 'Με βάθος', note: 'Απαλή σκιά στο σημείο που ο ένας κρίκος περνάει κάτω από τον άλλο, για αληθινή αίσθηση.', o: { depth: 0.35 } },
];
const card = (v, i) => `<div class="v">
  <div class="head"><b>${i + 1}</b><span>${v.name}</span></div>
  <div class="big light">${ubd({ ...L, ...v.o, height: 250 })}</div>
  <div class="foot"><div class="small dark">${ubd({ ...D, ...v.o, depth: v.o.depth ? 0.55 : 0, height: 120 })}</div>
  <div class="app">${ubd({ ...D, ...v.o, depth: v.o.depth ? 0.55 : 0, noU: true, height: 74 })}</div></div>
  <div class="zoom light">${ubd({ ...L, ...v.o, noU: true, height: 420 })}</div>
  <p>${v.note}</p></div>`;
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:2400px;background:#eef3f7;font-family:'Inter Display',sans-serif;color:${INK};padding:70px 80px 60px}
h1{font-size:60px;font-weight:900;letter-spacing:-.03em}.sub{margin:10px 0 44px;font-size:24px;color:#5b6b7c}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:44px}.v{display:flex;flex-direction:column;gap:16px}
.head{display:flex;align-items:center;gap:14px;font-size:26px;font-weight:700}
.head b{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:${INK};color:#fff;font-size:20px}
.big{display:flex;align-items:center;justify-content:center;height:400px;border-radius:30px}
.zoom{display:flex;align-items:center;justify-content:center;height:560px;border-radius:30px}
.light{background:#fff;box-shadow:0 20px 50px -30px rgba(12,27,43,.35)}
.foot{display:grid;grid-template-columns:1fr 220px;gap:16px}
.small{display:flex;align-items:center;justify-content:center;height:220px;border-radius:26px}
.dark{background:radial-gradient(120% 140% at 30% 0%,#0f2440 0%,${DARK} 60%)}
.app{display:flex;align-items:center;justify-content:center;width:220px;height:220px;border-radius:50px;background:radial-gradient(120% 120% at 30% 0%,#11294a,${DARK} 65%)}
p{font-size:19px;line-height:1.45;color:#4a5a6b}
</style></head><body>
<h1>ubd · το 4, πιο smooth</h1><p class="sub">Ξαναφτιαγμένο ως καθαρό σχέδιο: τα κενά ακολουθούν την καμπύλη του γράμματος που περνάει από πάνω, χωρίς ίσια κοψίματα. Κάτω, η ένωση σε μεγέθυνση.</p>
<div class="grid">${V.map(card).join('')}</div></body></html>`;
fs.writeFileSync(new URL('./logo-bd2.html', import.meta.url), html);
