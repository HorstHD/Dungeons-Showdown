'use strict';
/* ============================================================
   Dungeon: Etagenkarte, Raumgrößen, Hindernis-Layouts, Türen, Kamera
   Jede Etage ist ein Raster aus Räumen (Graph mit Abzweigen und Schleifen).
   Der Bossraum ist immer eine Sackgasse am weiten Ende und muss gefunden werden.
   ============================================================ */
const DIRS = [{ dx: 0, dy: -1 }, { dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }], OPP = [2, 3, 0, 1];   // Nord, Ost, Süd, West
const RSIZE = { N: [980, 700], S: [1100, 760], M: [1500, 960], L: [2000, 1200], B: [1600, 1040] };
const FLOOR_ROOMS = [11, 12, 13, 14], GRID_W = 7, GRID_H = 5;
const FIGHT = { combat: 1, elite: 1, boss: 1 };
const ENEMY_K = 1.55;   // Gegnermenge pro Raum (Balance-Schraube)

function setArena(w, h) { AR.x0 = CX - w / 2; AR.x1 = CX + w / 2; AR.y0 = CY - h / 2; AR.y1 = CY + h / 2; }
function doorPos(d) { return d === 0 ? { x: CX, y: AR.y0 } : d === 1 ? { x: AR.x1, y: CY } : d === 2 ? { x: CX, y: AR.y1 } : { x: AR.x0, y: CY }; }
function isLocked() { const rm = G.room; return !!rm && FIGHT[rm.type] === 1 && !rm.cleared; }

