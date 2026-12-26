// Instagram story 1080×1920: old vs new logo poll. Leave the lower band free for the poll sticker.
import fs from 'fs';
import { chain } from './genF.mjs';
const CY = '#0097b2', INK = '#0c1b2b';
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face{font-family:'Syne';src:url('../assets/fonts/syne.woff2') format('woff2');font-weight:400 800}
@font-face{font-family:'WB';src:url('../../public/fonts/whiz-bang/whiz_bang.woff2') format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:'Inter Display',sans-serif;color:#fff;
 background:radial-gradient(70% 45% at 85% 8%,rgba(0,151,178,.45),transparent 70%),radial-gradient(60% 40% at 0% 60%,rgba(52,198,224,.22),transparent 70%),radial-gradient(70% 40% at 100% 100%,rgba(231,182,90,.16),transparent 70%),linear-gradient(170deg,#0d2240 0%,#07111f 60%,#050b15 100%);position:relative}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:60px 60px;mask-image:linear-gradient(#000,transparent 75%)}
.top{position:absolute;top:250px;left:0;right:0;text-align:center}
.tag{display:inline-block;padding:14px 30px;border:2px solid rgba(255,255,255,.22);border-radius:99px;font-size:28px;font-weight:700;letter-spacing:.2em;color:#9fe3f0;background:rgba(255,255,255,.05)}
h1{margin-top:34px;font-family:'WB';font-weight:400;font-size:118px;line-height:1.02;letter-spacing:.01em}
h1 em{font-style:normal;color:#34c6e0}
.sub{margin-top:22px;font-size:38px;font-weight:500;color:#c5d3e0}
.cards{position:absolute;top:680px;left:80px;right:80px;display:flex;flex-direction:column;gap:36px}
.card{position:relative;height:300px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 40px 80px -40px rgba(0,0,0,.7)}
.card.new{background:linear-gradient(135deg,#ffffff,#eef8fc);outline:4px solid #34c6e0;outline-offset:-4px;box-shadow:0 0 0 10px rgba(52,198,224,.18),0 40px 90px -40px rgba(0,151,178,.8)}
.lbl{position:absolute;top:-22px;left:40px;padding:10px 24px;border-radius:99px;font-size:26px;font-weight:800;letter-spacing:.14em;background:#1c2f47;color:#fff}
.new .lbl{background:linear-gradient(90deg,#34c6e0,#0097b2)}
.old img{height:200px}
.w{display:inline-flex;align-items:baseline;font-family:'Syne';font-weight:800;letter-spacing:-.05em;line-height:1;font-size:150px;color:${INK};transform:translate(-6px,14px)}
.lk{display:inline-block;margin-left:.05em;transform:translateY(-.5em)}.ch{display:block;width:.62em;height:.3em;overflow:visible}
.vs{position:absolute;left:50%;top:998px;transform:translate(-50%,-50%);width:92px;height:92px;border-radius:50%;background:#07111f;border:3px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-family:'Syne';font-weight:800;font-size:32px;z-index:2}
.hint{position:absolute;top:1385px;left:0;right:0;text-align:center;font-size:30px;font-weight:600;letter-spacing:.06em;color:#7f93a8}
.foot{position:absolute;bottom:150px;left:0;right:0;text-align:center;font-family:'WB';font-size:34px;letter-spacing:.14em;color:#6f8aa3}
</style></head><body><div class="grid"></div>
<div class="top"><span class="tag">ΔΗΜΟΣΚΟΠΗΣΗ</span><h1>Παλιό ή <em>νέο</em> logo;</h1><p class="sub">Η UBD αναβαθμίζεται. Εσύ τι λες;</p></div>
<div class="cards">
 <div class="card old"><span class="lbl">ΠΑΛΙΟ</span><img src="old-logo-color.png"></div>
 <div class="card new"><span class="lbl">ΝΕΟ</span><span class="w"><span style="color:${CY}">u</span>bd<span class="lk">${chain({ bg: '#f8fcfe' })}</span></span></div>
</div><div class="vs">VS</div>
<p class="hint">ψήφισε εδώ ↓</p>
<div class="foot">www.ubd.gr</div>
</body></html>`;
fs.writeFileSync(new URL('./story-poll.html', import.meta.url), html);
