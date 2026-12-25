// Prüft die Tastenbelegung: Lernen, Konflikte, Speichern, Wirkung im Spiel
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 760 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '../dist/test.html')); await p.waitForTimeout(400);
  const ok = (n, c) => console.log((c ? 'OK   ' : 'FEHL ') + n);
  await p.evaluate(() => { helpScreen(); });
  const btns = async () => p.$$('#keys-panel .kb');
  let bs = await btns(); ok('22 Tastenfelder', bs.length === 22);
  // Hoch (Feld 0) -> J
  await bs[0].click(); await p.keyboard.press('j'); await p.waitForTimeout(50);
  ok('Hoch = J', await p.evaluate(() => keyTokens('up')[0] === 'j'));
  // Konflikt: Sonderkarte 1 (Feld 10) bekommt 'e' -> wird bei Heldenkraft entfernt
  bs = await btns(); await bs[10].click(); await p.keyboard.press('e'); await p.waitForTimeout(50);
  ok('Konflikt verschoben', await p.evaluate(() => keyTokens('sp0')[0] === 'e' && keyTokens('sp1')[0] === '' && keyTokens('sp1')[1] === '2'));
  // letzte Taste einer Aktion lässt sich nicht nehmen: Heldenkraft hat nur noch '2' -> 'e' zurück auf Sonderkarte 2 ist ok, aber '2' auf Sonderkarte 1 darf nicht
  bs = await btns(); await bs[10].click(); await p.keyboard.press('2'); await p.waitForTimeout(50);
  ok('letzte Taste geschützt', await p.evaluate(() => keyTokens('sp1')[1] === '2' && keyTokens('sp0')[0] === 'e'));
  // Esc bricht ab
  bs = await btns(); await bs[4].click(); await p.keyboard.press('Escape'); await p.waitForTimeout(50);
  ok('Esc bricht ab', await p.evaluate(() => !KEYCAP && keyTokens('roll')[0] === ' '));
  // gespeichert
  ok('gespeichert', await p.evaluate(() => JSON.parse(localStorage.getItem('sv_settings')).keys.up[0] === 'j'));
  // Wirkung im Spiel
  await p.evaluate(() => { resetInput(); show('none'); startRun('Varo', 0, 5); for (let i = 0; i < 60; i++) step(1 / 60); G.modal && closeModal(); });
  await p.evaluate(() => { for (let i = 0; i < 400; i++) { if (G.modal) { if (G.modal.kind === 'special') specialPick(0); else if (G.modal.kind === 'cards') cardPick(0); else closeModal(); } step(1 / 60); } });
  const y0 = await p.evaluate(() => G.P.y); await p.keyboard.down('j'); await p.waitForTimeout(500); await p.keyboard.up('j'); const y1 = await p.evaluate(() => G.P.y);
  ok('J läuft hoch (' + Math.round(y0) + ' -> ' + Math.round(y1) + ')', y1 < y0 - 20);
  await p.waitForTimeout(600); const y2 = await p.evaluate(() => G.P.y); await p.keyboard.down('w'); await p.waitForTimeout(400); await p.keyboard.up('w'); const y3 = await p.evaluate(() => G.P.y);
  ok('W tut nichts mehr', Math.abs(y3 - y2) < 3);
  await p.keyboard.press('x'); ok('Tab pausiert', await (async () => { await p.keyboard.press('Tab'); await p.waitForTimeout(80); return p.evaluate(() => !!G.paused || (G.modal && G.modal.kind === 'pause')); })());
  await p.evaluate(() => { resumeGame && resumeGame(); });
  // Standard zurück
  await p.evaluate(() => { show('none'); helpScreen(); }); await p.click('#keys-panel >> text=Auf Standard zurücksetzen');
  ok('Standard', await p.evaluate(() => keyTokens('up')[0] === 'w' && !G.settings.keys));
  console.log('Fehler:', errs); await b.close();
})();
