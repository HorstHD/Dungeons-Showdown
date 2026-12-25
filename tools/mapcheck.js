// Prüft Etagen-Generator und Raum-Layouts über viele Seeds
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/test.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const out = { floors: 0, bad: [], types: {}, sizes: {}, open: 0, layouts: 0, notGood: 0, deadEnds: [], depthBoss: [], loops: 0, ms: 0 };
    const t0 = performance.now();
    for (let sd = 1; sd <= 200; sd++) for (let bi = 0; bi < 4; bi++) {
      seed(sd * 31 + bi); const F = genFloor(bi); out.floors++;
      if (F.rooms.length !== FLOOR_ROOMS[bi]) out.bad.push('count ' + sd + ':' + bi + ' ' + F.rooms.length);
      const boss = F.rooms[F.boss], st = F.rooms[F.start]; if (boss.links.filter(x => x >= 0).length !== 1) out.bad.push('boss deg ' + sd);
      const seen = new Set([F.start]), q = [F.start]; while (q.length) { const r = F.rooms[q.pop()]; for (const l of r.links) if (l >= 0 && !seen.has(l)) { seen.add(l); q.push(l); } }
      if (seen.size !== F.rooms.length) out.bad.push('unconnected ' + sd + ':' + bi);
      for (const r of F.rooms) for (let d = 0; d < 4; d++) if (r.links[d] >= 0 && F.rooms[r.links[d]].links[OPP[d]] !== r.id) out.bad.push('asym ' + sd);
      out.depthBoss.push(boss.depth);
      let links = 0; for (const r of F.rooms) links += r.links.filter(x => x >= 0).length; if (links / 2 > F.rooms.length - 1) out.loops++;
      for (const r of F.rooms) { out.types[r.type] = (out.types[r.type] || 0) + 1; out.sizes[r.size] = (out.sizes[r.size] || 0) + 1; setArena(r.aw, r.ah); genLayout(r); out.layouts++; if (!r.reach.good) out.notGood++; if (!r.layout.rects.length && (r.type === 'combat' || r.type === 'elite')) out.open++; }
    }
    out.ms = Math.round(performance.now() - t0); out.avgBossDepth = out.depthBoss.reduce((a, c) => a + c, 0) / out.depthBoss.length; delete out.depthBoss; return out;
  });
  console.log(JSON.stringify(r, null, 1)); console.log('ERRS', errs.slice(0, 5)); await b.close();
})();
