'use strict';
/* ============================================================
   Kartenansicht: Boden und Wände (Kacheln), Türen, Portal, Fackeln,
   Minimap, große Karte, Pfeile zu Zielen außerhalb des Bildes
   ============================================================ */
const TILEC = {}, PATC = {};
function procTile(kind, b) {
  const key = kind + b.id; if (TILEC[key]) return TILEC[key];
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = hashRng(b.id.length * 7919 + (kind === 'wall' ? 13 : 7) + b.c1.length);
  const lineCol = rgba(b.line && b.line.length === 7 ? b.line : '#000000', 0.55);
  if (kind === 'floor') {
    const n = 4, sz = S / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      c.fillStyle = (i + j) % 2 ? b.c2 : b.c1; c.fillRect(i * sz, j * sz, sz, sz);
      c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,' + (0.012 + r() * 0.03) + ')' : 'rgba(0,0,0,' + (0.03 + r() * 0.07) + ')'; c.fillRect(i * sz, j * sz, sz, sz);
    }
    for (let i = 0; i < 90; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.1)'; c.fillRect(r() * S, r() * S, 2 + r() * 6, 2 + r() * 4); }
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = r() * S, y = r() * S; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
    c.strokeStyle = lineCol; c.lineWidth = 3; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(i * sz, 0); c.lineTo(i * sz, S); c.stroke(); c.beginPath(); c.moveTo(0, i * sz); c.lineTo(S, i * sz); c.stroke(); }
  } else {
    c.fillStyle = b.wall; c.fillRect(0, 0, S, S); const bh = S / 8, bw = S / 4;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
      const x = i * bw + (j % 2) * bw / 2; c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,' + (0.02 + r() * 0.04) + ')' : 'rgba(0,0,0,' + (0.05 + r() * 0.1) + ')'; c.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
    }
    c.strokeStyle = mix(b.wall, '#000000', 0.5); c.lineWidth = 4; for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * bh); c.lineTo(S, j * bh); c.stroke(); }
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * bw + (j % 2) * bw / 2; c.beginPath(); c.moveTo(x, j * bh); c.lineTo(x, (j + 1) * bh); c.stroke(); }
  }
  TILEC[key] = cv; return cv;
}
// Kachel holen: Bild-Slot (Reihenfolge der Schlüssel) oder prozedural. Liefert {pat, scale} (Kachel = 256 Welteinheiten)
const TILE_FALLBACK = { grotte: 'wald', flut: 'schlamm', frost: 'stein', glut: 'lava' };
// Tönung der Kachel-Bilder, damit aus vier Kacheln vier verschiedene Biome werden
const FLOOR_TINT = { flut: 'rgba(60,130,190,.17)', frost: 'rgba(120,190,255,.30)' };
function tileFor(kind, b, c) {
  const keys = kind === 'floor' ? ['floor/' + b.id, 'tiles/' + TILE_FALLBACK[b.id]] : ['wall/' + b.id];
  for (const k of keys) { const im = art(k); if (im) { const id = k + ART.ver; if (!PATC[id]) PATC[id] = c.createPattern(im, 'repeat'); return { pat: PATC[id], scale: (k.indexOf('tiles/') === 0 ? 320 : 256) / artDims(im)[0], art: true, k }; } }
  const cv = procTile(kind, b), id = 'p' + kind + b.id; if (!PATC[id]) PATC[id] = c.createPattern(cv, 'repeat'); return { pat: PATC[id], scale: 0.5, art: false };
}
function fillTiled(c, t, x, y, w, h) { c.save(); c.scale(t.scale, t.scale); c.fillStyle = t.pat; c.fillRect(x / t.scale, y / t.scale, w / t.scale, h / t.scale); c.restore(); }
function camApply(c) { const cm = G.cam; c.translate(W / 2, H / 2); c.scale(cm.z, cm.z); c.translate(-cm.x, -cm.y); }
function camView(m) { const cm = G.cam, hw = W / 2 / cm.z + (m || 0), hh = H / 2 / cm.z + (m || 0); return { x0: cm.x - hw, y0: cm.y - hh, x1: cm.x + hw, y1: cm.y + hh }; }
function inView(v, x, y, r) { return x + r > v.x0 && x - r < v.x1 && y + r > v.y0 && y - r < v.y1; }

