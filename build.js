'use strict';
// Baut dist/game.html (Artifact-Fragment) und dist/test.html (vollständige Seite für lokale Tests)
const fs = require('fs'), path = require('path');
const dir = __dirname, src = f => fs.readFileSync(path.join(dir, 'src', f), 'utf8');
const files = ['data.js', 'art.js', 'core.js', 'combat.js', 'specials.js', 'world.js', 'dungeon.js', 'run.js', 'render.js', 'mapview.js', 'ui.js'];
let js = files.map(f => '/* ---- ' + f + ' ---- */\n' + src(f).replace(/^'use strict';\n/, '')).join('\n');
js = "'use strict';\n" + js;
const tpl = fs.readFileSync(path.join(dir, 'template.html'), 'utf8');
// Eingebettete Bilder (Kacheln, Deko) nur für Artifact und lokalen Test; das Repo-Paket lädt sie aus assets/
const emb = path.join(dir, 'dist', 'embed.json'); fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
let jsE = js; try { require('child_process').execFileSync('python3', [path.join(dir, 'tools', 'embed.py'), emb], { stdio: 'inherit' }); jsE = "'use strict';\nconst ART_EMBED = " + fs.readFileSync(emb, 'utf8') + ';\n' + js.replace(/^'use strict';\n/, ''); } catch (e) { console.log('Bilder nicht eingebettet:', e.message); }
const outE = tpl.replace('/*__SCRIPTS__*/', () => jsE), out = tpl.replace('/*__SCRIPTS__*/', () => js);
fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
fs.writeFileSync(path.join(dir, 'dist', 'game.html'), outE);
const cutOf = o => o.indexOf('<div id="app">');
const headPart = out.slice(0, cutOf(out)), bodyPart = out.slice(cutOf(out)), headE = outE.slice(0, cutOf(outE)), bodyE = outE.slice(cutOf(outE));
const brief = require('./tools/makebrief.js').brief;
const mkPage = (extra, emb2) => '<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' + (emb2 ? headE : headPart) + '</head><body>' + (emb2 ? bodyE : bodyPart) + (extra || '') + '</body></html>';
fs.writeFileSync(path.join(dir, 'dist', 'test.html'), mkPage('', true));
// Eigenständige Seite: enthält den Grafik-Brief als Text, damit die Datei allein genügt
fs.writeFileSync(path.join(dir, 'dist', 'index.html'), mkPage('\n<script type="text/plain" id="grafik-brief">\n' + brief.replace(/<\/script/gi, '<\\/script') + '\n</script>'));
fs.writeFileSync(path.join(dir, 'dist', 'GRAFIK_BRIEF.md'), brief);
fs.writeFileSync(path.join(dir, 'dist', 'bundle.js'), js);
console.log('gebaut:', (outE.length / 1024).toFixed(0) + ' KB', 'JS', (js.length / 1024).toFixed(0) + ' KB');