/* ---------- Etagen-Generator ---------- */
function growCells(N) {
  const list = [], grid = new Map(), key = (x, y) => x + ',' + y;
  const add = (x, y) => { const r = { id: list.length, gx: x, gy: y, links: [-1, -1, -1, -1], seed: ri(1, 1e9), visited: false, seen: false, cleared: false, type: '' }; list.push(r); grid.set(key(x, y), r); return r; };
  add(ri(2, GRID_W - 3), ri(1, GRID_H - 2));
  for (let g = 0; g < 900 && list.length < N; g++) {
    const src = rnd() < 0.5 ? list[list.length - 1] : pick(list), d = ri(0, 3), nx = src.gx + DIRS[d].dx, ny = src.gy + DIRS[d].dy;
    if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H || grid.has(key(nx, ny))) continue;
    let nb = 0; for (let k = 0; k < 4; k++) if (grid.has(key(nx + DIRS[k].dx, ny + DIRS[k].dy))) nb++;
    if (nb > 1 && rnd() > 0.1) continue;
    const r = add(nx, ny); src.links[d] = r.id; r.links[OPP[d]] = src.id;
  }
  return list.length >= N ? list : null;
}
function combCells() {   // Notlösung: Rückgrat mit Abzweigen
  const list = [], at = {}, add = (x, y) => { const r = { id: list.length, gx: x, gy: y, links: [-1, -1, -1, -1], seed: ri(1, 1e9), visited: false, seen: false, cleared: false, type: '' }; list.push(r); at[x + ',' + y] = r; return r; };
  for (let x = 0; x < GRID_W; x++) add(x, 2);
  for (const x of [1, 3, 5]) { add(x, 1); add(x, 3); }
  for (const r of list) for (const d of [1, 2]) { const o = at[(r.gx + DIRS[d].dx) + ',' + (r.gy + DIRS[d].dy)]; if (o && (r.gy === 2 && o.gy === 2 || r.gx === o.gx)) { r.links[d] = o.id; o.links[OPP[d]] = r.id; } }
  const t = list[0]; list.splice(0, 1); list.unshift(t); return list;
}
function finishFloor(b, list, relaxed) {
  const grid = new Map(list.map(r => [r.gx + ',' + r.gy, r])), deg = r => r.links.filter(x => x >= 0).length, start = list[0];
  const bfs = () => { list.forEach(r => r.depth = -1); start.depth = 0; const q = [start]; while (q.length) { const r = q.shift(); for (const l of r.links) if (l >= 0 && list[l].depth < 0) { list[l].depth = r.depth + 1; q.push(list[l]); } } };
  bfs();
  const dead = list.filter(r => r !== start && deg(r) === 1);
  if (dead.length < (relaxed ? 2 : 4)) return null;
  const dmax = Math.max(...dead.map(r => r.depth)); if (dmax < (relaxed ? 3 : 5)) return null;
  const boss = pick(dead.filter(r => r.depth >= dmax - 1)); boss.type = 'boss';
  const pairs = []; for (const r of list) for (const d of [1, 2]) { const o = grid.get((r.gx + DIRS[d].dx) + ',' + (r.gy + DIRS[d].dy)); if (o && r.links[d] < 0 && r !== boss && o !== boss) pairs.push([r, o, d]); }
  let loops = b >= 2 ? 3 : 2;
  while (loops > 0 && pairs.length) { const k = ri(0, pairs.length - 1), pr = pairs.splice(k, 1)[0]; if (rnd() < 0.7) { pr[0].links[pr[2]] = pr[1].id; pr[1].links[OPP[pr[2]]] = pr[0].id; loops--; } }
  bfs();
  start.type = 'start';
  const dmx = Math.max(1, ...list.filter(r => r !== boss).map(r => r.depth)), isDead = r => deg(r) === 1;
  const take = (type, wf) => { const pool = list.filter(r => !r.type); if (!pool.length) return; wpick(pool, wf).type = type; };
  const wS = r => (isDead(r) ? 3 : 1) * (r.depth >= 2 ? 1 : 0.25);
  take('rest', r => (isDead(r) ? 3 : 1) * (r.depth >= dmx * 0.5 ? 2.5 : 0.5));
  take('forge', wS); take('shop', wS);
  if (rnd() < 0.7) take('altar', wS); if (rnd() < 0.85) take('event', wS); if (b >= 1 && rnd() < 0.5) take('shop', wS);
  for (let i = 0; i < (b === 0 ? 1 : 2); i++) take('elite', r => r.depth >= 2 ? (isDead(r) ? 2 : 3) : 0.1);
  for (const r of list) if (!r.type) r.type = 'combat';
  for (const r of list) {
    r.biome = b; r.step = r.type === 'boss' ? 5 : clamp(Math.round(r.depth / dmx * 4), 0, 4);
    const fight = r.type === 'combat' || r.type === 'elite';
    r.size = r.type === 'boss' ? 'B' : fight ? wpick([['S', 25], ['M', 45], ['L', 30]], x => x[1])[0] : r.type === 'start' ? 'S' : 'N';
    r.aw = RSIZE[r.size][0]; r.ah = RSIZE[r.size][1]; r.zoomMul = r.type === 'boss' ? 0.86 : r.size === 'L' ? 0.95 : 1;
    if (r.type === 'combat') r.reward = wpick([['card', 32], ['special', 8], ['gold', 28], ['heal', 11], ['hp', 7], ['none', 14]], x => x[1])[0]; else if (r.type === 'elite') r.reward = 'card';
  }
  return { biome: b, rooms: list, start: start.id, boss: boss.id, mapped: false };
}
function genFloor(b) {
  const N = FLOOR_ROOMS[b]; let F = null;
  for (let att = 0; att < 400 && !F; att++) { const l = growCells(N); if (l) F = finishFloor(b, l, att > 200); }
  if (!F) F = finishFloor(b, combCells(), true);
  G.floor = F; return F;
}