function makeDecor(rm) {
  const r = hashRng(rm.seed ^ 0x1234567), n = Math.round(rm.aw * rm.ah / 15000), out = [];
  for (let i = 0; i < n; i++) out.push({ x: AR.x0 + 20 + r() * (rm.aw - 40), y: AR.y0 + 20 + r() * (rm.ah - 40), s: 3 + r() * 10, a: r(), i });
  rm.decor = out; return out;
}
const WALL_BAND = 130;
function drawFloor(c, rm) {
  const b = BIOMES[rm.biome], v = camView(40), ax = AR.x0, ay = AR.y0, aw = AR.x1 - AR.x0, ah = AR.y1 - AR.y0;
  c.fillStyle = '#05060a'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  const wt = tileFor('wall', b, c); fillTiled(c, wt, ax - WALL_BAND, ay - WALL_BAND, aw + WALL_BAND * 2, ah + WALL_BAND * 2);
  c.fillStyle = wt.art ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.18)'; c.fillRect(ax - WALL_BAND, ay - WALL_BAND, aw + WALL_BAND * 2, ah + WALL_BAND * 2);
  let g = c.createLinearGradient(0, ay - WALL_BAND, 0, ay - WALL_BAND + 70); g.addColorStop(0, 'rgba(5,6,10,1)'); g.addColorStop(1, 'rgba(5,6,10,0)'); c.fillStyle = g; c.fillRect(ax - WALL_BAND, ay - WALL_BAND, aw + WALL_BAND * 2, 70);
  g = c.createLinearGradient(0, ay + ah + WALL_BAND, 0, ay + ah + WALL_BAND - 70); g.addColorStop(0, 'rgba(5,6,10,1)'); g.addColorStop(1, 'rgba(5,6,10,0)'); c.fillStyle = g; c.fillRect(ax - WALL_BAND, ay + ah + WALL_BAND - 70, aw + WALL_BAND * 2, 70);
  g = c.createLinearGradient(ax - WALL_BAND, 0, ax - WALL_BAND + 70, 0); g.addColorStop(0, 'rgba(5,6,10,1)'); g.addColorStop(1, 'rgba(5,6,10,0)'); c.fillStyle = g; c.fillRect(ax - WALL_BAND, ay - WALL_BAND, 70, ah + WALL_BAND * 2);
  g = c.createLinearGradient(ax + aw + WALL_BAND, 0, ax + aw + WALL_BAND - 70, 0); g.addColorStop(0, 'rgba(5,6,10,1)'); g.addColorStop(1, 'rgba(5,6,10,0)'); c.fillStyle = g; c.fillRect(ax + aw + WALL_BAND - 70, ay - WALL_BAND, 70, ah + WALL_BAND * 2);
  const ft = tileFor('floor', b, c), tiles = !!(ft.k && ft.k.indexOf('tiles/') === 0); fillTiled(c, ft, ax, ay, aw, ah); if (ft.art) { c.fillStyle = tiles ? 'rgba(4,8,12,.34)' : 'rgba(0,0,0,.14)'; c.fillRect(ax, ay, aw, ah); }
  if (tiles && FLOOR_TINT[b.id]) { c.fillStyle = FLOOR_TINT[b.id]; c.fillRect(ax, ay, aw, ah); }
  // Dekor je Biom (mit echten Kacheln übernehmen das die Deko-Bilder)
  const dec = tiles ? [] : (rm.decor || makeDecor(rm));
  for (const d of dec) {
    if (!inView(v, d.x, d.y, 60)) continue; const x = d.x, y = d.y, s = d.s, a = d.a, i = d.i;
    if (b.id === 'grotte') { c.fillStyle = rgba('#4f7a2a', 0.2 + a * 0.2); c.beginPath(); c.ellipse(x, y, s * 1.6, s, a * 6, 0, TAU); c.fill(); }
    else if (b.id === 'flut') { c.strokeStyle = rgba('#7fc4ff', 0.1 + a * 0.1); c.lineWidth = 2; c.beginPath(); c.arc(x, y, s * 1.5, 0.2, 2.4); c.stroke(); }
    else if (b.id === 'frost') { c.fillStyle = rgba('#e6fbff', 0.06 + a * 0.12); c.beginPath(); c.arc(x, y, s * 0.4, 0, TAU); c.fill(); if (i % 9 === 0) { c.strokeStyle = rgba('#cdf4ff', 0.18); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 3, y + s * 1.2); c.lineTo(x + s * 4.5, y - s); c.stroke(); } }
    else { if (i % 7 === 0) { c.strokeStyle = rgba('#ff7a33', 0.22); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 3, y - s); c.lineTo(x + s * 5, y + s); c.stroke(); } c.fillStyle = rgba('#000000', 0.12); c.beginPath(); c.arc(x, y, s * 0.7, 0, TAU); c.fill(); }
  }
  // Randschatten und Kante
  g = c.createLinearGradient(0, ay, 0, ay + 80); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ax, ay, aw, 80);
  g = c.createLinearGradient(0, ay + ah, 0, ay + ah - 56); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ax, ay + ah - 56, aw, 56);
  g = c.createLinearGradient(ax, 0, ax + 56, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ax, ay, 56, ah);
  g = c.createLinearGradient(ax + aw, 0, ax + aw - 56, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(ax + aw - 56, ay, 56, ah);
  c.strokeStyle = rgba(b.acc, 0.4); c.lineWidth = 4; c.strokeRect(ax + 2, ay + 2, aw - 4, ah - 4);
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.strokeRect(ax - 3, ay - 3, aw + 6, ah + 6);
}
/* ---------- Hindernisse und Deko aus Bildern (assets/deko) ---------- */
// Zeichenhöhe in Welteinheiten je Bild (die Breite folgt aus dem Seitenverhältnis)
const DK_H = { baum_gross: 205, baum_klein: 140, stumpf: 58, farn: 46, vulkan: 190, lavafelsen: 84, kristall: 112, moosfelsen: 88, schilf_a: 80, schilf_b: 84, mauer_moos: 92, mauer_ruine: 84, mauer_niedrig: 80, saeule_efeu_hoch: 150, saeule_efeu: 132, saeule_rund: 128, saeule_kaputt: 92, saeule_braun: 124, knochenhuegel: 64, felsen_blau: 80, busch: 62 };
// Welche Bilder ein Biom für Einzelblöcke (sq), waagerechte Mauern (hz) und senkrechte Säulenreihen (vt) nimmt
const OBS_POOL = {
  grotte: { sq: ['baum_klein', 'moosfelsen', 'busch', 'baum_klein', 'stumpf', 'felsen_blau', 'baum_gross', 'busch'], hz: ['mauer_moos', 'mauer_niedrig'], vt: ['saeule_efeu', 'saeule_efeu_hoch'] },
  flut: { sq: ['moosfelsen', 'stumpf', 'felsen_blau', 'saeule_kaputt', 'knochenhuegel', 'busch', 'felsen_blau'], hz: ['mauer_moos', 'mauer_niedrig'], vt: ['saeule_efeu', 'saeule_rund'] },
  frost: { sq: ['felsen_blau', 'saeule_rund', 'saeule_kaputt', 'felsen_blau', 'knochenhuegel', 'moosfelsen'], hz: ['mauer_ruine', 'mauer_niedrig'], vt: ['saeule_rund', 'saeule_kaputt', 'saeule_braun'] },
  glut: { sq: ['lavafelsen', 'kristall', 'lavafelsen', 'saeule_kaputt', 'vulkan', 'kristall'], hz: ['mauer_ruine', 'mauer_niedrig'], vt: ['saeule_braun', 'saeule_kaputt'] }
};
// Niedrige Bodendeko zum Drüberlaufen: [Bild, Gewicht, Größe]
const DECAL_POOL = {
  grotte: [['farn', 4, 1], ['busch', 2, 0.8], ['stumpf', 2, 0.8], ['schilf_a', 1, 0.7]],
  flut: [['schilf_a', 3, 0.9], ['schilf_b', 3, 0.85], ['farn', 1, 0.8], ['stumpf', 1, 0.7]],
  frost: [['felsen_blau', 3, 0.5], ['knochenhuegel', 1, 0.5], ['felsen_blau', 1, 0.34]],
  glut: [['lavafelsen', 3, 0.5], ['kristall', 2, 0.5], ['knochenhuegel', 1, 0.5], ['lavafelsen', 1, 0.34]]
};
function hsh(a, b) { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; }
function dkW(im, hg) { const d = artDims(im); return hg * d[0] / d[1]; }
// Spieler hinter einem hohen Bild: halb durchsichtig, damit man sich selbst sieht
function dkFade(cx, by, sw, hg) { const P = G.P; return P && P.y < by - 6 && P.y > by - hg + 14 && Math.abs(P.x - cx) < sw * 0.5 + 8 ? 0.42 : 1; }
function dkShadow(c, cx, by, rx, ry) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, by - 1, rx, ry, 0, 0, TAU); c.fill(); }
function obstacleItems(L, c, q, b) {
  const pool = OBS_POOL[b.id], by0 = q.y + q.h, ratio = q.w / q.h, kind = ratio >= 1.6 ? 'hz' : ratio <= 0.625 ? 'vt' : 'sq', r1 = hsh(q.x, q.y), r2 = hsh(q.y, q.x + 77);
  const pick = a => a[Math.floor(r1 * a.length)], flat = () => L.push({ y: by0, f: () => drawRect(c, q, b) });
  if (kind === 'sq') {
    const nm = pick(pool.sq), im = art('deko/' + nm); if (!im) return flat();
    const hg = DK_H[nm] * (0.9 + r2 * 0.22) * clamp(Math.max(q.w, q.h) / 56, 0.85, 1.15), sw = dkW(im, hg), cx = q.x + q.w / 2, by = by0 - 3, flip = r2 > 0.5;
    L.push({ y: by0, f: () => { dkShadow(c, cx, by, Math.min(sw * 0.46, q.w * 0.95), 9); c.save(); c.globalAlpha = dkFade(cx, by, sw, hg); artDraw(c, im, cx, by, hg, flip); c.restore(); } });
  } else if (kind === 'hz') {
    const nm = pick(pool.hz), im = art('deko/' + nm); if (!im) return flat();
    const hg = DK_H[nm] * (0.92 + r2 * 0.14), sw = dkW(im, hg), by = by0 + 1, n = Math.max(1, Math.ceil((q.w - sw * 0.2) / (sw * 0.82))), x0 = q.x + sw / 2, x1 = q.x + q.w - sw / 2;
    L.push({ y: by0, f: () => {
      c.fillStyle = 'rgba(0,0,0,.28)'; rrect(c, q.x - 4, by - 6, q.w + 8, 14, 6); c.fill();
      for (let i = 0; i < n; i++) { const cx = n === 1 ? q.x + q.w / 2 : x0 + (x1 - x0) * i / (n - 1); c.save(); c.globalAlpha = dkFade(cx, by, sw, hg); artDraw(c, im, cx, by, hg, i % 2 === 1); c.restore(); }
    } });
  } else {
    const nm = pick(pool.vt), im = art('deko/' + nm); if (!im) return flat();
    const hg = DK_H[nm] * (0.92 + r2 * 0.1), sw = dkW(im, hg), n = Math.max(1, Math.round(q.h / Math.max(40, sw * 0.8))), seg = q.h / n, cx = q.x + q.w / 2;
    for (let i = 0; i < n; i++) { const by = q.y + (i + 1) * seg - 2, fl = i % 2 === 1; L.push({ y: by + 2, f: () => { dkShadow(c, cx, by, sw * 0.46, 8); c.save(); c.globalAlpha = dkFade(cx, by, sw, hg); artDraw(c, im, cx, by, hg, fl); c.restore(); } }); }
  }
}
function makeDecals(rm) {
  const b = BIOMES[rm.biome], pool = DECAL_POOL[b.id], r = hashRng(rm.seed ^ 0x7a31c5), n = Math.round(rm.aw * rm.ah / 34000), out = [], rects = rm.layout ? rm.layout.rects : [], haz = rm.layout ? rm.layout.haz : [], doors = [];
  for (let d = 0; d < 4; d++) if (rm.links[d] >= 0) doors.push(doorPos(d));
  let tot = 0; for (const p of pool) tot += p[1];
  for (let t = 0; out.length < n && t < n * 10; t++) {
    const x = AR.x0 + 46 + r() * (rm.aw - 92), y = AR.y0 + 70 + r() * (rm.ah - 100); let k = r() * tot, p = pool[0]; for (const e of pool) { k -= e[1]; if (k <= 0) { p = e; break; } }
    if (doors.some(d => Math.hypot(x - d.x, y - d.y) < 200)) continue;
    if (rects.some(q => x > q.x - 40 && x < q.x + q.w + 40 && y > q.y - 24 && y < q.y + q.h + 56)) continue;
    if (haz.some(h => Math.hypot(x - h.x, y - h.y) < h.r + 36)) continue;
    out.push({ x, y, n: p[0], h: DK_H[p[0]] * p[2] * (0.85 + r() * 0.3), f: r() > 0.5 });
  }
  rm.decals = out; return out;
}
// Hängt Hindernisse und Bodendeko in die nach Tiefe sortierte Zeichenliste
function pushWorldArt(L, c, rm, b) {
  const v = camView(0);
  for (const q of G.rects) { const by = q.y + q.h; if (by < v.y0 - 10 || by - 270 > v.y1 || q.x + q.w + 150 < v.x0 || q.x - 150 > v.x1) continue; obstacleItems(L, c, q, b); }
  const dc = rm.decals || makeDecals(rm);
  for (const d of dc) {
    if (d.y < v.y0 || d.y - d.h > v.y1 || d.x + 90 < v.x0 || d.x - 90 > v.x1) continue; const im = art('deko/' + d.n); if (!im) continue;
    L.push({ y: d.y, f: () => { dkShadow(c, d.x, d.y, dkW(im, d.h) * 0.38, 5); artDraw(c, im, d.x, d.y, d.h, d.f); } });
  }
}
// Fackeln an den Wänden (nur Licht und kleine Flamme)
function drawTorches(c, rm, t) {
  const v = camView(160), b = BIOMES[rm.biome], col = b.id === 'frost' ? '#9fe6ff' : b.id === 'flut' ? '#7fd0ff' : b.id === 'grotte' ? '#b6ff7a' : '#ff9a3a', pts = [];
  const nx = Math.max(2, Math.round((AR.x1 - AR.x0) / 400)), ny = Math.max(1, Math.round((AR.y1 - AR.y0) / 400));
  for (let i = 0; i < nx; i++) { const x = AR.x0 + (i + 0.5) * (AR.x1 - AR.x0) / nx; if (Math.abs(x - CX) > 90) pts.push([x, AR.y0 - 14], [x, AR.y1 + 14]); }
  for (let j = 0; j < ny; j++) { const y = AR.y0 + (j + 0.5) * (AR.y1 - AR.y0) / ny; if (Math.abs(y - CY) > 90) pts.push([AR.x0 - 14, y], [AR.x1 + 14, y]); }
  pts.forEach((p, i) => {
    if (!inView(v, p[0], p[1], 170)) return; const f = 0.8 + Math.sin(t * 9 + i * 2.3) * 0.12 + Math.sin(t * 5.3 + i) * 0.08;
    glow(c, p[0], p[1], 150 * f, col, 0.2); c.fillStyle = '#2a2018'; c.fillRect(p[0] - 4, p[1] - 3, 8, 14);
    c.fillStyle = rgba(col, 0.95); c.beginPath(); c.moveTo(p[0] - 6, p[1] - 3); c.quadraticCurveTo(p[0], p[1] - 24 * f, p[0] + 6, p[1] - 3); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(p[0] - 3, p[1] - 3); c.quadraticCurveTo(p[0], p[1] - 14 * f, p[0] + 3, p[1] - 3); c.closePath(); c.fill();
  });
}

