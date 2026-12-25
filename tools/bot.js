/* Test-Bot: spielt das Spiel headless (wird per addScriptTag in die Seite geladen)
   Neu: Sonderkarten Q/E/F, Angriffsarten (melee/proj/ground/shadow), Etagenkarte mit Erkunden und Wegfindung */
const BOT = { seen: new WeakMap(), skill: 0.9, explore: 0.8, orbit: 1, orbitT: 0, rec: null, log: [], nav: null, navKey: '', navT: 0, goal: null };
const CVAL = { klinge: 3, herz: 2.5, tempo: 3, auge: 2.5, schild: 2, stiefel: 1.5, trank: 1.5, flamme: 3, welle: 2.5, blitz: 2.5, fels: 2.5, tornado: 2, eispfeil: 2.5, eiskristall: 2.5, faecher: 2.5, kette: 2.5, entladung: 2, funke: 1.5, wirbel: 1.5, wurzel: 1.5, gezeiten: 2, stoppuhr: 2, karten: 1, ring: 2, horn: 2.5, mensch: 2.5, netz: 1.5, totenkopf: 2, verfall: 2.5, hammer: 2, flammenspur: 2 };
// Sonderkarten: wie der Bot sie einsetzt. aoe/tgt: Gegner näher als r; buff: Gegner in der Nähe; heal: Leben niedrig; def: Leben niedrig und Gefahr
const SPU = { feuerball: ['tgt', 420], heilquelle: ['heal', 0.7], schildwall: ['def', 0.75], frost: ['aoe', 190], druckwelle: ['aoe', 170], stromstoss: ['aoe', 270], barrikade: ['def', 0.8], blutsauger: ['buff', 400], goettertempo: ['tgt', 280], rasant: ['buff', 400], eiskette: ['def', 0.85], strudel: ['tgt', 330],
  luftstoss: ['aoe', 200], wutentbrannt: ['aoe', 190], erdbeben: ['aoe', 200], schockdart: ['tgt', 480], blizzard: ['buff', 500], waldstrafe: ['aoe', 240], verfall: ['souls', 8], entladung: ['aoe', 180], axtbeben: ['aoe', 260], ruf: ['buff', 450], tornado: ['tgt', 300], wind: ['def', 0.8], blitzleiter: ['tgt', 260], muddy: ['buff', 450], allin: ['buff', 450], kiel: ['tgt', 440] };