/* ---------- Layouts ---------- */
function layoutFits(q, rects, mouths, area, m) {
  if (q.x < area.x0 + 110 || q.y < area.y0 + 110 || q.x + q.w > area.x1 - 110 || q.y + q.h > area.y1 - 110) return false;
  for (const mo of mouths) if (inRect(mo.x, mo.y, 190, q)) return false;
  if (inRect(CX, CY - 30, 160, q)) return false;
  for (const o of rects) if (q.x - m < o.x + o.w && q.x + q.w + m > o.x && q.y - m < o.y + o.h && q.y + q.h + m > o.y) return false;
  return true;
}
function reachGrid(rects, mouths, area) {
  const cs = 40, gx0 = area.x0, gy0 = area.y0, nx = Math.ceil((area.x1 - area.x0) / cs), ny = Math.ceil((area.y1 - area.y0) / cs), ok = new Uint8Array(nx * ny), blk = new Uint8Array(nx * ny);
  let total = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = gx0 + (i + 0.5) * cs, y = gy0 + (j + 0.5) * cs; if (x < area.x0 + 22 || x > area.x1 - 22 || y < area.y0 + 22 || y > area.y1 - 22) { blk[j * nx + i] = 1; continue; }
    let b = 0; for (const q of rects) if (inRect(x, y, 26, q)) { b = 1; break; } blk[j * nx + i] = b; if (!b) total++;
  }
  const cell = (x, y) => Math.floor((y - gy0) / cs) * nx + Math.floor((x - gx0) / cs), seeds = mouths.length ? mouths : [{ x: CX, y: CY }];
  const q = []; let cnt = 0, allOk = true;
  for (const s of seeds) { const k = cell(s.x, s.y); if (blk[k]) { allOk = false; continue; } if (!ok[k]) { ok[k] = 1; q.push(k); cnt++; } }
  while (q.length) { const k = q.pop(), i = k % nx, j = (k - i) / nx; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, c2 = j + dj; if (a < 0 || c2 < 0 || a >= nx || c2 >= ny) continue; const kk = c2 * nx + a; if (blk[kk] || ok[kk]) continue; ok[kk] = 1; cnt++; q.push(kk); } }
  for (const s of seeds) if (!ok[cell(s.x, s.y)]) allOk = false;
  return { cs, gx0, gy0, nx, ny, ok, good: allOk && cnt >= total * 0.97 };
}
const RUINS = [   // Deckungs-Formen: [dx, dy, w, h]
  [[0, 0, 170, 34], [0, 34, 34, 70], [136, 34, 34, 70]],
  [[0, 0, 34, 170], [34, 0, 70, 34], [34, 136, 70, 34]],
  [[0, 0, 150, 34], [0, 34, 34, 90]],
  [[0, 90, 150, 34], [116, 0, 34, 90]],
  [[0, 0, 60, 60], [100, 0, 60, 60], [50, 100, 60, 60]]
];
function genLayout(rm) {
  const rg = hashRng(rm.seed ^ 0x5bd1e995), R = (a, c) => a + rg() * (c - a), RI = (a, c) => Math.floor(R(a, c + 1)), PK = a => a[Math.floor(rg() * a.length)];
  const w = rm.aw, h = rm.ah, area = { x0: CX - w / 2, y0: CY - h / 2, x1: CX + w / 2, y1: CY + h / 2 }, b = BIOMES[rm.biome], fight = FIGHT[rm.type] === 1;
  const mouths = []; for (let d = 0; d < 4; d++) if (rm.links[d] >= 0) { const p = d === 0 ? { x: CX, y: area.y0 } : d === 1 ? { x: area.x1, y: CY } : d === 2 ? { x: CX, y: area.y1 } : { x: area.x0, y: CY }; mouths.push({ x: p.x - DIRS[d].dx * 90, y: p.y - DIRS[d].dy * 90 }); }
  const kinds = rm.type === 'boss' ? (rm.biome < 2 ? [['bosscover', 70], ['open', 30]] : [['bosscover', 40], ['open', 60]]) : fight ? [['open', 9], ['pillars', 22], ['ring', 12], ['walls', 25], ['ruins', 24]] : [['none', 78], ['deco', 22]];
  let rects = [], reach = null;
  for (let att = 0; att < 12; att++) {
    rects = []; const kind = att >= 9 ? 'open' : wpickR(kinds, rg), put = (q, m) => { if (layoutFits(q, rects, mouths, area, m === undefined ? 110 : m)) { rects.push(q); return true; } return false; };
    const box = (x, y, bw, bh) => ({ x: CX + x, y: CY + y, w: bw, h: bh });
    if (kind === 'pillars') { const gap = R(250, 330), s = R(48, 64), nx = Math.max(2, Math.floor((w - 280) / gap)), ny = Math.max(2, Math.floor((h - 280) / gap)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (rg() < 0.3) continue; const x = (i - (nx - 1) / 2) * gap + R(-14, 14), y = (j - (ny - 1) / 2) * gap + R(-14, 14); put(box(x - s / 2, y - s / 2, s, s), 60); } }
    else if (kind === 'ring') { const n = RI(7, 11), rx = Math.min(w * 0.3, 360), ry = Math.min(h * 0.3, 250), s = R(50, 60), a0 = R(0, TAU), skip = RI(0, n - 1), skip2 = (skip + Math.floor(n / 2)) % n; for (let k = 0; k < n; k++) { if (k === skip || k === skip2) continue; const a = a0 + k * TAU / n; put(box(Math.cos(a) * rx - s / 2, Math.sin(a) * ry - s / 2, s, s), 40); } }
    else if (kind === 'walls') { const n = RI(3, 4 + Math.floor(w * h / 0.9e6)); for (let k = 0; k < n; k++) for (let t = 0; t < 40; t++) { const hz = rg() < 0.5, len = R(140, 320), x = R(area.x0 + 120, area.x1 - 120 - len), y = R(area.y0 + 120, area.y1 - 120 - len); if (put(hz ? { x, y, w: len, h: 36 } : { x, y, w: 36, h: len }, 130)) break; } }
    else if (kind === 'ruins') { const n = RI(3, 4 + (rm.size === 'L' ? 3 : rm.size === 'M' ? 1 : 0)); for (let k = 0; k < n; k++) for (let t = 0; t < 40; t++) { const sh = PK(RUINS), bw = Math.max(...sh.map(p => p[0] + p[2])), bh = Math.max(...sh.map(p => p[1] + p[3])), x = R(area.x0 + 120, area.x1 - 120 - bw), y = R(area.y0 + 120, area.y1 - 120 - bh); if (layoutFits({ x, y, w: bw, h: bh }, rects, mouths, area, 130)) { for (const p of sh) rects.push({ x: x + p[0], y: y + p[1], w: p[2], h: p[3] }); break; } } }
    else if (kind === 'bosscover') { const s = 58; for (const p of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28], [-0.12, -0.36], [0.12, 0.36]]) put(box(p[0] * w - s / 2, p[1] * h - s / 2, s, s), 20); }
    else if (kind === 'deco') { for (let k = 0; k < RI(2, 4); k++) { const s = R(46, 60), sx = rg() < 0.5 ? -1 : 1, sy = rg() < 0.5 ? -1 : 1; put(box(sx * (w / 2 - 190) - s / 2, sy * (h / 2 - 170) - s / 2 + R(-20, 20), s, s), 60); } }
    reach = reachGrid(rects, mouths, area); if (reach.good) break;
  }
  if (!reach.good) { rects = []; reach = reachGrid(rects, mouths, area); }
  const haz = [];
  if (fight && rm.type !== 'boss') {
    const n = RI(0, 1 + (rm.biome > 0 ? 1 : 0)) + (rm.size === 'L' ? 1 : 0);
    for (let k = 0; k < n; k++) for (let t = 0; t < 24; t++) {
      const r = R(55, 90), x = R(area.x0 + 170, area.x1 - 170), y = R(area.y0 + 170, area.y1 - 170);
      if (rects.some(q => inRect(x, y, r + 34, q)) || haz.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 30) || mouths.some(m => Math.hypot(m.x - x, m.y - y) < r + 170) || Math.hypot(x - CX, y - CY) < r + 170) continue;
      haz.push({ x, y, r, kind: b.haz }); break;
    }
  }
  rm.layout = { rects, haz }; rm.reach = reach;
}
function wpickR(items, rg) { let tot = 0; for (const i of items) tot += i[1]; let r = rg() * tot; for (const i of items) { r -= i[1]; if (r <= 0) return i[0]; } return items[items.length - 1][0]; }
function buildRoom(rm) {
  if (!rm.layout) genLayout(rm);
  G.rects = rm.layout.rects.map(q => Object.assign({}, q)); G.haz = rm.layout.haz.map(q => Object.assign({}, q)); G.reach = rm.reach;
}
function reachable(x, y) { const g = G.reach; if (!g) return true; const i = Math.floor((x - g.gx0) / g.cs), j = Math.floor((y - g.gy0) / g.cs); if (i < 0 || j < 0 || i >= g.nx || j >= g.ny) return false; return g.ok[j * g.nx + i] === 1; }
function spawnPoint() {
  const P = G.P;
  for (let t = 0; t < 120; t++) {
    const x = rr(AR.x0 + 70, AR.x1 - 70), y = rr(AR.y0 + 70, AR.y1 - 70), d = Math.hypot(x - P.x, y - P.y);
    if (d < (t < 60 ? 320 : 220) || (t < 60 && d > 780)) continue; if (!reachable(x, y)) continue; if (G.rects.some(q => inRect(x, y, 36, q))) continue;
    if (G.spawnQ.some(s => Math.hypot(s.x - x, s.y - y) < 54) || G.enemies.some(e => Math.hypot(e.x - x, e.y - y) < 54)) continue;
    return { x, y };
  }
  return { x: CX + rr(-200, 200), y: CY + rr(-150, 150) };
}
function bossSpawnPos() {
  const rm = G.room; let s = 0; for (let d = 0; d < 4; d++) if (rm.links[d] >= 0) s = d;
  return { x: CX - DIRS[s].dx * rm.aw * 0.1, y: CY - DIRS[s].dy * rm.ah * 0.1 };
}