/* ---------- Türen ---------- */
const DOOR_ROT = [0, PI / 2, PI, -PI / 2];
function drawDoor(c, d, t, P) {
  const rm = G.room, locked = isLocked(), col = d.boss ? '#ff4a5e' : d.unk ? '#8b93ad' : (DCOL[d.to.type] || '#fff'), near = doorNear(P, d, 90), w = d.boss ? 64 : 52, h = 84, inw = d.side === 0 ? 1 : 0;
  c.save(); c.translate(d.x, d.y); c.rotate(DOOR_ROT[d.side]);
  c.fillStyle = '#05060a'; c.beginPath(); c.moveTo(-w, 6); c.lineTo(-w, -h + 28); c.quadraticCurveTo(-w, -h, 0, -h); c.quadraticCurveTo(w, -h, w, -h + 28); c.lineTo(w, 6); c.closePath(); c.fill();
  const g = c.createLinearGradient(0, -h, 0, 6); g.addColorStop(0, rgba(col, 0.1)); g.addColorStop(1, rgba(col, locked ? 0.2 : near ? 0.75 : 0.45 + Math.sin(t * 3) * 0.08)); c.fillStyle = g; c.fill();
  c.strokeStyle = locked ? '#5a3038' : mix('#3a3f52', col, 0.4); c.lineWidth = d.boss ? 10 : 7; c.stroke();
  if (locked) { c.strokeStyle = 'rgba(255,90,90,.75)'; c.lineWidth = 5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w / 2.6, -h + 18 + Math.abs(i) * 6); c.lineTo(i * w / 2.6, 4); c.stroke(); } c.beginPath(); c.moveTo(-w + 4, -26); c.lineTo(w - 4, -26); c.stroke(); }
  c.restore();
  glow(c, d.x - DIRS[d.side].dx * 10, d.y - DIRS[d.side].dy * 10, 100, col, locked ? 0.1 : near ? 0.5 : 0.26);
  const ox = d.x + DIRS[d.side].dx * 46, oy = d.y + DIRS[d.side].dy * 46;
  if (d.ic) icon(c, d.ic, ox, oy, d.boss ? 38 : 30, locked ? '#9a6a72' : col, 2.4); else text(c, '?', ox, oy + 2, 34, locked ? '#9a6a72' : col, 'center', FD, 'rgba(0,0,0,.8)');
  if (doorNear(P, d, 300)) {
    const px = d.x - DIRS[d.side].dx * 84, py = d.y - DIRS[d.side].dy * 84, pw = 134, ph2 = 54;
    c.save(); c.globalAlpha = (near ? 0.95 : 0.78) * clamp((Math.hypot(P.x - px, P.y - py) - 30) / 110, 0.18, 1); c.fillStyle = 'rgba(10,13,20,.88)'; rrect(c, px - pw / 2, py - ph2 / 2, pw, ph2, 10); c.fill(); c.strokeStyle = rgba(col, near ? 1 : 0.55); c.lineWidth = near ? 2.5 : 1.5; c.stroke();
    text(c, d.label, px, py - 9, 19, '#fff', 'center', FD); text(c, locked ? 'verschlossen' : (d.sub || ' '), px + (d.rw && !locked ? 8 : 0), py + 13, 13, locked ? '#ff9a8a' : '#c8cfe4', 'center', FB);
    if (d.rw && !locked) icon(c, d.rw, px - c.measureText(d.sub).width / 2 - 2, py + 13, 15, col, 2.2);
    c.restore();
  }
}
function doorNear(P, d, r) { return Math.hypot(P.x - d.x, P.y - d.y) < r; }

