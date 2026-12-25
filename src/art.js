'use strict';
/* ============================================================
   Grafik-Schnittstelle
   Das Spiel zeichnet alles selbst (prozedural). Liegt im Ordner assets/ ein Bild mit dem
   passenden Namen, wird es stattdessen benutzt. Fehlende Bilder sind kein Problem.
   Pinker Hintergrund (#FF00FF) wird beim Laden automatisch freigestellt.
   ============================================================ */
const ART = { base: 'assets/', img: {}, url: {}, ver: 0, n: 0, started: false, done: false, pack: false, tainted: false, keyed: 0, list: null, listeners: [], tm: 0 };
const ART_HAT = { wings: 'Stirnreif mit zwei kleinen Flügeln an den Seiten', hood: 'Kapuze', wizard: 'spitzer Zaubererhut mit breiter Krempe', horns: 'zwei helle Hörner am Kopf', spiky: 'wilde Stachelfrisur', spiky2: 'wilde Stachelfrisur', long: 'sehr lange glatte Haare bis zur Hüfte', top: 'hoher Zylinder mit Band', cap: 'weiße Kapitänsmütze', none: 'kurze Haare' };
const ART_WPN = {
  sword: ['Schwert', 'gerades Langschwert, silberne Klinge mit leuchtender Mittelrille, goldene Parierstange, braunes Heft'],
  bow: ['Bogen', 'geschwungener Holzbogen mit heller Sehne'],
  staff: ['Stab', 'Holzstab mit leuchtender Kugel an der Spitze (Feuer)'],
  snow: ['Eisstab', 'Holzstab mit großem hellem Eiskristall an der Spitze'],
  hammer: ['Hammer', 'schwerer Schmiedehammer, Eisenkopf mit farbigem Band, Holzstiel'],
  dagger: ['Dolch', 'schmaler dunkler Dolch mit violettem Griffband'],
  orb: ['Blitzkugel', 'schwebende gelbe Energiekugel mit Blitzzeichen, ohne Griff'],
  cards: ['Karten', 'Fächer aus drei Spielkarten, Rückseite dunkelviolett mit goldenem Muster'],
  anchor: ['Anker', 'großer silberblauer Schiffsanker mit Kette am Ring']
};
const ART_SHAPE = { bug: 'käferartiges Krabbelwesen', golem: 'massiger Golem', archer: 'schlanker Schütze', bomb: 'laufende Bombe', mage: 'Magier mit Stab', blob: 'Schleimwesen', crab: 'Krabbe', jelly: 'Qualle', ghost: 'Geist', shell: 'Muschel', wolf: 'Wolf', imp: 'kleiner Teufel', crystal: 'schwebender Kristall' };
const ART_EN = {
  krabbler: 'käferartiges Wesen aus verholzten Wurzeln, sechs dünne Beine, zwei helle Augen',
  moos: 'klobiger Golem aus bemoosten Felsbrocken, kleine glühende Augen',
  dorn: 'schmaler Waldschütze mit Dornenbogen und Rankenumhang',
  spore: 'laufender Pilz mit prall gefülltem Sporenhut, wirkt wie eine wandelnde Bombe',
  ranke: 'Magierin aus Ranken und Blättern mit Stab, an dessen Spitze eine Blüte sitzt',
  tropf: 'blauer Wassertropfen-Schleim mit zwei großen Augen',
  tropfklein: 'winziger blauer Wassertropfen mit Augen (kleine Version des Tropflings)',
  krabbe: 'kräftige Krabbe mit zwei großen Scheren, blauer Panzer',
  qualle: 'schwebende Qualle mit leuchtenden Tentakeln',
  strudel: 'Geist aus wirbelndem Wasser mit hellem Gesicht',
  muschel: 'große Muschel mit Perle als Auge, steht fest am Boden',
  funken: 'gelber Käfer mit knisternden Blitzen auf dem Rücken',
  wolf: 'Eiswolf mit Raureif im Fell und blauen Augen, springt los',
  golem: 'massiver Golem aus Eisblöcken, breite Schultern, hellblaue Augen',
  hexe: 'Hexe im Frostumhang mit Eiskristall-Stab',
  eisschuetze: 'vermummter Schütze mit Eisbogen und Eispfeilen',
  wichtel: 'kleiner flinker Eiswichtel mit Zipfelmütze und spitzen Ohren',
  spiegel: 'schwebender Spiegelkristall in einem Rahmen aus Eis, beschwört Wichtel',
  windgeist: 'heller durchscheinender Luftgeist mit Wirbelschwanz',
  imp: 'kleiner roter Feuerteufel mit Hörnern und Flammenschwanz',
  lavabrocken: 'Golem aus erkalteter Lava mit glühenden orangen Rissen',
  aschemagier: 'Magier in verkohlter Robe, hält einen Feuerball in der Hand',
  schattenklinge: 'dunkler Geist mit zwei Klingenarmen und violetten Augen',
  verfallsschuetze: 'verfallener Schütze mit Bogen, violett-schwarzer Fluch umgibt ihn',
  nerosch: 'kleinerer dunkler Schatten, Diener des Schattenkönigs, violette Augen'
};
const ART_BOSS = {
  urwurzel: ['Urwurzel, das Herz der Grotte', 'uralter wandelnder Baumstumpf-Riese mit dicken Wurzelarmen, Blätterkranz um die Schultern, glühende grüne Augen, Mund wie ein dunkler Spalt'],
  gallertkoenig: ['Der Gallertkönig', 'riesige blaue Gallertqualle mit goldener Krone, weiche Tentakel unten, zwei große dunkelblaue Augen'],
  boreas: ['Boreas, der Froststurm', 'schwebender Eiswirbel aus kreisenden Eisklingen um einen hellen Kern mit einem Auge'],
  umbra: ['Umbra, die Schattenkönigin', 'Schattenkönig in schwarzer zerfransender Robe, goldene Krone, violett leuchtende Augen, schwebende Schattenkugeln']
};
const ART_NPC = { shop: ['Händler', 'Händler mit Kapuzenmantel, schwerem Rucksack und Waren auf einem kleinen Tisch'], forge: ['Schmiede', 'Schmied mit Lederschürze an einem glühenden Amboss'], altar: ['Altar', 'steinerner Altar mit schwebenden violetten Runen (keine Person)'], event: ['Schrein', 'kleiner geheimnisvoller Schrein mit grünlichem Leuchten (keine Person)'], rest: ['Rastplatz', 'kleines Lagerfeuer mit Baumstamm und Schlafrolle (keine Person)'] };
const ART_TILES = [['wald', 'Wald', 'Moosiger Waldboden mit Gras und Erdflecken.'], ['schlamm', 'Schlamm', 'Nasser brauner Schlamm mit Pfützen.'], ['lava', 'Lava', 'Dunkle Basaltplatten mit glühenden Lavarissen.'], ['stein', 'Arena-Stein', 'Graue Steinplatten mit Moos in den Fugen.']];
const ART_DEKO = [['baum_gross', 'Großer Baum', 'Großer Laubbaum.'], ['baum_klein', 'Kleiner Baum', 'Kleiner Laubbaum.'], ['stumpf', 'Baumstumpf', 'Baumstumpf.'], ['farn', 'Farn', 'Farnbusch.'], ['vulkan', 'Vulkan', 'Kleiner Vulkan mit Rauch.'], ['lavafelsen', 'Lavafelsen', 'Basaltfelsen mit Lavarissen.'], ['kristall', 'Kristall', 'Dunkler Kristall.'], ['moosfelsen', 'Moosfelsen', 'Felsen mit Moos.'], ['schilf_a', 'Schilf A', 'Rohrkolben.'], ['schilf_b', 'Schilf B', 'Rohrkolben, größer.'], ['mauer_moos', 'Mauer mit Moos', 'Kurzes Mauerstück.'], ['mauer_ruine', 'Mauer-Ruine', 'Langes Mauerstück.'], ['mauer_niedrig', 'Niedrige Mauer', 'Niedriges Mauerstück.'], ['saeule_efeu_hoch', 'Efeu-Säule hoch', 'Hohe Säule mit Efeu.'], ['saeule_efeu', 'Efeu-Säule', 'Säule mit Efeu.'], ['saeule_rund', 'Runde Säule', 'Runde Säule.'], ['saeule_kaputt', 'Kaputte Säule', 'Gebrochene Säule.'], ['saeule_braun', 'Braune Säule', 'Säule aus braunem Stein.'], ['knochenhuegel', 'Knochenhügel', 'Hügel mit Rippenknochen.'], ['felsen_blau', 'Blauer Felsen', 'Blau-grüner Felsen.'], ['busch', 'Busch', 'Grüner Busch.']];
const ART_FLOOR = { grotte: ['dunkler Waldboden aus Erdplatten mit Moos und Wurzeln, grün-braun', 'dunkles Wurzelgeflecht und braune Holzbalken'], flut: ['nasse blaue Steinplatten mit dünnen Wasserfilmen', 'feuchtes blaues Mauerwerk mit Algen'], frost: ['hellblaue Eisplatten mit feinen Rissen und Raureif', 'blaue Eisquader mit Frost'], glut: ['schwarzer Basalt mit dünnen glühenden Lavarissen', 'dunkelrotes verkohltes Mauerwerk mit Glut'] };