/* ---------- Türen ---------- */
function doorInfo(to) {
  if (to.type === 'boss') return { label: 'Bossraum', ic: 'boss', sub: BOSSES[BIOMES[to.biome].boss].n.split(',')[0], boss: true };
  if (!(to.visited || to.known)) return { label: 'Unerforscht', ic: null, sub: 'Was liegt dahinter?', unk: true };
  const M = { start: ['Eingang', 'rast'], combat: ['Kampf', 'kampf'], elite: ['Elite', 'elite'], shop: ['Händler', 'haendler'], forge: ['Schmiede', 'schmiede'], altar: ['Altar', 'altar'], event: ['Schrein', 'schrein'], rest: ['Rastplatz', 'rast'] }[to.type];
  let sub = ''; if (to.cleared && FIGHT[to.type]) sub = 'erledigt'; else if (to.type === 'combat') sub = RW_LABEL[to.reward] || 'Gefecht'; else if (to.type === 'elite') sub = 'Karte+'; else if (to.type === 'rest') sub = 'Heilen oder Schmieden';
  return { label: M[0], ic: M[1], sub, rw: to.type === 'combat' && !to.cleared && RW_ICON[to.reward] ? RW_ICON[to.reward] : null };
}
function buildDoors(rm) {
  G.doors = []; for (let d = 0; d < 4; d++) if (rm.links[d] >= 0) { const to = G.floor.rooms[rm.links[d]], p = doorPos(d); G.doors.push(Object.assign({ side: d, x: p.x, y: p.y, to }, doorInfo(to))); }
}
function refreshDoors() { for (const d of G.doors) Object.assign(d, doorInfo(d.to)); }
function doorHit(P, d) {
  const al = d.side % 2 === 0 ? Math.abs(P.x - d.x) : Math.abs(P.y - d.y), dw = d.side === 0 ? P.y - AR.y0 : d.side === 2 ? AR.y1 - P.y : d.side === 1 ? AR.x1 - P.x : P.x - AR.x0;
  return al < 52 && dw < 34;
}