/* ---------- Portal ---------- */
function drawPortal(c, pt, t) {
  const on = !G.rewards.length, col = on ? '#9fe6ff' : '#5a6280', r = 46;
  glow(c, pt.x, pt.y, 130, col, on ? 0.5 : 0.18);
  c.save(); c.translate(pt.x, pt.y); c.scale(1, 0.62);
  for (let i = 0; i < 4; i++) { c.strokeStyle = rgba(i % 2 ? '#ffffff' : col, on ? 0.7 - i * 0.12 : 0.3); c.lineWidth = 4 - i * 0.6; c.beginPath(); c.arc(0, 0, r - i * 9 + Math.sin(t * 3 + i) * 2, t * (i % 2 ? 1 : -1.3) + i, t * (i % 2 ? 1 : -1.3) + i + 4.4); c.stroke(); }
  c.fillStyle = rgba(col, on ? 0.35 : 0.12); c.beginPath(); c.arc(0, 0, r - 14, 0, TAU); c.fill(); c.restore();
  if (on) for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.26, k = (t * 0.6 + i * 0.2) % 1; c.fillStyle = rgba('#d8f6ff', 0.8 * (1 - k)); c.beginPath(); c.arc(pt.x + Math.cos(a) * 30, pt.y - k * 60 + 8, 3, 0, TAU); c.fill(); }
  text(c, on ? (G.room.biome >= 3 ? 'Ausgang' : 'Weiter nach unten') : 'Erst die Belohnung holen', pt.x, pt.y + 48, 14, on ? '#d8f6ff' : '#9aa3bd', 'center', FB, 'rgba(0,0,0,.8)');
}

