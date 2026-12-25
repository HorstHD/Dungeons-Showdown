'use strict';
// Gibt alle Bildplätze als JSON aus: { ordner: [dateiname, ...] } (für die LIESMICH-Dateien im Paket)
const fs = require('fs'), path = require('path'), vm = require('vm');
const d = path.join(__dirname, '..');
const code = ['data.js', 'art.js'].map(f => fs.readFileSync(path.join(d, 'src', f), 'utf8').replace(/^'use strict';\n/, '')).join('\n');
const ctx = vm.createContext({ console });
const list = vm.runInContext(code + '\n;artList().map(x => [x.key, x.exts[0], x.label, !!x.opt])', ctx), out = {};
for (const [key, ext, label, opt] of list) { const i = key.indexOf('/'), dir = key.slice(0, i); (out[dir] = out[dir] || []).push([key.slice(i + 1) + '.' + (ext === 'jpg' ? 'webp' : ext), label, opt]); }
process.stdout.write(JSON.stringify(out));