/* ---------- Betreten, Etagenwechsel ---------- */
function markCounted(rm) { if (!rm.counted) { rm.counted = true; G.run.stats.rooms++; } }
function startFloor(b, first) {
  const F = genFloor(b), st = F.rooms[F.start], R = G.run;
  G.floorNo = b; if (b > 0) R.pot = Math.max(R.pot, G.P.st.potMax);
  enterRoom(st, undefined, first);
  G.banner = { t: 3.2, title: BIOMES[b].n, sub: 'Etage ' + (b + 1) + ' von 4  |  Finde den Bossraum', col: BIOMES[b].acc };
}
function enterRoom(rm, from, first) {
  const R = G.run, P = G.P, F = G.floor; if (!first) R.hp = P.hp;
  resetRoomState(); G.room = rm; rm.visited = true; rm.seen = true;
  for (const l of rm.links) if (l >= 0) { const n = F.rooms[l]; n.seen = true; if (n.type === 'boss') n.bossSeen = true; }
  setArena(rm.aw, rm.ah); roomScale();
  let px = CX, py = CY; if (from !== undefined) { const p = doorPos(from); px = p.x - DIRS[from].dx * 70; py = p.y - DIRS[from].dy * 70; }
  P.x = px; P.y = py; P.vx = P.vy = P.kbx = P.kby = 0; P.dash = null; P.leap = null; P.roll = 0; P.iframes = 1.2; P.z = 0; P.slowT = 0; P.stunT = 0; P.rootT = 0; P.burnT = 0; P.decayT = 0; P.shield = 0; P.buffs = []; P.ambushT = 0;
  P.rollCh = P.st.rollCh; G.input.fire = false; P.laser = null; for (const a of G.allies) { a.x = P.x + rr(-50, 50); a.y = P.y + rr(-50, 30); }
  buildRoom(rm); buildDoors(rm); G.cleared = !!rm.cleared;
  if (rm.cleared) {
    G.rewards = rm.rewards || []; rm.rewards = G.rewards;
    if (rm.type === 'boss') G.portal = { x: CX, y: CY + 130, t: 0 };
    if (['shop', 'forge', 'altar', 'event', 'rest'].includes(rm.type)) setupNpc(rm);
  } else if (rm.type === 'combat' || rm.type === 'elite') startWaves(rm);
  else if (rm.type === 'boss') { G.bossPending = true; later(0.8, () => { G.bossPending = false; spawnBoss(BIOMES[rm.biome].boss); }); }
  else if (rm.type === 'start') { rm.cleared = true; G.cleared = true; }
  else { rm.cleared = true; G.cleared = true; markCounted(rm); setupNpc(rm); if (!rm.npcOpened) { rm.npcOpened = true; later(0.6, () => npcOpen()); } }
  camSnap(); G.ev('room', rm);
}
function nextFloor() {
  const rm = G.room; if (rm.biome >= 3) { endRun(true); return; }
  startFloor(rm.biome + 1, false);
}