function cardScore(id, tier) { const R = G.run, hero = R.hero; let s = (CVAL[id] || 2) * tier; if (R.cards[id]) s += 3 + Math.min(3, R.cards[id]) * 0.5; if (CARDS[id].el === hero.el) s += 1.5; const same = Object.keys(R.cards).filter(x => CARDS[x].el === CARDS[id].el).length; s += same * 0.6; return s; }
function spScore(id, lv) { const R = G.run, d = SPECIALS[id]; let s = 3 + (lv > 1 ? 1.5 : 0); if (d.el === heroEl()) s += 1.2; if ([0, 2].some(i => R.sp[i] && R.sp[i].id === id)) s += 3; const t = (SPU[id] || ['buff'])[0]; if (t === 'aoe' || t === 'tgt') s += 1; return s; }
function weakest() { const R = G.run; let best = null, bs = 1e9; for (const id of R.order) { const s = cardScore(id, R.cards[id]) - 3 - 0.5 * R.cards[id]; if (s < bs) { bs = s; best = id; } } return best; }
function weakSlot(newId) { const R = G.run; let best = 0, bs = 1e9; for (const i of [0, 2]) { const sl = R.sp[i]; const s = sl ? spScore(sl.id, sl.lv) : -1; if (s < bs) { bs = s; best = i; } } return best; }
function seen(o) { let v = BOT.seen.get(o); if (v === undefined) { v = Math.random() < BOT.skill; BOT.seen.set(o, v); } return v; }
function botModal() {
  const m = G.modal, R = G.run, P = G.P; if (!m) return;
  if (['shop', 'forge', 'altar', 'event', 'rest'].includes(m.kind) && G.room) G.room.botDone = true;
  if (m.kind === 'cards') {
    if (m.swap) { cardSwap(weakest()); return; }
    let bi = 0, bs = -1; m.offers.forEach((o, i) => { const s = cardScore(o.id, o.tier); if (s > bs) { bs = s; bi = i; } }); cardPick(bi);
    if (G.modal && G.modal.swap) cardSwap(weakest());
  } else if (m.kind === 'special') {
    if (m.swap) { specialSwap(weakSlot(m.swap.id)); return; }
    let bi = 0, bs = -1; m.offers.forEach((o, i) => { const s = spScore(o.id, o.lv); if (s > bs) { bs = s; bi = i; } }); specialPick(bi);
    if (G.modal && G.modal.kind === 'special' && G.modal.swap) { const w = weakSlot(), cur = R.sp[w]; const o = G.modal.swap; if (cur && spScore(cur.id, cur.lv) > spScore(o.id, o.lv) + 0.5) specialSkip(); else specialSwap(w); }
  } else if (m.kind === 'shop') {
    if (m.swap) { cardSwap(weakest()); return; } if (m.sswap) { specialSwap(weakSlot()); return; }
    for (let guard = 0; guard < 14; guard++) {
      const mm = G.modal; if (!mm || mm.kind !== 'shop') break; if (mm.swap) { cardSwap(weakest()); continue; } if (mm.sswap) { specialSwap(weakSlot()); continue; }
      const hpf = P.hp / P.st.maxHp; let act = -1, bv = 0;
      mm.stock.forEach((it, i) => { if (it.sold || R.gold < it.price) return; let v = 0; if (it.k === 'heal') v = hpf < 0.6 ? 6 : 0; else if (it.k === 'potion') v = R.pot < P.st.potMax ? 4 : 0; else if (it.k === 'maxhp') v = 3.5; else if (it.k === 'map') v = BOT.explore > 0.5 && !G.floor.mapped ? 2 : 0; else if (it.k === 'special') v = (spScore(it.id, it.lv) - 2) / (it.price / 80); else v = cardScore(it.id, it.tier) / (it.price / 80); if (v > bv) { bv = v; act = i; } });
      if (act < 0) break; const before = R.gold; shopBuy(act); if (G.modal && (G.modal.swap || G.modal.sswap)) continue; if (R.gold === before) break;
    }
    closeModal();
  } else if (m.kind === 'forge') {
    for (let g = 0; g < 10; g++) {
      let best = null, bs = -1; for (const id of R.order) { const t = R.cards[id]; if (t >= 3) continue; const c = Math.round(UP_COST[t - 1] * R.mod.shopM); if (R.gold < c) continue; const s = CVAL[id] || 2; if (s > bs) { bs = s; best = id; } }
      let sp = -1; for (const i of [0, 1, 2]) { const sl = R.sp[i]; if (sl && sl.lv < 2 && R.gold >= Math.round(130 * R.mod.shopM) && (i === 1 || true)) { sp = i; break; } }
      if (sp >= 0 && (bs < 2.5 || !best)) { forgeSpecial(sp); continue; } if (!best) break; forgeUp(best);
    }
    closeModal();
  } else if (m.kind === 'rest') {
    if (P.hp < P.st.maxHp * 0.7 || !R.order.some(id => R.cards[id] < 3)) restHeal(); else { let best = null, bs = -1; for (const id of R.order) { if (R.cards[id] >= 3) continue; const s = CVAL[id] || 2; if (s > bs) { bs = s; best = id; } } restForge(best); }
  } else if (m.kind === 'altar') {
    const pref = ['opfer', 'hexe', 'blut', 'rausch', 'elem', 'stein', 'glas', 'geiz']; let bi = 0, bp = 99; m.pacts.forEach((p, i) => { const k = pref.indexOf(p.id); if (k < bp) { bp = k; bi = i; } }); altarPick(bi);
  } else if (m.kind === 'event') {
    if (m.res === null) { const ev = EVENTS[m.ev]; let ch = -1; ev.ch.forEach((c, i) => { if (ch >= 0) return; if (/setzen|Alles|Münze/.test(c.l)) return; if (c.ok && !c.ok(R)) return; if (/Weitergehen|Ignorieren|Gehen|Zerschlagen/.test(c.l)) return; ch = i; }); if (ch < 0) ch = ev.ch.length - 1; eventChoose(ch); }
    else closeModal();
  } else if (m.kind === 'pause') { resumeGame(); }
  else if (m.kind === 'end') { /* fertig */ }
}
function nearestAlive() { let b = null, bs = 1e9, bd = 1e9; for (const e of G.enemies) { if (e.dead || e.spawn > 0) continue; const d = Math.hypot(e.x - G.P.x, e.y - G.P.y), sc = d * (e.ai === 'summon' ? 0.3 : 1); if (sc < bs) { bs = sc; bd = d; b = e; } } return b ? { e: b, d: bd } : null; }