/* ---------- Liste aller Bildplätze ---------- */
function artList() {
  if (ART.list) return ART.list;
  const L = [], add = (key, kind, w, h, label, desc, o) => L.push(Object.assign({ key, kind, w, h, label, desc, exts: ['webp', 'png'], pink: true }, o || {}));
  for (const x of HEROES) add('heroes/' + x.id, 'Helden', 512, 512, x.name, artHeroDesc(x));
  for (const id in EN) add('enemies/' + id, 'Gegner', 384, 384, EN[id].n + ' (' + EN[id].el + ')', (ART_EN[id] || ART_SHAPE[EN[id].shape] || 'Gegner') + '. Größe: ' + (EN[id].r <= 12 ? 'klein' : EN[id].r <= 17 ? 'mittel' : 'groß') + '. Element ' + EN[id].el + '.');
  for (const id in BOSSES) add('bosses/' + id, 'Bosse', 512, 512, ART_BOSS[id][0], ART_BOSS[id][1] + '. Element ' + BOSSES[id].el + '. Sehr groß, füllt das Bild fast ganz aus.');
  for (const id in BOSSES) add('bosses/' + id + '_2', 'Bosse', 512, 512, ART_BOSS[id][0] + ', Phase 2', 'Wie Phase 1, aber wütender: mehr Glühen, Risse oder Schäden, aggressiver Ausdruck.', { opt: true });
  add('bosses/umbra_3', 'Bosse', 512, 512, ART_BOSS.umbra[0] + ', Phase 3', 'Wie Phase 1, aber in letzter Raserei: Krone brennt violett, Robe zerfetzt, Augen gleißend.', { opt: true });
  for (const w in ART_WPN) add('weapons/' + w, 'Waffen', 512, 256, ART_WPN[w][0], ART_WPN[w][1] + '. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig.', {});
  for (const x of HEROES) add('sel/' + x.id, 'Portraits', 512, 512, x.name + ' Portrait', x.name + ': ' + artHeroDesc(x) + ' Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in ' + EL_COL[x.el] + ' hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „' + x.name.toUpperCase() + '“.', { exts: ['jpg', 'webp', 'png'], pink: false });
  for (const b of BIOMES) add('floor/' + b.id, 'Böden', 512, 512, b.n + ' Boden', ART_FLOOR[b.id][0] + '. Nahtlos kachelbar, Draufsicht, ohne Figuren, eher dunkel und ruhig.', { pink: false });
  for (const k of ART_TILES) add('tiles/' + k[0], 'Böden', 512, 512, 'Kachel ' + k[1], k[2] + ' Quadratisch, Draufsicht, nahtlos kachelbar (eine Kachel deckt in Spiel 256 Pixel Welt ab).', { pink: false, opt: true });
  for (const k of ART_DEKO) add('deko/' + k[0], 'Welt', 256, 256, k[1], k[2], { pink: true, opt: true });
  for (const b of BIOMES) add('wall/' + b.id, 'Böden', 512, 512, b.n + ' Wand', ART_FLOOR[b.id][1] + '. Nahtlos kachelbar, Draufsicht oder frontal, ohne Figuren, dunkler als der Boden.', { pink: false });
  for (const k in ART_NPC) add('npc/' + k, 'Welt', 512, 512, ART_NPC[k][0], ART_NPC[k][1] + '. Steht still, Blick nach vorn.');
  add('obj/gold', 'Welt', 128, 128, 'Goldmünze', 'Goldmünze mit Prägung, leicht schräg, kräftiger Glanz.');
  add('obj/heart', 'Welt', 128, 128, 'Herz', 'rotes Heilungs-Herz mit Glanzpunkt.');
  for (const id in SPECIALS) add('specials/' + id, 'Karten', 192, 192, 'Sonderkarte ' + SPECIALS[id].n + ' (' + SPECIALS[id].el + ')', 'Symbolbild für die Sonderkarte „' + SPECIALS[id].n + '“, Element ' + SPECIALS[id].el + ', ein großes kräftiges Symbol, gut erkennbar auch klein.', { opt: true });
  add('allies/qualle', 'Welt', 256, 256, 'Qualle (Verbündete)', 'schwebende freundliche Qualle in Merana-Blau, leuchtende Tentakel.', { opt: true });
  add('allies/muddy', 'Welt', 256, 256, 'Muddy (Schlamm-Golem)', 'kleiner stämmiger Schlamm-Golem mit freundlichen Augen, braun mit Wurzelhaaren.', { opt: true });
  for (const id in CARDS) add('cards/' + id, 'Karten', 256, 256, CARDS[id].n + ' (' + CARDS[id].el + ')', 'Symbolbild für die Karte „' + CARDS[id].n + '“, Element ' + CARDS[id].el + ', ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein.');
  ART.list = L; return L;
}
function skinName(hex) { const n = parseInt(hex.slice(1), 16), l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; return l > 0.84 ? 'Sehr helle Haut' : l > 0.74 ? 'Helle Haut' : l > 0.64 ? 'Warme mittlere Haut' : 'Braune Haut'; }
function artHeroDesc(x) {
  const L = x.look, bd = L.w > 1.05 ? 'kräftig und breit gebaut' : L.w < 0.95 ? 'schlank und wendig' : 'normale Chibi-Statur';
  return x.cls + ', Element ' + x.el + ', ' + bd + '. ' + skinName(L.skin) + ', Kleidung ' + colName(L.body) + ' (' + L.body + '), Akzente ' + colName(L.acc) + ' (' + L.acc + '), Haare ' + colName(L.hair) + ' (' + L.hair + '), Kopfpartie: ' + (ART_HAT[L.hat] || ART_HAT.none) + '. Persönlichkeit: ' + x.lore;
}
function colName(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let hh = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === r) hh = ((g - b) / d + 6) % 6; else if (mx === g) hh = (b - r) / d + 2; else hh = (r - g) / d + 4; hh *= 60; }
  if (l < 0.1) return 'schwarz'; if (l > 0.93) return 'weiß';
  if (s < 0.14) return l < 0.35 ? 'dunkelgrau' : l > 0.7 ? 'hellgrau' : 'grau';
  let nm = hh < 15 || hh >= 345 ? 'rot' : hh < 40 ? 'orange' : hh < 65 ? 'gelb' : hh < 95 ? 'gelbgrün' : hh < 160 ? 'grün' : hh < 195 ? 'türkis' : hh < 255 ? 'blau' : hh < 285 ? 'violett' : 'rosa';
  if ((nm === 'orange' || nm === 'rot') && l < 0.36) nm = hh < 15 || hh >= 345 ? 'dunkelrot' : 'braun';
  else if (l < 0.3) nm = 'dunkel' + nm; else if (l > 0.75) nm = 'hell' + nm;
  return nm;
}

