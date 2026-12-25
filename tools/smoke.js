// Rauchtest: Seite laden, Fehler sammeln, einen Bot-Run spielen
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'))); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../dist/test.html')); await p.waitForTimeout(500);
  await p.screenshot({ path: process.argv[2] || '/tmp/hub.png' });
  await p.addScriptTag({ content: fs.readFileSync(path.resolve(__dirname, 'bot.js'), 'utf8') });
  const hero = process.argv[3] || 'Varo', sd = +(process.argv[4] || 1);
  const r = await p.evaluate(([h, s]) => simRun(h, 0, s, 60 * 60 * 30, 0.9), [hero, sd]);
  console.log(JSON.stringify(r, null, 1).slice(0, 6000)); console.log('ERRS', errs.slice(0, 8)); await b.close();
})();