/* ---------- Wegfindung (grobes Raster) ---------- */
function navBuild(tx, ty) {
  const cs = 40, x0 = AR.x0, y0 = AR.y0, nx = Math.ceil((AR.x1 - AR.x0) / cs), ny = Math.ceil((AR.y1 - AR.y0) / cs), blk = new Uint8Array(nx * ny), dist = new Int16Array(nx * ny).fill(-1);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cs, y = y0 + (j + 0.5) * cs; for (const q of G.rects) if (inRect(x, y, 26, q)) { blk[j * nx + i] = 1; break; } }
  const ci = clamp(Math.floor((tx - x0) / cs), 0, nx - 1), cj = clamp(Math.floor((ty - y0) / cs), 0, ny - 1), k0 = cj * nx + ci; blk[k0] = 0; dist[k0] = 0; const q = [k0]; let h = 0;
  if (blk0(blk, nx, ny, ci, cj)) { /* Ziel liegt dicht an einem Hindernis: freie Nachbarzellen als Startpunkte */ for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { const a2 = ci + di, b2 = cj + dj; if (a2 < 0 || b2 < 0 || a2 >= nx || b2 >= ny) continue; const kk = b2 * nx + a2; if (!blk[kk] && dist[kk] < 0) { dist[kk] = 1; q.push(kk); } } }
  while (h < q.length) { const k = q[h++], i = k % nx, j = (k - i) / nx; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const kk = b * nx + a; if (blk[kk] || dist[kk] >= 0) continue; if (di && dj && (blk[j * nx + a] || blk[b * nx + i])) continue; dist[kk] = dist[k] + 1; q.push(kk); } }
  return { cs, x0, y0, nx, ny, dist, blk };
}
function blk0(blk, nx, ny, ci, cj) { for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= nx || b >= ny || blk[b * nx + a]) return true; } return false; }
function navDir(F, px, py, tx, ty) {
  const i = clamp(Math.floor((px - F.x0) / F.cs), 0, F.nx - 1), j = clamp(Math.floor((py - F.y0) / F.cs), 0, F.ny - 1), here = F.dist[j * F.nx + i];
  if (here < 0) { const d = Math.hypot(tx - px, ty - py) || 1; return [(tx - px) / d, (ty - py) / d]; }
  let best = here, bx = tx - px, by = ty - py;
  for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= F.nx || b >= F.ny) continue; const dd = F.dist[b * F.nx + a]; if (dd >= 0 && dd < best) { best = dd; bx = F.x0 + (a + 0.5) * F.cs - px; by = F.y0 + (b + 0.5) * F.cs - py; } }
  const l = Math.hypot(bx, by) || 1; return [bx / l, by / l];
}
function segBlocked(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 24); for (let k = 1; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; for (const q of G.rects) if (inRect(x, y, 16, q)) return true; } return false; }
function navTo(tx, ty) {
  const key = Math.round(tx) + ',' + Math.round(ty) + ',' + G.rects.length + ',' + (G.room ? G.room.id : 0) + ',' + G.floorNo;
  BOT.navT--; if (!BOT.nav || BOT.navKey !== key || BOT.navT <= 0) { BOT.nav = navBuild(tx, ty); BOT.navKey = key; BOT.navT = 60; }
  return navDir(BOT.nav, G.P.x, G.P.y, tx, ty);
}