/* ---------- Laden ---------- */
function art(key) { return ART.img[key] || null; }
function artDims(im) { return [im.naturalWidth || im.width, im.naturalHeight || im.height]; }
function artURL(key) { const im = ART.img[key]; if (!im) return null; if (!ART.url[key]) { try { ART.url[key] = im.toDataURL('image/png'); } catch (e) { return null; } } return ART.url[key]; }
function artNotify() { clearTimeout(ART.tm); ART.tm = setTimeout(() => { for (const f of ART.listeners) { try { f(); } catch (e) { } } }, 150); }
const ART_CAP = { Helden: 256, Gegner: 256, Bosse: 512, Waffen: 256, Portraits: 256, Böden: 512, Welt: 256, Karten: 192 };
function artShrink(im, cap) {
  const d = artDims(im), m = Math.max(d[0], d[1]); if (m <= cap) return im;
  const k = cap / m, tw = Math.round(d[0] * k), th = Math.round(d[1] * k); let cur = im, cw = d[0], ch = d[1];
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return [cv, x]; };
  while (cw > tw * 2) { const nw = Math.round(cw / 2), nh = Math.round(ch / 2), q = mk(nw, nh); q[1].drawImage(cur, 0, 0, nw, nh); cur = q[0]; cw = nw; ch = nh; }
  const q = mk(tw, th); q[1].drawImage(cur, 0, 0, tw, th); return q[0];
}
function artStore(it, im, url) {
  let src = artShrink(im, ART_CAP[it.kind] || 256), u = url, shrunk = src !== im;
  if (it.pink) { const k = artKey(src); if (k) { src = k; u = null; ART.keyed++; } else if (shrunk && !ART.tainted) u = null; }
  ART.img[it.key] = src; ART.url[it.key] = u; ART.ver++; ART.n++; artNotify();
}
function artLoadItem(it, file, cb) {
  const exts = file ? [file.split('.').pop()] : it.exts; let i = 0;
  const next = () => {
    if (i >= exts.length) return cb(false);
    const im = new Image(), u = ART.base + (file || it.key + '.' + exts[i++]);
    im.onload = () => { artStore(it, im, u); cb(true); }; im.onerror = next; im.src = u;
  };
  next();
}
// Sucht alle noch fehlenden Bilder erneut im Ordner assets/ (ohne Liste und ohne Stichprobe)
function artRescan() { ART.started = false; ART.done = false; ART.force = true; artInit(); }
function artInit() {
  if (ART.started || typeof Image === 'undefined') return; ART.started = true;
  const list = artList(), byKey = {}; for (const it of list) byKey[it.key] = it;
  if (typeof ART_EMBED !== 'undefined' && !ART.embedded) { ART.embedded = true; for (const k in ART_EMBED) { const it = byKey[k]; if (!it) continue; const im = new Image(); im.onload = () => artStore(it, im, null); im.src = ART_EMBED[k]; } }
  const run = (items, files) => { let n = items.length; if (!n) { ART.done = true; return; } for (const it of items) artLoadItem(it, files ? files[it.key] : null, () => { if (--n === 0) { ART.done = true; artNotify(); } }); };
  if (ART.force) { ART.force = false; ART.pack = true; run(list.filter(x => !ART.img[x.key])); return; }
  const sentinel = () => {
    const s = ['heroes/Varo', 'enemies/krabbler', 'bosses/urwurzel', 'sel/Varo', 'floor/grotte', 'tiles/wald', 'deko/baum_klein'].map(k => byKey[k]).filter(Boolean); let left = s.length, hit = false;
    for (const it of s) artLoadItem(it, null, ok => { if (ok) hit = true; if (--left === 0) { if (hit) { ART.pack = true; run(list.filter(x => !ART.img[x.key])); } else ART.done = true; } });
  };
  let p; try { p = fetch(ART.base + 'manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null); } catch (e) { p = Promise.resolve(null); }
  p.then(m => {
    if (m) {
      const files = {}, arr = Array.isArray(m) ? m : (m.files || []);
      for (let f of arr) { f = String(f).replace(/^\.?\/?(assets\/)?/, ''); files[f.replace(/\.[a-z0-9]+$/i, '')] = f; }
      ART.pack = true; run(list.filter(it => files[it.key] && !ART.img[it.key]), files);
    } else sentinel();
  });
}

/* ---------- Pink freistellen ---------- */
function artKey(im) {
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  let id; try { id = x.getImageData(0, 0, w, h); } catch (e) { ART.tainted = true; return artKeyFilter(im, w, h); }
  const d = id.data, px = (X, Y) => { const i = (Y * w + X) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  const cs = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)];
  if (cs.some(p => p[3] < 200)) return null; // schon transparent
  const pink = p => p[0] > 150 && p[2] > 130 && p[1] < 140 && p[0] - p[1] > 60 && p[2] - p[1] > 50;
  // Hintergrund: pink (Standard) oder fast schwarz (z. B. Bild mit dunklem Verlauf). Alles andere bleibt unverändert.
  const dark = p => p[0] + p[1] + p[2] < 150, isPink = cs.every(pink), isDark = !isPink && cs.every(dark);
  if (!isPink && !isDark) return null;
  const bg = [0, 1, 2].map(k => Math.round(cs.reduce((a, p) => a + p[k], 0) / 4)), TH = isDark ? 40 : 120;
  const N = w * h, gone = new Uint8Array(N), stack = new Int32Array(N + 8); let sp = 0;
  const dist = i => Math.abs(d[i * 4] - bg[0]) + Math.abs(d[i * 4 + 1] - bg[1]) + Math.abs(d[i * 4 + 2] - bg[2]);
  const push = i => { if (!gone[i] && dist(i) < TH) { gone[i] = 1; stack[sp++] = i; } };
  for (let X = 0; X < w; X++) { push(X); push((h - 1) * w + X); } for (let Y = 0; Y < h; Y++) { push(Y * w); push(Y * w + w - 1); }
  while (sp) { const i = stack[--sp], X = i % w, Y = (i - X) / w; if (X > 0) push(i - 1); if (X < w - 1) push(i + 1); if (Y > 0) push(i - w); if (Y < h - 1) push(i + w); }
  if (!isDark) for (let i = 0; i < N; i++) if (!gone[i] && dist(i) < 45) gone[i] = 1; // eingeschlossene Reste
  if (isDark) { // dunkle Outline der Figur ein Stück zurückholen, sonst verschwindet sie mit dem Hintergrund
    const R = Math.max(2, Math.round(Math.min(w, h) / 120)), ring = new Uint8Array(N); let cur = [];
    for (let i = 0; i < N; i++) if (!gone[i]) cur.push(i);
    for (let k = 1; k <= R; k++) { const nx = []; for (const i of cur) { const X = i % w, Y = (i - X) / w, nb = [X > 0 ? i - 1 : -1, X < w - 1 ? i + 1 : -1, Y > 0 ? i - w : -1, Y < h - 1 ? i + w : -1]; for (const j of nb) if (j >= 0 && gone[j] && !ring[j]) { ring[j] = k; nx.push(j); } } cur = nx; }
    for (let i = 0; i < N; i++) if (ring[i]) { d[i * 4 + 3] = ring[i] < R ? 255 : 150; gone[i] = 2; }
    for (let i = 0; i < N; i++) if (gone[i] === 1) d[i * 4 + 3] = 0;
    x.putImageData(id, 0, 0); return cv;
  }
  for (let i = 0; i < N; i++) {
    if (gone[i]) { d[i * 4 + 3] = 0; continue; }
    const X = i % w, Y = (i - X) / w; let edge = false;
    if ((X > 0 && gone[i - 1]) || (X < w - 1 && gone[i + 1]) || (Y > 0 && gone[i - w]) || (Y < h - 1 && gone[i + w])) edge = true;
    if (edge) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], spill = Math.max(0, Math.min(r, b) - g); d[i * 4] = r - spill * 0.85; d[i * 4 + 2] = b - spill * 0.85; d[i * 4 + 3] = Math.max(60, 255 - Math.max(0, spill - 25) * 2.2); }
  }
  x.putImageData(id, 0, 0); return cv;
}
/* Ersatzweg, wenn der Browser das Auslesen sperrt (Datei per file:// geöffnet): Freistellen über einen SVG-Filter beim Zeichnen */
function artKeyFilter(im, w, h) {
  try {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); if (typeof x.filter !== 'string') return null;
    if (!document.getElementById('artkey-svg')) { const d = document.createElement('div'); d.id = 'artkey-svg'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><filter id="artkey" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -6 12 -6 0 9.6" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter></svg>'; document.body.appendChild(d); }
    x.filter = 'url(#artkey)'; x.drawImage(im, 0, 0, w, h); x.filter = 'none'; ART.keyed++; return cv;
  } catch (e) { return null; }
}
function artDraw(c, im, cx, by, hgt, flip) {
  const dm = artDims(im), w = hgt * dm[0] / dm[1]; c.save(); c.translate(cx, by); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -hgt, w, hgt); c.restore();
}