/* ---------- Kamera ---------- */
function camZoom() { const z = { near: 1.5, norm: 1.3, far: 1.12 }[G.settings.cam || 'norm'] || 1.3; return z * ((G.room && G.room.zoomMul) || 1); }
function camTarget() {
  const P = G.P, I = G.input, cm = G.cam, z = cm.z, vw = W / z, vh = H / z, pad = 120;
  const tx = P.x + clamp((I.tx - P.x) * 0.15, -110, 110), ty = P.y + clamp((I.ty - P.y) * 0.15, -80, 80) + 26 / z;
  const mnx = AR.x0 - pad + vw / 2, mxx = AR.x1 + pad - vw / 2, mny = AR.y0 - pad + vh / 2, mxy = AR.y1 + pad - vh / 2;
  return { x: mnx > mxx ? CX : clamp(tx, mnx, mxx), y: mny > mxy ? CY : clamp(ty, mny, mxy) };
}
function camSnap() { const cm = G.cam; if (!G.P) return; cm.z = camZoom(); const t = camTarget(); cm.x = t.x; cm.y = t.y; }
function updateCam(dt) {
  const cm = G.cam; if (!G.P || !G.room) return; cm.z += (camZoom() - cm.z) * Math.min(1, dt * 6);
  const t = camTarget(), k = Math.min(1, dt * 9); cm.x += (t.x - cm.x) * k; cm.y += (t.y - cm.y) * k;
}
function updateAim() { const I = G.input, cm = G.cam; if (G.manual || G.touch || I.sx === undefined) return; I.tx = cm.x + (I.sx - W / 2) / cm.z; I.ty = cm.y + (I.sy - H / 2) / cm.z; }
function w2s(x, y) { const cm = G.cam; return { x: (x - cm.x) * cm.z + W / 2, y: (y - cm.y) * cm.z + H / 2 }; }

/* ---------- Karte ---------- */
function mapState(r) { const F = G.floor; return r === G.room ? 'here' : r.visited ? 'visited' : (r.known || F.mapped) ? 'known' : r.bossSeen ? 'boss' : r.seen ? 'seen' : null; }
