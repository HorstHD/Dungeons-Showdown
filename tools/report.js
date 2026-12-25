const fs=require('fs'); const all=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/sim.json')); const res=all.filter(r=>!r.error); const bad=all.filter(r=>r.error);
const by={}; for(const r of res){ (by[r.hero]=by[r.hero]||[]).push(r); }
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
console.log('Held     Siege  Räume  Zeit  DPS(Kampf) Schaden/min  Tod-Orte');
for(const h in by){ const a=by[h]; const w=a.filter(r=>r.win).length; const deaths=a.filter(r=>!r.win).map(r=>r.last); const logs=a.flatMap(r=>r.log).filter(l=>l.type==='combat'||l.type==='elite'); const dps=logs.reduce((x,l)=>x+l.dmg,0)/Math.max(1,logs.reduce((x,l)=>x+l.t,0)); const tk=logs.reduce((x,l)=>x+l.taken,0)/Math.max(1,logs.reduce((x,l)=>x+l.t,0))*60;
 console.log(h.padEnd(8), (w+'/'+a.length).padEnd(6), avg(a.map(r=>r.rooms)).toFixed(1).padStart(5), avg(a.map(r=>r.stats.time)).toFixed(0).padStart(5), dps.toFixed(0).padStart(8), tk.toFixed(0).padStart(11), '  ', deaths.join(' ')); }
const rooms={}; for(const r of res) for(const l of r.log||[]){ const k=l.biome+':'+(l.type==='combat'?'c'+l.step:l.type); (rooms[k]=rooms[k]||[]).push(l); }
console.log('\nBiom:Raum    N  Ø Zeit  Ø Schaden%MaxHP  Ø Boss-Zeit');
for(const k of Object.keys(rooms).sort()){ const a=rooms[k]; console.log(k.padEnd(10), String(a.length).padStart(3), avg(a.map(l=>l.t)).toFixed(1).padStart(7), (avg(a.map(l=>l.taken/l.maxHp))*100).toFixed(0).padStart(9)+'%', a.some(l=>l.bossT)?avg(a.filter(l=>l.bossT).map(l=>l.bossT)).toFixed(1).padStart(11):''); }
const tot=res.length, wins=res.filter(r=>r.win).length; console.log('\nGesamt Siege', wins+'/'+tot, 'Ø Räume', avg(res.map(r=>r.rooms)).toFixed(1), 'Ø Zeit', avg(res.map(r=>r.stats.time)).toFixed(0), 'Fehler/Hänger', bad.length);
for(const b of bad) console.log('HÄNGER', JSON.stringify(b).slice(0,300));