/* ---------- Erkunden ---------- */
function roomPath(from, to) {   // Zimmer-Graph: erste Tür-Seite auf dem kürzesten Weg
  const F = G.floor, prev = {}, q = [from.id]; prev[from.id] = -2;
  while (q.length) { const id = q.shift(); if (id === to.id) break; const r = F.rooms[id]; for (let d = 0; d < 4; d++) { const l = r.links[d]; if (l >= 0 && prev[l] === undefined) { prev[l] = id; q.push(l); } } }
  if (prev[to.id] === undefined) return null; let id = to.id; while (prev[id] !== from.id) id = prev[id]; return id;
}
function pickRoomGoal() {
  const F = G.floor, cur = G.room, P = G.P, rooms = F.rooms, boss = rooms[F.boss];
  const visitable = rooms.filter(r => r.type !== 'boss'), vis = visitable.filter(r => r.visited).length, need = Math.ceil(visitable.length * BOT.explore);
  const hurt = P.hp < P.st.maxHp * 0.4 && G.run.pot === 0;
  const candidates = rooms.filter(r => !r.visited && r.type !== 'boss' && r.seen);
  if ((vis >= need || !candidates.length) && boss.bossSeen) return boss;
  if (!candidates.length) { const un = rooms.filter(r => !r.visited); return un.length ? un[0] : boss; }
  let best = null, bd = 1e9; for (const r of candidates) { let d = 0, id = r.id; const dist = (() => { const prev = {}, q = [cur.id]; prev[cur.id] = 0; let n = 0; while (q.length) { const x = q.shift(); if (x === r.id) return prev[x]; for (const l of rooms[x].links) if (l >= 0 && prev[l] === undefined) { prev[l] = prev[x] + 1; q.push(l); } } return 99; })(); const sc = dist - (hurt && (r.type === 'rest' || r.type === 'shop') ? 3 : 0) + Math.random() * 0.1; if (sc < bd) { bd = sc; best = r; } }
  return best;
}
function botNavGoal() {   // Ziel-Position im geräumten Raum
  const P = G.P, rm = G.room;
  if (G.rewards.length) return { x: G.rewards[0].x, y: G.rewards[0].y, why: 'reward' };
  if (G.pick.length) return { x: G.pick[0].x, y: G.pick[0].y, why: 'pick' };
  if (G.npc && !G.npc.done && rm.cleared && !rm.botDone) return { x: G.npc.x, y: G.npc.y + 20, why: 'npc' };
  if (G.portal) return { x: G.portal.x, y: G.portal.y, why: 'portal' };
  if (!BOT.goal || BOT.goal.done || BOT.goal.floor !== G.floorNo || BOT.goal.room === rm) { const r = pickRoomGoal(); BOT.goal = { room: r, floor: G.floorNo, done: false }; }
  const target = BOT.goal.room, nextId = roomPath(rm, target); if (nextId === null) { BOT.goal = null; return null; }
  const d = G.doors.find(dd => dd.to.id === nextId); if (!d) return null;
  return { x: d.x - DIRS[d.side].dx * 24, y: d.y - DIRS[d.side].dy * 24, why: 'door' };
}

