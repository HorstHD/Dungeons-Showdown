// Balance-Simulation: alle Helden x Seeds, parallel in mehreren Seiten
const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
const args = Object.fromEntries(process.argv.slice(2).map(a=>a.split('=')));
const seeds = +(args.seeds||4), skill = +(args.skill||0.9), explore = +(args.explore||0.8), heat = +(args.heat||0), par = +(args.par||4), heroes = (args.heroes||'Varo,Merana,Kael,Brom,Nyx,Nova,Sylra,Dealer,Kenta,Koro').split(','), out = args.out || '/tmp/sim.json';
(async()=>{
  const b = await chromium.launch(); const jobs=[]; for (const h of heroes) for (let s=1;s<=seeds;s++) jobs.push([h,s]); const res=[]; const botSrc=fs.readFileSync(path.resolve(__dirname,'bot.js'),'utf8'); const errs=new Set();
  async function worker(){ const ctx=await b.newContext({viewport:{width:1280,height:760}}); const p=await ctx.newPage(); p.on('pageerror',e=>errs.add(e.message)); await p.goto('file://'+path.resolve(__dirname,'../dist/test.html')); await p.waitForTimeout(200); await p.addScriptTag({content:botSrc});
    while(jobs.length){ const [h,s]=jobs.shift(); const r=await p.evaluate(([h,s,heat,skill,ex])=>simRun(h,heat,s*7919+13,60*60*45,skill,ex),[h,s,heat,skill,explore]); res.push(r); process.stderr.write(h+(r.win?'+':'-')+r.rooms+' '); } await ctx.close(); }
  await Promise.all(Array.from({length:par},worker)); await b.close(); fs.writeFileSync(out, JSON.stringify(res)); console.error('\nerrs', [...errs].slice(0,5));
})();