/* ---------- Brief für die Bild-KI ---------- */
const ART_STYLE = 'Stil: farbenfroher Comic-Chibi-Look für ein Fantasy-Spiel, kompakte Figuren mit großem Kopf, dicke saubere dunkle Outline, weiche Cel-Shading-Schatten, kräftige gesättigte Farben, Lichtquelle oben links, leichte Draufsicht (3/4-Ansicht von schräg oben), Figur schaut nach RECHTS. Alle Bilder müssen im selben Stil aussehen.';
function artBrief() {
  const L = artList(), kinds = []; for (const it of L) if (kinds.indexOf(it.kind) < 0) kinds.push(it.kind);
  const rules = {
    Helden: 'Ganzkörper, mittig, Füße bei ca. 88 % der Bildhöhe, ringsum mindestens 6 % Rand, KEINE Waffe und nichts in den Händen (die Waffe kommt als eigenes Bild), kein Boden und kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink an der Figur.',
    Gegner: 'Ganzkörper, mittig, Füße bei ca. 88 % der Bildhöhe, ringsum mindestens 6 % Rand, kein Boden, kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink an der Figur. Blick nach rechts.',
    Bosse: 'Ganzkörper, mittig, füllt das Bild zu etwa 90 %, kein Boden, kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink am Boss. Blick nach rechts oder frontal.',
    Waffen: 'Nur die Waffe, waagerecht, Spitze nach rechts, Griff links bei ca. 20 % Breite, vertikal mittig, keine Hand. Hintergrund pink #FF00FF (oder transparent).',
    Portraits: 'Brustbild, dunkler Hintergrund mit Element-Leuchten, Namensschild unten. Format JPG oder WebP, quadratisch, kein Pink.',
    Böden: 'Nahtlos kachelbar (rechter Rand passt zum linken, oberer zum unteren), reine Draufsicht, keine Figuren, keine harte Beleuchtung, keine Beschriftung. Kein Pink.',
    Welt: 'Mittig, kein Boden, kein Schatten, Hintergrund pink #FF00FF (oder transparent). NPCs schauen nach vorn.',
    Karten: 'Ein einzelnes Symbolbild, mittig, leicht Draufsicht, Hintergrund pink #FF00FF (oder transparent), kein Text.'
  };
  let s = '# Grafik-Brief für „Showdown Verlies“\n\nDas Spiel ist ein Top-down-Dungeon-Crawler (Roguelite) mit den Helden aus Cards Showdown. Alle Bilder sind optional: Fehlt eine Datei, zeichnet das Spiel die Figur selbst. Es reicht also, in Etappen zu liefern.\n\n';
  s += '## So arbeitest du (für die Bild-KI)\n\n1. Lege zuerst den Stil fest. Erzeuge Varo (heroes/Varo) so lange, bis er passt, und nimm dieses Bild danach als Stilreferenz für alle weiteren Bilder.\n2. Pro Bild genau eine Datei mit dem unten genannten Namen. Wenn dir nur ein Format zur Verfügung steht: PNG ist in Ordnung, WebP ist besser (kleiner).\n3. Ein Prompt besteht aus: STIL-BLOCK + Regel der Kategorie + Motiv-Zeile der Tabelle.\n4. Der Hintergrund bei Figuren ist ein einziges flaches Pink (#FF00FF). Keine Verläufe, keine Schatten, kein Boden, keine Glanzlichter im Pink. Das Spiel schneidet das Pink beim Laden aus. Transparente PNG/WebP sind genauso gut.\n5. Figuren schauen nach rechts. Das Spiel spiegelt sie selbst, wenn die Figur nach links läuft.\n6. Bildgröße quadratisch wie angegeben (größer ist erlaubt, wird aber nur verkleinert gezeichnet). Keine Schrift im Bild, ausgenommen die Namensschilder der Portraits.\n7. Mehrere Figuren auf einem Bogen sind erlaubt (gleicher einfarbiger Hintergrund oder transparent, viel Abstand dazwischen, Reihenfolge wie in der Tabelle, Zeile für Zeile). Der Bogen wird mit tools/slice_sheet.py in Einzelbilder zerlegt.\n8. Schon vorhanden und nicht neu zu erzeugen: tiles/* (Bodenkacheln) und deko/* (Bäume, Säulen, Mauern, Felsen). Alle Zeilen mit dem Vermerk optional dürfen entfallen.\n\n';
  s += '## STIL-BLOCK\n\n' + ART_STYLE + '\n\n';
  s += '## Die Dateien\n\nOrdner: `assets/` neben der `index.html`. Beispiel: `assets/heroes/Varo.webp`.\n\n';
  for (const k of kinds) {
    const items = L.filter(it => it.kind === k);
    s += '### ' + k + ' (' + items.length + ')\n\n**Regel:** ' + rules[k] + '\n\n| Datei | Größe | Motiv |\n|---|---|---|\n';
    for (const it of items) s += '| `' + it.key + '.' + it.exts[0] + '`' + (it.opt ? ' (optional)' : '') + ' | ' + it.w + '×' + it.h + ' | ' + it.label + ': ' + it.desc.replace(/\|/g, '/') + ' |\n';
    s += '\n';
  }
  s += '## Reihenfolge\n\n1. Helden (10), dann Gegner (25), dann Bosse (4).\n2. Waffen (9) und Böden/Wände (8).\n3. Welt-Objekte, Portraits und Karten.\n\n## Prüfen\n\nSpiel öffnen und `#grafik` an die Adresse hängen (zum Beispiel `index.html#grafik`) oder in den Optionen auf „Grafik-Check“ tippen. Dort steht für jede Datei, ob sie gefunden wurde, und wie sie im Spiel aussieht.\n\nWichtig bei lokaler Nutzung: Sauber freigestellt wird Pink nur, wenn die Seite über `http://` geladen wird (zum Beispiel GitHub Pages oder ein lokaler Server). Per Doppelklick auf die Datei (`file://`) sperrt der Browser das Auslesen der Bilder, dann wird Pink nur grob über einen Filter entfernt und es können pinke Ränder bleiben. Transparente PNG/WebP-Dateien sind in jedem Fall am sichersten.\n\nOptional: Eine Datei `assets/manifest.json` mit der Liste der vorhandenen Dateien (`["heroes/Varo.webp", ...]`) beschleunigt das Laden. Ohne sie prüft das Spiel selbst, ob ein Bilderpaket vorhanden ist.\n';
  return s;
}
