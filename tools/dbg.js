const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:760}});
p.on('pageerror',e=>console.log('PAGEERR',e.message)); p.on('console',m=>{ if(m.type()==='error' && !/Failed to load|manifest|net::/.test(m.text())) console.log('CONSOLE',m.text().slice(0,300)); });
await p.goto('file://'+path.resolve(__dirname,'../dist/test.html')); await p.waitForTimeout(300);
await p.addScriptTag({content: fs.readFileSync(path.resolve(__dirname,'bot.js'),'utf8')});
const hero=process.argv[2]||'Varo', sd=+(process.argv[3]||1), every=+(process.argv[4]||1200), until=+(process.argv[5]||40000), skill=+(process.argv[6]||0.9), expl=+(process.argv[7]||0.8);
const r = await p.evaluate(([h,sd,every,until,skill,expl])=>{ const log=[]; BOT.skill=skill; BOT.explore=expl; G.manual=true; startRun(h,0,sd); let n=0;
  while(!G.over && n<until){ botStep(); step(1/60); n++; if(n%every===0) log.push([n, G.floorNo, G.room.id+':'+G.room.type+G.room.size, 'hp'+Math.round(G.P.hp), 'p'+Math.round(G.P.x)+','+Math.round(G.P.y), BOT.why, 'en'+G.enemies.filter(e=>!e.dead).length, 'rw'+G.rewards.length, G.modal?G.modal.kind:'', 'goal'+(BOT.goal&&BOT.goal.room?BOT.goal.room.id:'-'), 'lock'+isLocked(), 'doors'+G.doors.map(d=>d.side+'>'+d.to.id).join('/')].join(' ')); }
  return log; },[hero,sd,every,until,skill,expl]);
console.log(r.join('\n')); await b.close();})();
