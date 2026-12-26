// Animated Instagram story (1080×1920): old vs new logo. window.setT(t) draws frame at t seconds.
import fs from 'fs';
import { chain } from './genF.mjs';
const CY = '#0097b2', INK = '#0c1b2b';
const html = `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><style>
@font-face{font-family:'Syne';src:url('../assets/fonts/syne.woff2') format('woff2');font-weight:400 800}
@font-face{font-family:'WB';src:url('../../public/fonts/whiz-bang/whiz_bang.woff2') format('woff2')}
@font-face{font-family:'Comm';src:url('../assets/fonts/commissioner-greek.woff2') format('woff2');font-weight:300 800;unicode-range:U+0370-03FF}
@font-face{font-family:'Comm';src:url('../assets/fonts/commissioner-latin.woff2') format('woff2');font-weight:300 800;unicode-range:U+0000-00FF,U+2000-206F,U+2191,U+2193}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:'WB',sans-serif;color:#fff;background:#050b15;position:relative}
.bg{position:absolute;inset:-200px;background:radial-gradient(40% 28% at 80% 20%,rgba(0,151,178,.5),transparent 70%),radial-gradient(38% 26% at 10% 60%,rgba(52,198,224,.24),transparent 70%),radial-gradient(40% 25% at 90% 92%,rgba(231,182,90,.18),transparent 70%),linear-gradient(170deg,#0d2240 0%,#07111f 60%,#050b15 100%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:60px 60px;-webkit-mask-image:linear-gradient(#000,transparent 75%)}
.top{position:absolute;top:300px;left:0;right:0;text-align:center}
h1{font-family:'WB';font-weight:400;font-size:122px;line-height:1.02;letter-spacing:.01em}
h1 span{display:inline-block;margin:0 .12em}
h1 em{font-style:normal;color:#34c6e0;display:inline-block;margin:0 .12em}
.sub{margin-top:30px;font-size:44px;letter-spacing:.02em;color:#cfdbe6}
.sub b{font-weight:400;color:#34c6e0}
.card{position:absolute;left:80px;right:80px;height:300px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 40px 80px -40px rgba(0,0,0,.7)}
.c1{top:660px}.c2{top:996px;background:linear-gradient(135deg,#ffffff,#eef8fc)}
.ring{position:absolute;inset:0;border-radius:44px;border:4px solid #34c6e0}
.halo{position:absolute;inset:-14px;border-radius:56px;border:10px solid rgba(52,198,224,.2);filter:blur(1px)}
.lbl{position:absolute;top:-24px;left:40px;padding:10px 26px;border-radius:99px;font-size:28px;letter-spacing:.14em;background:#1c2f47;color:#fff}
.c2 .lbl{background:linear-gradient(90deg,#34c6e0,#0097b2)}
.old{height:200px}
.w{display:inline-flex;align-items:baseline;font-family:'Syne';font-weight:800;letter-spacing:-.05em;line-height:1;font-size:150px;color:${INK};transform:translate(-6px,14px)}
.w>span{display:inline-block}
.lk{display:inline-block;margin-left:.05em;transform:translateY(-.5em)}.ch{display:block;width:.62em;height:.3em;overflow:visible}
.shine{position:absolute;inset:0;border-radius:44px;overflow:hidden;pointer-events:none}
.shine i{position:absolute;top:-20%;bottom:-20%;width:180px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);transform:skewX(-20deg)}
.vs{position:absolute;left:540px;top:978px;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:#07111f;border:3px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font-family:'WB';font-size:36px;z-index:3}
.hint{position:absolute;top:1385px;left:0;right:0;text-align:center;font-size:38px;letter-spacing:.06em;color:#9fb3c6}
.hint i{display:inline-block;font-style:normal;margin-left:16px}
.foot{position:absolute;bottom:150px;left:0;right:0;text-align:center;font-family:'WB';font-size:34px;letter-spacing:.14em;color:#6f8aa3}
</style></head><body><div class="bg" id="bg"></div><div class="grid" id="grid"></div>
<div class="top"><h1><span id="w1">Παλιό</span><span id="w2">ή</span><em id="w3">νέο</em><span id="w4">logo;</span></h1>
<p class="sub" id="sub">Η <b>UBD</b> αναβαθμίζεται. Εσύ τι λες;</p></div>
<div class="card c1" id="c1"><span class="lbl" id="l1">ΠΑΛΙΟ</span><img class="old" id="old" src="old-logo-color.png"></div>
<div class="card c2" id="c2"><div class="halo" id="halo"></div><div class="ring"></div><span class="lbl" id="l2">ΝΕΟ</span>
 <span class="w"><span id="nu" style="color:${CY}">u</span><span id="nb">b</span><span id="nd">d</span><span class="lk" id="nk">${chain({ bg: '#f8fcfe' })}</span></span>
 <div class="shine"><i id="sh"></i></div></div>
<div class="vs" id="vs">VS</div>
<p class="hint" id="hint">ψήφισε εδώ<i id="ar"><svg width="30" height="38" viewBox="0 0 30 38" style="vertical-align:-8px"><path d="M15 3v28M4 21l11 12 11-12" fill="none" stroke="#34c6e0" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></i></p>
<div class="foot" id="foot">www.ubd.gr</div>
<script>
const $=id=>document.getElementById(id);
const cl=(x)=>Math.max(0,Math.min(1,x));
const p=(t,a,d)=>cl((t-a)/d);
const out=(x)=>1-Math.pow(1-x,3);
const back=(x)=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const S=(id,o,tr,f)=>{const e=$(id);e.style.opacity=o;e.style.transform=tr;if(f!==undefined)e.style.filter=f};
window.setT=(t)=>{
  $('bg').style.transform='translate('+Math.sin(t*.5)*40+'px,'+Math.cos(t*.4)*30+'px)';
  $('grid').style.opacity=out(p(t,0,.8));
  ['w1','w2','w3','w4'].forEach((id,i)=>{const k=out(p(t,.15+i*.14,.55));S(id,k,'translateY('+(1-k)*70+'px)','blur('+(1-k)*14+'px)')});
  const n=p(t,.85,.5);$('w3').style.transform+=' scale('+(1+.18*Math.sin(Math.PI*n))+')';
  const s=out(p(t,1.0,.6));S('sub',s,'translateY('+(1-s)*30+'px)');
  const a=back(p(t,1.4,.6));S('c1',cl(p(t,1.4,.3)),'translateX('+(1-a)*-900+'px) rotate('+(1-a)*-4+'deg)');
  const ol=out(p(t,1.75,.4));S('old',ol,'scale('+(.85+.15*ol)+')');
  const lb1=back(p(t,1.85,.4));S('l1',cl(lb1),'scale('+lb1+')');
  const b=back(p(t,1.9,.6));S('c2',cl(p(t,1.9,.3)),'translateX('+(1-b)*900+'px) rotate('+(1-b)*4+'deg)');
  const u=back(p(t,2.3,.45));S('nu',cl(u),'translateY('+(1-u)*80+'px)');
  const bb=back(p(t,2.4,.45));S('nb',cl(bb),'translateY('+(1-bb)*80+'px)');
  const dd=back(p(t,2.5,.45));S('nd',cl(dd),'translateY('+(1-dd)*80+'px)');
  const k=back(p(t,2.75,.55));S('nk',cl(p(t,2.75,.2)),'translateY(-.5em) translate('+(1-k)*-60+'px,'+(1-k)*60+'px) rotate('+(1-k)*-50+'deg) scale('+(.3+.7*k)+')');
  const lb2=back(p(t,2.6,.4));S('l2',cl(lb2),'scale('+lb2+')');
  const v=back(p(t,2.45,.5));S('vs',cl(v),'scale('+v+') rotate('+(1-v)*-180+'deg)');
  const sh=p(t,3.3,.9);$('sh').style.left=(-300+sh*1300)+'px';
  const sh2=p(t,6.3,.9);if(t>6.3)$('sh').style.left=(-300+sh2*1300)+'px';
  const g=t>3.3?(.55+.45*Math.sin((t-3.3)*2.6)):0;S('halo',g*cl(p(t,3.3,.4)),'scale('+(1+.012*g)+')');
  const h=out(p(t,3.6,.6));S('hint',h,'translateY('+(1-h)*30+'px)');
  $('ar').style.transform='translateY('+(t>3.6?Math.abs(Math.sin((t-3.6)*3.2))*14:0)+'px)';
  const f=out(p(t,3.9,.6));S('foot',f,'translateY('+(1-f)*20+'px)');
};
window.setT(0);
</script></body></html>`;
fs.writeFileSync(new URL('./story-anim.html', import.meta.url), html);