function botStep() {
  const P = G.P, I = G.input, R = G.run, S = BOT.skill; I.roll = false; I.skill = [false, false, false]; I.pot = false;
  if (G.modal) { botModal(); return; }
  if (G.mode !== 'play' || G.paused || P.dead) { I.fire = false; return; }
  BOT.orbitT -= 1 / 60; if (BOT.orbitT <= 0) { BOT.orbit = Math.random() < 0.5 ? 1 : -1; BOT.orbitT = 1.2 + Math.random() * 1.5; }
  let mx = 0, my = 0; const near = nearestAlive(), w = P.w, melee = w.kind === 'melee', ground = w.kind === 'ground';
  const alive = G.enemies.filter(e => !e.dead && e.spawn <= 0);
  if (near) {
    const e = near.e, d = near.d, a = Math.atan2(e.y - P.y, e.x - P.x), want = melee ? (w.range * 0.55 + e.r) : ground ? 200 : 270, k = clamp((d - want) / 90, -1, 1);
    if (segBlocked(P.x, P.y, e.x, e.y)) { const nd = navTo(e.x, e.y); mx += nd[0] * 1.1; my += nd[1] * 1.1; }
    else { mx += Math.cos(a) * k; my += Math.sin(a) * k; mx += Math.cos(a + PI / 2) * 0.55 * BOT.orbit; my += Math.sin(a + PI / 2) * 0.55 * BOT.orbit; }
    I.tx = e.x; I.ty = e.y; I.fire = melee ? d < w.range + e.r + 25 : d < (ground ? 360 : 760);
    for (const o of alive) { if (o === e) continue; const dd = Math.hypot(o.x - P.x, o.y - P.y); if (dd < 90) { mx -= (o.x - P.x) / dd * 0.8; my -= (o.y - P.y) / dd * 0.8; } }
  } else I.fire = false;
  // Geschosse ausweichen
  let danger = 0;
  for (const b of G.eb) {
    const rx = b.x - P.x, ry = b.y - P.y, rd = Math.hypot(rx, ry); if (rd > 190) continue; const vx = b.vx, vy = b.vy, vv = vx * vx + vy * vy || 1, tt = -(rx * vx + ry * vy) / vv; if (tt < 0 || tt > 0.6) continue;
    const cx = rx + vx * tt, cy = ry + vy * tt, cd = Math.hypot(cx, cy); if (cd > b.r + 24) continue; if (!seen(b)) continue;
    const sp = Math.hypot(vx, vy), nx = -vy / sp, ny = vx / sp, sgn = (cx * nx + cy * ny) > 0 ? 1 : -1; mx += nx * sgn * -1 * 1.6; my += ny * sgn * -1 * 1.6; danger = Math.max(danger, 1 - tt / 0.6);
    if (tt < 0.16 && P.rollCh > 0 && P.iframes <= 0 && Math.random() < 0.8) { I.roll = true; }
  }
  // Telegraphe
  for (const t of G.tel) {
    if (t.side !== 'e') continue; if (!seen(t)) continue; let inside = false, ox = 0, oy = 0;
    if (t.sh === 'c') { const dx = P.x - t.x, dy = P.y - t.y, d = Math.hypot(dx, dy) || 1; if (d < t.r + 38) { inside = true; ox = dx / d; oy = dy / d; } }
    else { const dx = P.x - t.x, dy = P.y - t.y, c = Math.cos(t.a), s = Math.sin(t.a), lx = dx * c + dy * s, ly = -dx * s + dy * c; if (lx > -30 && lx < t.len + 30 && Math.abs(ly) < t.w / 2 + 38) { inside = true; const sg = ly >= 0 ? 1 : -1; ox = -s * sg; oy = c * sg; } }
    if (inside) { mx += ox * 2.2; my += oy * 2.2; danger = Math.max(danger, 0.6); if (t.t < 0.25 && P.rollCh > 0 && P.iframes <= 0 && Math.random() < 0.6) { I.roll = true; } }
  }
  for (const z of G.zones) { if (z.side !== 'e') continue; const dx = P.x - z.x, dy = P.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + 30) { mx += dx / d * 1.4; my += dy / d * 1.4; } }
  for (const hz of G.haz) { if (hz.kind === 'ice' || hz.kind === 'water') continue; const dx = P.x - hz.x, dy = P.y - hz.y, d = Math.hypot(dx, dy) || 1; if (d < hz.r + 35) { mx += dx / d * 1.2; my += dy / d * 1.2; } }
  // Wände
  if (P.x < AR.x0 + 70) mx += 1; if (P.x > AR.x1 - 70) mx -= 1; if (P.y < AR.y0 + 70) my += 1; if (P.y > AR.y1 - 70) my -= 1;
  // Ziele außerhalb von Kämpfen
  BOT.why = '';
  if (!near && !G.spawnQ.length && !G.wave.list.length && !isLocked()) {
    const g = botNavGoal(); if (g) { BOT.why = g.why; const nd = navTo(g.x, g.y); mx += nd[0] * 1.6; my += nd[1] * 1.6; }
  } else if (!near && (G.spawnQ.length || G.wave.list.length)) { const dx = CX - P.x, dy = CY - P.y, d = Math.hypot(dx, dy) || 1; if (d > 140) { mx += dx / d * 0.7; my += dy / d * 0.7; } }
  BOT.pt = (BOT.pt || 0) + 1; if (BOT.pt % 30 === 0) { const mv = BOT.lp ? Math.hypot(P.x - BOT.lp[0], P.y - BOT.lp[1]) : 99; if (mv < 6 && Math.hypot(mx, my) > 0.5 && (!near || near.d > 160)) BOT.un = 50; BOT.lp = [P.x, P.y]; }
  if (BOT.un > 0) { BOT.un--; const a = Math.atan2(my, mx) + BOT.orbit * PI / 2; mx = Math.cos(a); my = Math.sin(a); }
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; } I.mx = mx; I.my = my;
  // Sonderkarten
  if (near) {
    const d = near.d, n = alive.filter(e => Math.hypot(e.x - P.x, e.y - P.y) < 260).length, hpf = P.hp / P.st.maxHp;
    for (let i = 0; i < 3; i++) {
      const sl = R.sp[i]; if (!sl || P.sc[i] > 0) continue; const u = SPU[sl.id] || ['buff', 450]; let use = false;
      switch (u[0]) {
        case 'aoe': use = d < u[1] || n >= 3 && d < u[1] + 90; break; case 'tgt': use = d < u[1]; break; case 'buff': use = d < u[1] && (n >= 1 || near.e.boss); break;
        case 'heal': use = hpf < u[1]; break; case 'def': use = hpf < u[1] && (danger > 0 || n >= 2); break; case 'souls': use = (P.souls || 0) >= u[1] && d < 420; break;
      }
      if (use && (sl.id === 'allin' || sl.id === 'muddy' || sl.id === 'ruf') && !(G.boss || alive.length >= 3 || near.e.elite)) use = false;
      if (use) I.skill[i] = true;
    }
  }
  if (P.hp < P.st.maxHp * 0.42 && R.pot > 0) I.pot = true;
}
function botRecord() {
  const R = G.run, rm = G.room; if (!rm) return; const key = rm.biome + ':' + rm.id + ':' + rm.type;
  if (!BOT.rec || BOT.rec.key !== key) {
    if (BOT.rec) { BOT.rec.hpOut = G.P.hp; BOT.rec.takenOut = R.stats.taken; BOT.rec.dmgOut = R.stats.dmg; BOT.rec.tEnd = R.stats.time; BOT.log.push(BOT.rec); }
    BOT.rec = { key, room: rm, biome: rm.biome, step: rm.step, type: rm.type, hpIn: G.P.hp, maxHp: G.P.st.maxHp, takenIn: R.stats.taken, dmgIn: R.stats.dmg, tIn: R.stats.time, cards: Object.keys(R.cards).length, bossT0: null };
  }
  if (G.boss && BOT.rec.bossT0 === null) BOT.rec.bossT0 = R.stats.time; if (BOT.rec && BOT.rec.bossT0 !== null && !G.boss && BOT.rec.bossT1 === undefined) BOT.rec.bossT1 = R.stats.time;
}
function simRun(heroId, heat, sd, maxSteps, skill, explore) {
  BOT.skill = skill === undefined ? 0.9 : skill; BOT.explore = explore === undefined ? 0.8 : explore; BOT.log = []; BOT.rec = null; BOT.goal = null; BOT.nav = null; G.manual = true;
  startRun(heroId, heat, sd); let steps = 0, errs0 = G.errs; const max = maxSteps || 60 * 60 * 45; let stuck = 0, lastKey = '';
  while (!G.over && steps < max) {
    botStep(); step(1 / 60); steps++; if (steps % 20 === 0) botRecord(); if (steps % 400 === 0) { try { render(); } catch (e) { return { error: 'render: ' + e.message + ' ' + (e.stack || '').split('\n')[1] }; } }
    if (steps % 900 === 0) { const key = (G.room ? G.floorNo + ':' + G.room.id : 'none') + ':' + G.enemies.length + ':' + G.rewards.length + (G.modal ? G.modal.kind : '') + (G.boss ? Math.round(G.boss.hp) : '') + Math.round(G.P.hp / 5) + ':' + Math.round(G.P.x / 20) + ',' + Math.round(G.P.y / 20); if (key === lastKey) { stuck++; if (stuck >= 3) return { error: 'stuck', hero: heroId, seed: sd, why: BOT.why, room: G.room && (G.room.type + ':' + G.room.size + ':' + G.room.id), floor: G.floorNo, locked: isLocked(), gerrs: G.errs - errs0, boss: G.boss ? [G.boss.dead, Math.round(G.boss.hp)] : null, bossPending: G.bossPending, gcleared: G.cleared, rmcleared: G.room && G.room.cleared, clearT: G.clearT, timers: G.timers.length, mode: G.mode, fade: G.fade.d, paused: G.paused, en: G.enemies.filter(e => !e.dead).slice(0, 3).map(e => [e.id, Math.round(e.x), Math.round(e.y), e.fly ? 'fly' : '', e.ai, e.spawn > 0 ? 'sp' : '', e.inv > 0 ? 'inv' : '', reachable(e.x, e.y) ? 'r' : 'unr']), area: [Math.round(AR.x0), Math.round(AR.y0), Math.round(AR.x1), Math.round(AR.y1)], enemies: G.enemies.length, spawnQ: G.spawnQ.length, wave: G.wave.list.length, rewards: G.rewards.length, modal: G.modal && G.modal.kind, pos: [Math.round(G.P.x), Math.round(G.P.y)], goal: BOT.goal && BOT.goal.room && BOT.goal.room.id }; } else stuck = 0; lastKey = key; }
  }
  botRecord(); if (BOT.rec) { BOT.rec.hpOut = G.P.hp; BOT.rec.takenOut = G.run.stats.taken; BOT.rec.dmgOut = G.run.stats.dmg; BOT.rec.tEnd = G.run.stats.time; BOT.log.push(BOT.rec); BOT.rec = null; }
  const R = G.run, o = G.over || { victory: false, ess: 0, stats: R.stats };
  const vis = G.floor ? G.floor.rooms.filter(r => r.visited).length : 0;
  return { hero: heroId, heat, seed: sd, win: !!o.victory, ended: !!G.over, steps, rooms: R.stats.rooms, floor: G.floorNo, stats: Object.assign({}, R.stats), errs: G.errs - errs0, cards: Object.assign({}, R.cards), sp: R.sp.map(s => s && s.id + s.lv), ess: o.ess,
    last: G.room ? G.floorNo + ':' + G.room.type : '', log: BOT.log.map(r => ({ biome: r.biome, step: r.step, type: r.type, hpIn: Math.round(r.hpIn), maxHp: r.maxHp, hpOut: Math.round(r.hpOut), taken: Math.round(r.takenOut - r.takenIn), dmg: Math.round(r.dmgOut - r.dmgIn), t: +(r.tEnd - r.tIn).toFixed(1), bossT: r.bossT0 !== null && r.bossT1 !== undefined ? +(r.bossT1 - r.bossT0).toFixed(1) : null })) };
}
function P0() { return G.P; }
