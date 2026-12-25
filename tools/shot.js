// Screenshots der Etagenkarte (Start, Kampfraum, großer Raum, Boss, Karte)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || '/tmp/shots'; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('C ' + m.text().slice(0, 200)); });
  await p.goto('file://' + path.resolve(__dirname, '../dist/test.html')); await p.waitForTimeout(400);
  const adv = async (n, fn) => p.evaluate(([n, fn]) => { for (let i = 0; i < n; i++) { if (G.modal) { if (G.modal.kind === 'special') specialPick(0); else if (G.modal.kind === 'cards') cardPick(0); else closeModal(); } step(1 / 60); } render(); }, [n, fn]);
  await p.evaluate(() => { G.manual = true; resetInput(); show('none'); startRun('Varo', 0, 11); }); await adv(60);
  const BIO = +(process.argv[3] || 0); if (BIO) { await p.evaluate(b => { startFloor(b, false); }, BIO); await adv(60); }
  await p.evaluate(() => { const o = G.input; o.tx = G.P.x + 200; o.ty = G.P.y; }); await adv(120);
  await p.screenshot({ path: out + '/1_start.png' });
  const info = await p.evaluate(() => { const F = G.floor; return F.rooms.map(r => r.id + ':' + r.type + r.size + '@' + r.gx + ',' + r.gy + ' d' + r.depth + ' L' + r.links.join('/')).join('\n'); }); console.log(info);
  // Kampfraum M/L betreten
  for (const [i, want] of [['2_combat', 'combat'], ['3_big', 'L'], ['4_elite', 'elite'], ['5_shop', 'shop'], ['6_boss', 'boss']]) {
    await p.evaluate(([want]) => { const F = G.floor; const r = F.rooms.find(r => want === 'L' ? (r.size === 'L' && r.type === 'combat') : r.type === want) || (want === 'L' ? F.rooms.find(r => r.size === 'M' && r.type === 'combat') : null) || F.rooms.find(r => r.type === 'combat'); const s = r.links.findIndex(l => l >= 0); r.visited = false; enterRoom(r, s); G.input.tx = G.P.x; G.input.ty = G.P.y - 100; }, [want]);
    await adv(150); await p.screenshot({ path: out + '/' + i + '.png' });
  }
  await p.evaluate(() => { G.mapOpen = true; render(); }); await p.screenshot({ path: out + '/7_map.png' });
  console.log('ERRS', errs.slice(0, 6)); await b.close();
})();