/* ---------- Hinweispfeile ---------- */
function drawArrow(c, x, y, col, label) {
  const s = w2s(x, y), m = 34; if (s.x > m && s.x < W - m && s.y > 112 && s.y < H - 70) return;
  const ax = clamp(s.x, m, W - m), ay = clamp(s.y, 118, H - 86), a = Math.atan2(s.y - H / 2, s.x - W / 2);
  c.save(); c.translate(ax, ay); c.rotate(a); c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-3, 0); c.lineTo(-8, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
}
function drawIndicators(c) {
  if (G.mode !== 'play' || G.modal) return; const alive = G.enemies.filter(e => !e.dead && e.spawn <= 0);
  if (alive.length && alive.length <= 4 && !G.cleared) for (const e of alive) drawArrow(c, e.x, e.y, '#ff5a5a');
  for (const r of G.rewards) drawArrow(c, r.x, r.y, '#ffd24a');
  if (G.portal && !G.rewards.length) drawArrow(c, G.portal.x, G.portal.y, '#9fe6ff');
  if (G.npc && !G.npc.done && G.cleared) drawArrow(c, G.npc.x, G.npc.y, '#ffd24a');
}

/* ---------- Minimap ---------- */
const MCOL = { start: '#9fd0ff', combat: '#ff6a5a', elite: '#ffd24a', shop: '#ffd24a', forge: '#ff9a4a', altar: '#c9a0ff', event: '#9ff0c8', rest: '#6dff9a', boss: '#ff4a5e' };
const MNAME = { start: 'Eingang', combat: 'Kampf', elite: 'Elite', shop: 'Händler', forge: 'Schmiede', altar: 'Altar', event: 'Schrein', rest: 'Rastplatz', boss: 'Boss' };
function drawMapCells(c, ox, oy, px, py, cw, ch, big, t) {
  const F = G.floor; if (!F) return; const rooms = F.rooms;
  c.lineCap = 'round';
  for (const r of rooms) {
    const sa = mapState(r); if (r.visited || sa === 'here') for (let d = 1; d <= 2; d++) { const o = r.links[d] >= 0 ? rooms[r.links[d]] : null; if (o && mapState(o)) { c.strokeStyle = 'rgba(170,185,220,.55)'; c.lineWidth = big ? 4 : 2.5; c.beginPath(); c.moveTo(ox + r.gx * px + cw / 2, oy + r.gy * py + ch / 2); c.lineTo(ox + o.gx * px + cw / 2, oy + o.gy * py + ch / 2); c.stroke(); } }
    if (!r.visited && sa !== 'here') for (let d = 1; d <= 2; d++) { const o = r.links[d] >= 0 ? rooms[r.links[d]] : null; if (o && o.visited && sa) { c.strokeStyle = 'rgba(170,185,220,.55)'; c.lineWidth = big ? 4 : 2.5; c.beginPath(); c.moveTo(ox + r.gx * px + cw / 2, oy + r.gy * py + ch / 2); c.lineTo(ox + o.gx * px + cw / 2, oy + o.gy * py + ch / 2); c.stroke(); } }
  }
  for (const r of rooms) {
    const st = mapState(r); if (!st) continue; const x = ox + r.gx * px, y = oy + r.gy * py, col = MCOL[r.type];
    if (st === 'seen') { c.fillStyle = 'rgba(30,36,54,.9)'; rrect(c, x, y, cw, ch, 4); c.fill(); c.strokeStyle = '#4a5570'; c.lineWidth = 1.5; c.stroke(); text(c, '?', x + cw / 2, y + ch / 2 + 1, big ? 24 : 12, '#7a839c', 'center', FD); continue; }
    if (st === 'boss') { c.fillStyle = '#2a0f16'; rrect(c, x, y, cw, ch, 4); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); icon(c, 'boss', x + cw / 2, y + ch / 2, big ? 36 : 16, col, 2); continue; }
    const vis = st === 'visited' || st === 'here';
    c.fillStyle = '#0b0e17'; rrect(c, x, y, cw, ch, 4); c.fill();
    c.fillStyle = vis ? rgba(col, r.cleared || !FIGHT[r.type] ? 0.35 : 0.2) : 'rgba(30,36,54,.9)'; rrect(c, x, y, cw, ch, 4); c.fill(); c.strokeStyle = vis ? col : rgba(col, 0.6); c.lineWidth = vis ? 2 : 1.5; c.stroke();
    if (!vis) text(c, '?', x + cw / 2, y + ch / 2 + 1, big ? 22 : 11, rgba(col, 0.9), 'center', FD);
    else if (r.cleared && FIGHT[r.type]) { c.strokeStyle = rgba(col, 0.9); c.lineWidth = big ? 3 : 2; c.beginPath(); c.moveTo(x + cw * 0.3, y + ch * 0.55); c.lineTo(x + cw * 0.45, y + ch * 0.72); c.lineTo(x + cw * 0.72, y + ch * 0.3); c.stroke(); }
    else if (!big) { c.fillStyle = col; c.beginPath(); c.arc(x + cw / 2, y + ch / 2, 3, 0, TAU); c.fill(); }
    if (big && vis) text(c, MNAME[r.type], x + cw / 2, y + ch - 9, 12, '#e6ecff', 'center', FB);
    if (st === 'here') { c.strokeStyle = '#fff'; c.lineWidth = 2.5; rrect(c, x - 2, y - 2, cw + 4, ch + 4, 6); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + cw / 2, y + ch / 2, big ? 7 : 3.5 + Math.sin(t * 6) * 0.8, 0, TAU); c.fill(); }
  }
}
function drawMinimap(c, t) {
  const F = G.floor; if (!F || G.mode !== 'play') return; const px = 30, py = 22, cw = 25, ch = 17, ox = 1260 - 7 * px - 6, oy = 164;
  c.save(); c.fillStyle = 'rgba(8,10,16,.62)'; rrect(c, ox - 10, oy - 22, 7 * px + 14, 5 * py + 30, 10); c.fill(); text(c, 'Etage ' + (F.biome + 1) + '  |  ' + keyLabel('map') + ': Karte', ox - 2, oy - 11, 11, '#9aa3bd', 'left', FB);
  drawMapCells(c, ox, oy, px, py, cw, ch, false, t); c.restore();
}
function drawBigMap(c, t) {
  const F = G.floor; if (!F) return; c.save(); c.fillStyle = 'rgba(5,7,12,.95)'; c.fillRect(0, 0, W, H);
  const px = 150, py = 100, cw = 124, ch = 78, ox = CX - (7 * px - (px - cw)) / 2, oy = 150;
  text(c, 'Etage ' + (F.biome + 1) + ': ' + BIOMES[F.biome].n, CX, 56, 34, BIOMES[F.biome].acc, 'center', FD, 'rgba(0,0,0,.9)');
  const vis = F.rooms.filter(r => r.visited).length; text(c, vis + ' von ' + F.rooms.length + ' Räumen erkundet  |  Finde den Bossraum', CX, 92, 16, '#c8cfe4', 'center', FB);
  drawMapCells(c, ox, oy, px, py, cw, ch, true, t);
  text(c, keyLabel('map') + ', Esc oder Klick zum Schließen', CX, H - 34, 15, '#9aa3bd', 'center', FB); c.restore();
}
