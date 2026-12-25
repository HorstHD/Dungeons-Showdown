'use strict';
// Erzeugt GRAFIK_BRIEF.md aus den Spieldaten (data.js + art.js), damit Liste und Spiel immer zusammenpassen.
const fs = require('fs'), path = require('path'), vm = require('vm');
const d = path.join(__dirname, '..');
const code = ['data.js', 'art.js'].map(f => fs.readFileSync(path.join(d, 'src', f), 'utf8').replace(/^'use strict';\n/, '')).join('\n');
const ctx = vm.createContext({ console });
const out = vm.runInContext(code + '\n;({ brief: artBrief(), n: artList().length })', ctx);
module.exports = out;
if (require.main === module) { fs.writeFileSync(path.join(d, 'dist', 'GRAFIK_BRIEF.md'), out.brief); console.log('Brief:', out.n, 'Bildplätze,', out.brief.length, 'Zeichen'); }
