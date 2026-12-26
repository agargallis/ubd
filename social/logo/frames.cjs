const {chromium}=require('playwright');(async()=>{
const [,, url, dir, fps, dur, stills] = process.argv;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
const ts = stills ? stills.split(',').map(Number) : Array.from({length:Math.round(fps*dur)},(_,i)=>i/fps);
for(let i=0;i<ts.length;i++){await p.evaluate(t=>window.setT(t),ts[i]);await p.screenshot({path:`${dir}/f${String(i).padStart(4,'0')}.png`});}
await b.close();})();
