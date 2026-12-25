'use strict';
/* ============================================================
   Run: Räume, Wellen, Belohnungen, Karten, Händler, Events, Meta
   ============================================================ */
const RW_LABEL = { card: 'Karte', gold: 'Gold', heal: 'Heilung', hp: 'Max-Leben', special: 'Sonderkarte' };
const RW_ICON = { card: 'karten', gold: 'gold', heal: 'heilen', hp: 'herz', special: 'funke' };
function defaultMeta() { const lv = {}; META.forEach(m => lv[m.id] = 0); return { essence: 0, lv, heat: 0, runs: 0, wins: 0, kills: 0, bestRooms: 0, heroWins: {}, heroRuns: {}, bosses: 0 }; }
G.meta = defaultMeta();
function loadMeta(o) { const d = defaultMeta(); if (o && typeof o === 'object') { Object.assign(d, o); d.lv = Object.assign(defaultMeta().lv, o.lv || {}); } G.meta = d; }
function saveMeta() { if (G.saveMeta) G.saveMeta(); }

function resetRoomState() {
  G.enemies = []; G.pb = []; G.eb = []; G.tel = []; G.zones = []; G.fx = []; G.txt = []; G.pick = []; G.rects = []; G.haz = []; G.doors = []; G.timers = []; G.spawnQ = []; G.rewards = []; G.waves = [];
  G.npc = null; G.portal = null; G.boss = null; G.vortex = null; G.dark = 0; G.cleared = false; G.clearT = 0; G.wave = { list: [], t: 0, first: 0 }; G.bossPending = false;
}
function newRun(heroId, heat) {
  const h = HERO[heroId], M = G.meta;
  return {
    hero: h, heat: heat || 0, cards: {}, order: [], mod: newMod(), flatHp: 0, meta: Object.assign({}, M.lv), gold: 20 + M.lv.wohl * 20, pot: 1 + M.lv.traenke, hp: 9999, sp: [null, { id: h.sp, lv: 1 }, null], tmp: {}, jel: null,
    revive: M.lv.chance || 0, rerolls: M.lv.wissen || 0, slots: 8 + M.lv.taschen, stats: { kills: 0, dmg: 0, taken: 0, gold: 0, rooms: 0, skills: 0, time: 0, bosses: 0, dodges: 0 }, bossEss: 0
  };
}
function startRun(heroId, heat, sd) {
  seed(sd !== undefined ? sd : (Date.now() ^ (Math.random() * 1e9)) >>> 0); G.run = newRun(heroId, heat); G.mode = 'play'; G.paused = false; G.mapOpen = false; G.floor = null; G.modal = null; G.over = null; G.P = null; G.fade = { a: 0, d: 0, cb: null }; G.errs = 0; G.t = 0;
  makePlayer(); startFloor(0, true);
  G.allies = []; G.waves = [];
  later(0.3, () => openSpecial({ n: 3, src: 'start' }));
}

/* ---------- Raum-Aufbau ---------- */
function compose(budget, rm) {
  const pool = BIOMES[rm.biome].pool.filter(p => p[1] <= rm.step + rm.biome), out = []; let left = budget, g = 0;
  while (left >= 0.9 && g++ < 40) {
    const c = pool.filter(p => EN[p[0]].cost <= left + 0.01); if (!c.length) break; const p = wpick(c, x => x[2]); out.push({ id: p[0] }); left -= EN[p[0]].cost; if (out.length >= 22) break;
  }
  return out;
}
function startWaves(rm) {
  const R = G.run, areaK = clamp(Math.sqrt(rm.aw * rm.ah / 1.26e6), 0.8, 1.3), budget = (7.5 + rm.step * 2.4 + rm.biome * 3.0 + R.heat * 1.3) * 1.15 * areaK * ENEMY_K;
  if (rm.type === 'elite') {
    const pool = BIOMES[rm.biome].pool.filter(p => EN[p[0]].cost >= 1.5 && EN[p[0]].ai !== 'summon' && EN[p[0]].ai !== 'turret' && p[1] <= rm.step + rm.biome + 1);
    const pe = wpick(pool, x => x[2]); G.wave.list = [compose(budget * 0.45, rm), [{ id: pe[0], elite: true }].concat(compose(budget * 0.3, rm))];
  } else if (rm.size === 'L') G.wave.list = [compose(budget * 0.38, rm), compose(budget * 0.34, rm), compose(budget * 0.28, rm)];
  else G.wave.list = [compose(budget * 0.55, rm), compose(budget * 0.45, rm)];
  G.wave.t = 1.0;
}
function spawnWave(list) {
  G.wave.first = list.length; sfx('wave');
  list.forEach((o, i) => { const p = spawnPoint(); G.spawnQ.push({ t: 0.7 + i * 0.12, id: o.id, elite: o.elite, x: p.x, y: p.y, T: 0.7 + i * 0.12 }); });
}
function updateSpawnQ(dt) {
  for (let i = G.spawnQ.length - 1; i >= 0; i--) {
    const s = G.spawnQ[i]; s.t -= dt;
    if (s.t <= 0) { const e = spawnEnemy(s.id, s.x, s.y); if (e && s.elite) makeElite(e); fxBurst(s.x, s.y, 8, EL_COL[EN[s.id].el], 160, 4); G.spawnQ.splice(i, 1); }
  }
}

/* ---------- Raumtypen & Türen ---------- */
function setupNpc(rm) {
  const k = { shop: 'haendler', forge: 'schmiede', altar: 'altar', event: 'schrein', rest: 'rast' }[rm.type];
  G.npc = { kind: rm.type, ic: k, x: CX, y: CY - 70, cd: 0.5, done: false };
  if (rm.type === 'shop' && !rm.stock) rm.stock = genShop();
  if (rm.type === 'altar' && !rm.pacts) { const p = PACTS.slice(), l = []; for (let i = 0; i < 3; i++) l.push(p.splice(ri(0, p.length - 1), 1)[0]); rm.pacts = l; }
  if (rm.type === 'event' && rm.ev === undefined) rm.ev = ri(0, EVENTS.length - 1);
  if (rm.npcDone) G.npc.done = true;
}
function clearRoom() {
  if (G.cleared) return; G.cleared = true; const rm = G.room, R = G.run; rm.cleared = true; markCounted(rm); sfx('clear'); sfx('door'); refreshDoors();
  const x = CX, y = CY - 20;
  if (rm.type === 'boss') { G.rewards.push({ k: 'bosscards', x: x - 60, y, t: 0 }, { k: 'special', x: x + 60, y, t: 0, boost: 1 }); G.portal = { x: CX, y: CY + 130, t: 0 }; }
  else if (rm.type === 'elite') G.rewards.push({ k: 'card', x: x - 60, y, t: 0, boost: 0.7 }, { k: 'special', x: x + 60, y, t: 0, boost: 0.6 });
  else if (rm.type === 'combat' && rm.reward !== 'none') G.rewards.push({ k: rm.reward, x, y, t: 0 });
  rm.rewards = G.rewards;
  if (G.rewards.length) G.banner = { t: 1.8, title: rm.type === 'boss' ? 'Besiegt' : 'Raum gesäubert', sub: rm.type === 'boss' ? 'Belohnung nehmen, dann ins Portal' : 'Die Türen sind offen', col: rm.type === 'boss' ? '#ffd24a' : '#9fd0ff' }; else G.banner = { t: 1.4, title: 'Raum gesäubert', sub: 'Die Türen sind offen', col: '#9fd0ff' };
}
function updatePortal(dt) {
  const pt = G.portal, P = G.P; if (!pt) return; pt.t += dt;
  if (!G.rewards.length && !G.modal && G.fade.d === 0 && Math.hypot(P.x - pt.x, P.y - pt.y) < 46) { G.fade.d = 1; G.fade.cb = () => nextFloor(); P.invuln = 1; sfx('door'); }
}
function updateRewards(dt) {
  const P = G.P;
  for (let i = G.rewards.length - 1; i >= 0; i--) {
    const r = G.rewards[i]; r.t += dt; if (Math.hypot(P.x - r.x, P.y - r.y) > 38 || r.t < 0.5 || G.modal) continue;
    G.rewards.splice(i, 1); sfx('reward'); const R = G.run;
    if (r.k === 'card') openCards({ n: 3, boost: r.boost || 0, src: 'reward' });
    else if (r.k === 'special') openSpecial({ n: 3, boost: r.boost || 0, src: 'reward' });
    else if (r.k === 'bosscards') { R.pot = Math.max(R.pot, P.st.potMax); heal(P.st.maxHp * 0.3); openCards({ n: 3, boost: 1, minT: 2, src: 'boss' }); }
    else if (r.k === 'gold') { const a = Math.round((30 + G.room.biome * 14 + rr(0, 18)) * P.st.goldM); R.gold += a; R.stats.gold += a; ftxt(P.x, P.y - 30, '+' + a + ' Gold', '#ffd24a', 18); }
    else if (r.k === 'heal') { heal(P.st.maxHp * 0.4); fxRing(P.x, P.y, 60, '#6dff9a', 0.5, 5); }
    else if (r.k === 'hp') { R.flatHp += 10; recalc(); ftxt(P.x, P.y - 30, '+10 Max-Leben', '#ff6a8a', 18); }
  }
}

/* ---------- Karten ---------- */
function tierRoll(boost, minT) {
  const b = G.room ? G.room.biome : 0, p3 = 0.02 + 0.035 * b + 0.07 * boost, p2 = 0.16 + 0.09 * b + 0.28 * boost, r = rnd();
  return Math.max(r < p3 ? 3 : r < p3 + p2 ? 2 : 1, minT || 1);
}
function makeOffer(n, boost, minT) {
  const R = G.run, hero = R.hero, pool = CARD_IDS.filter(id => (R.cards[id] || 0) < 3), out = [];
  while (out.length < n && pool.length) {
    const c = wpick(pool, id => { const k = CARDS[id]; let w = 1; if (R.cards[id]) w += 0.5; if (k.el === hero.el) w += 0.4; const same = Object.keys(R.cards).filter(x => CARDS[x].el === k.el).length; w += Math.min(2, same) * 0.25; return w; });
    pool.splice(pool.indexOf(c), 1); out.push({ id: c, tier: tierRoll(boost, minT) });
  }
  return out;
}
function openModal(m) { G.modal = m; G.paused = true; G.ev('modal', m); }
function closeModal() {
  const m = G.modal; G.modal = null; G.paused = false; G.ev('modal', null);
  if (G.npc && m && ['shop', 'forge', 'altar', 'event', 'rest'].includes(m.kind)) { G.npc.cd = 1.5; if (m.kind !== 'shop') { G.npc.done = true; G.room.npcDone = true; } }
  else if (m && m.kind === 'special' && m.src === 'start') later(0.15, () => openCards({ n: 3, boost: 0, src: 'start' }));
}
function openCards(o) {
  const P = G.P, n = (o.n || 3) + (P.st.set.Neutral >= 4 ? 1 : 0);
  openModal({ kind: 'cards', offers: makeOffer(n, o.boost || 0, o.minT || 1), free: ct('karten') ? cv('karten', 'w') : 0, src: o.src, boost: o.boost || 0, minT: o.minT || 1, n, swap: null });
}
function cardFree() { return Object.keys(G.run.cards).length < G.run.slots; }
function giveCard(id, tier) {
  const R = G.run, have = R.cards[id] || 0, P = G.P, before = P.st.potMax;
  R.cards[id] = have ? Math.min(3, Math.max(have + 1, tier)) : tier; if (!have) R.order.push(id);
  if (R.hero.id === 'Jelly' && !R.jel && CARDS[id].el !== 'Neutral') { R.jel = CARDS[id].el; ftxt(P.x, P.y - 70, 'Element: ' + R.jel, EL_COL[R.jel], 18); }
  soulGain(2); recalc(); if (P.st.potMax > before) R.pot += P.st.potMax - before; sfx('card'); fxRing(P.x, P.y, 50, EL_COL[CARDS[id].el], 0.5, 5); ftxt(P.x, P.y - 40, CARDS[id].n + ' ' + 'I'.repeat(R.cards[id]), EL_COL[CARDS[id].el], 17);
}
function cardPick(i) {
  const m = G.modal; if (!m || m.kind !== 'cards') return; const o = m.offers[i]; if (!o) return; const R = G.run;
  if (!R.cards[o.id] && !cardFree()) { m.swap = { id: o.id, tier: o.tier }; G.ev('modal', m); return; }
  giveCard(o.id, o.tier); closeModal();
}
function cardSwap(oldId) {
  const m = G.modal; if (!m || !m.swap) return; const R = G.run, s = m.swap;
  if (s.shopIdx !== undefined) { const it = m.stock[s.shopIdx]; if (R.gold < it.price) return; R.gold -= it.price; it.sold = true; }
  delete R.cards[oldId]; R.order = R.order.filter(x => x !== oldId); recalc(); giveCard(s.id, s.tier); m.swap = null;
  if (m.kind === 'cards') closeModal(); else G.ev('modal', m);
}
function cardSwapCancel() { const m = G.modal; if (m) { m.swap = null; G.ev('modal', m); } }
function cardSkip() { const R = G.run; R.gold += 30; R.stats.gold += 30; closeModal(); }
function cardReroll() {
  const m = G.modal, R = G.run; if (!m || m.kind !== 'cards') return;
  if (m.free > 0) m.free--; else if (R.rerolls > 0) R.rerolls--; else if (R.gold >= 25) R.gold -= 25; else return;
  m.offers = makeOffer(m.n, m.boost, m.minT); G.ev('modal', m);
}
function rerollCost() { const m = G.modal, R = G.run; if (!m) return 0; if (m.free > 0) return 'frei'; if (R.rerolls > 0) return 'frei'; return 25; }

/* ---------- Sonderkarten-Angebote ---------- */
function makeSpecialOffer(n, boost) {
  const R = G.run, b = G.room ? G.room.biome : 0, p2 = 0.12 + 0.1 * b + 0.3 * (boost || 0);
  const pool = SPECIAL_IDS.filter(id => { const o = [0, 2].map(i => R.sp[i]).find(s => s && s.id === id); return !o || o.lv < 2; }), out = [];
  while (out.length < n && pool.length) {
    const id = wpick(pool, i => { let w = 1; if (SPECIALS[i].el === heroEl()) w += 0.7; if ([0, 2].some(k => R.sp[k] && R.sp[k].id === i)) w += 0.4; return w; });
    pool.splice(pool.indexOf(id), 1); const own = [0, 2].map(i => R.sp[i]).find(s => s && s.id === id); out.push({ id, lv: own ? 2 : (rnd() < p2 ? 2 : 1) });
  }
  return out;
}
function specialPlaceable(id) { const R = G.run; return [0, 2].some(i => R.sp[i] && R.sp[i].id === id) || spFree() >= 0; }
function giveSpecial(id, lv, slot) {
  const R = G.run, P = G.P, own = [0, 2].find(i => R.sp[i] && R.sp[i].id === id), s = SPECIALS[id];
  if (own !== undefined) { R.sp[own].lv = Math.min(2, Math.max(R.sp[own].lv + 1, lv)); P.sc[own] = 0; ftxt(P.x, P.y - 44, s.n + ' Stufe 2', EL_COL[s.el], 18); sfx('card'); return true; }
  const t = slot !== undefined && slot !== null ? slot : spFree(); if (t < 0) return false;
  R.sp[t] = { id, lv }; P.sc[t] = 0; sfx('card'); fxRing(P.x, P.y, 50, EL_COL[s.el], 0.5, 5); ftxt(P.x, P.y - 44, s.n + (lv > 1 ? ' Stufe 2' : ''), EL_COL[s.el], 18); return true;
}
function openSpecial(o) {
  const n = o.n || 3; openModal({ kind: 'special', offers: makeSpecialOffer(n, o.boost || 0), src: o.src, boost: o.boost || 0, n, swap: null });
}
function specialPick(i) {
  const m = G.modal; if (!m || m.kind !== 'special') return; const o = m.offers[i]; if (!o) return;
  if (!specialPlaceable(o.id)) { m.swap = { id: o.id, lv: o.lv }; G.ev('modal', m); return; }
  giveSpecial(o.id, o.lv); closeModal();
}
function specialSwap(slot) {
  const m = G.modal; if (!m) return; const s = m.swap || m.sswap; if (!s) return; const R = G.run;
  if (s.shopIdx !== undefined) { const it = m.stock[s.shopIdx]; if (R.gold < it.price) return; R.gold -= it.price; it.sold = true; }
  giveSpecial(s.id, s.lv, slot); m.swap = null; m.sswap = null;
  if (m.kind === 'special') closeModal(); else G.ev('modal', m);
}
function specialSwapCancel() { const m = G.modal; if (m) { m.swap = null; m.sswap = null; G.ev('modal', m); } }
function specialReroll() { const m = G.modal, R = G.run; if (!m || m.kind !== 'special') return; if (R.rerolls > 0) R.rerolls--; else if (R.gold >= 25) R.gold -= 25; else return; m.offers = makeSpecialOffer(m.n, m.boost); G.ev('modal', m); }
function specialSkip() { const R = G.run; R.gold += 30; R.stats.gold += 30; closeModal(); }

/* ---------- Händler, Schmiede, Rast, Altar, Events ---------- */
function price(t) { return Math.round([60, 110, 190][t - 1] * rr(0.9, 1.15) * G.run.mod.shopM); }
function genShop() {
  const R = G.run, items = []; makeOffer(3, 0.3).forEach(o => items.push({ k: 'card', id: o.id, tier: o.tier, price: price(o.tier) }));
  { const so = makeSpecialOffer(1, 0.2)[0]; if (so) items.push({ k: 'special', id: so.id, lv: so.lv, price: Math.round((so.lv > 1 ? 150 : 90) * R.mod.shopM) }); }
  items.push({ k: 'potion', price: Math.round(55 * R.mod.shopM) }, { k: 'heal', price: Math.round(40 * R.mod.shopM) }, { k: 'maxhp', price: Math.round(110 * R.mod.shopM) });
  if (G.floor && !G.floor.mapped) items.push({ k: 'map', price: Math.round(45 * R.mod.shopM) }); return items;
}
function shopBuy(i) {
  const m = G.modal, R = G.run, P = G.P; if (!m || m.kind !== 'shop') return; const it = m.stock[i]; if (!it || it.sold || R.gold < it.price) { sfx('no'); return; }
  if (it.k === 'card') { if (!R.cards[it.id] && !cardFree()) { m.swap = { id: it.id, tier: it.tier, shopIdx: i }; G.ev('modal', m); return; } R.gold -= it.price; giveCard(it.id, it.tier); }
  else if (it.k === 'special') { if (!specialPlaceable(it.id)) { m.sswap = { id: it.id, lv: it.lv, shopIdx: i }; G.ev('modal', m); return; } R.gold -= it.price; giveSpecial(it.id, it.lv); }
  else if (it.k === 'potion') { if (R.pot >= P.st.potMax) { sfx('no'); return; } R.gold -= it.price; R.pot++; sfx('potion'); }
  else if (it.k === 'heal') { if (P.hp >= P.st.maxHp) { sfx('no'); return; } R.gold -= it.price; heal(P.st.maxHp * 0.4); }
  else if (it.k === 'maxhp') { R.gold -= it.price; R.flatHp += 10; recalc(); sfx('card'); }
  else if (it.k === 'map') { if (G.floor.mapped) { sfx('no'); return; } R.gold -= it.price; G.floor.mapped = true; refreshDoors(); sfx('card'); }
  it.sold = true; sfx('gold'); G.ev('modal', m);
}
const UP_COST = [0, 80, 150];
function forgeUp(id) { const R = G.run, t = R.cards[id], c = Math.round(UP_COST[t - 1] * R.mod.shopM); if (!t || t >= 3 || R.gold < c) { sfx('no'); return; } R.gold -= c; R.cards[id] = t + 1; recalc(); sfx('card'); G.ev('modal', G.modal); }
function forgeReroll(id) {
  const R = G.run, t = R.cards[id], c = 45; if (!t || R.gold < c) { sfx('no'); return; }
  const pool = CARD_IDS.filter(x => !R.cards[x] && CARDS[x].el === CARDS[id].el); if (!pool.length) { sfx('no'); return; }
  const n = pick(pool); R.gold -= c; delete R.cards[id]; R.order = R.order.filter(x => x !== id); R.cards[n] = t; R.order.push(n); recalc(); sfx('card'); G.ev('modal', G.modal);
}
function forgeSell(id) { const R = G.run, t = R.cards[id]; if (!t) return; const g = [30, 60, 100][t - 1]; R.gold += g; delete R.cards[id]; R.order = R.order.filter(x => x !== id); recalc(); sfx('gold'); G.ev('modal', G.modal); }
function forgeSpecial(slot) { const R = G.run, sl = R.sp[slot], c = Math.round(130 * R.mod.shopM); if (!sl || sl.lv >= 2 || R.gold < c) { sfx('no'); return; } R.gold -= c; sl.lv = 2; sfx('card'); ftxt(G.P.x, G.P.y - 40, SPECIALS[sl.id].n + ' Stufe 2', EL_COL[SPECIALS[sl.id].el], 17); G.ev('modal', G.modal); }
function restSpecial(slot) { const R = G.run, sl = R.sp[slot]; if (!sl || sl.lv >= 2) { sfx('no'); return; } sl.lv = 2; sfx('card'); closeModal(); }
function restHeal() { heal(G.P.st.maxHp * 0.5); G.run.pot = Math.max(G.run.pot, G.P.st.potMax); closeModal(); }
function restForge(id) { const R = G.run, t = R.cards[id]; if (!t || t >= 3) { sfx('no'); return; } R.cards[id] = t + 1; recalc(); sfx('card'); closeModal(); }
function applyPact(id) {
  const R = G.run, M = R.mod, P = G.P;
  switch (id) {
    case 'blut': M.dmg += 0.35; M.hp -= 0.25; break;
    case 'glas': M.crit += 0.25; M.taken *= 1.25; break;
    case 'hexe': { const up = Object.keys(R.cards).filter(x => R.cards[x] < 3), nw = CARD_IDS.filter(x => !R.cards[x]); if (cardFree() && nw.length) { const n = pick(nw); R.cards[n] = 3; R.order.push(n); } else if (up.length) R.cards[pick(up)] = 3; M.enemyHp += 0.15; break; }
    case 'rausch': M.aspd += 0.3; M.spd -= 0.12; break;
    case 'geiz': R.gold += 120; M.shopM *= 1.25; break;
    case 'opfer': { const up = Object.keys(R.cards).filter(x => R.cards[x] < 3); if (up.length) { const c = pick(up); R.cards[c]++; ftxt(P.x, P.y - 40, CARDS[c].n + ' aufgewertet', '#c9a0ff', 17); } P.hp = Math.max(1, P.hp * 0.7); break; }
    case 'elem': M.el += 0.35; M.arm -= Math.round(P.st.arm * 0.2); break;
    case 'stein': M.hp += 0.4; M.dmg -= 0.15; break;
  }
  recalc(); sfx('card');
}
function altarPick(i) { const m = G.modal; if (!m || m.kind !== 'altar') return; applyPact(m.pacts[i].id); closeModal(); }
const EVENTS = [
  { n: 'Wunschbrunnen', txt: 'Ein alter Brunnen schimmert im Dunkeln. Auf dem Grund liegen Münzen.', ch: [
    { l: 'Münze werfen', d: '30 Gold', ok: R => R.gold >= 30, fn(R) { R.gold -= 30; const r = rnd(); if (r < 0.5) { R.flatHp += 12; recalc(); return 'Wärme durchströmt dich: +12 Max-Leben.'; } if (r < 0.8) { R.gold += 90; return 'Der Brunnen spuckt 90 Gold aus.'; } return 'Nichts passiert. Die Münze versinkt.'; } },
    { l: 'Wasser trinken', d: 'Heilt 30%', fn() { heal(G.P.st.maxHp * 0.3); return 'Das Wasser ist erstaunlich frisch.'; } },
    { l: 'Weitergehen', d: '', fn() { return 'Du lässt den Brunnen zurück.'; } }] },
  { n: 'Verlassene Truhe', txt: 'Eine schwere Truhe steht im Staub. Das Schloss sieht brüchig aus.', ch: [
    { l: 'Aufbrechen', d: 'Risiko', fn(R) { const r = rnd(); if (r < 0.6) { const g = ri(60, 110); R.gold += g; return 'Gold! +' + g; } if (r < 0.8) { later(0.2, () => openCards({ n: 3, boost: 0.2, src: 'event' })); return 'Eine Karte liegt zwischen dem Staub.'; } hurtP2(0.15); return 'Eine Falle! Du verlierst 15% Leben.'; } },
    { l: 'Ignorieren', d: '', fn() { return 'Du gehst weiter.'; } }] },
  { n: 'Trainingsplatz', txt: 'Alte Übungspuppen und Gewichte. Eine Stunde Training kann nicht schaden.', ch: [
    { l: 'Kraft üben', d: '+8% Schaden', fn(R) { R.mod.dmg += 0.08; recalc(); return 'Deine Schläge sitzen härter.'; } },
    { l: 'Ausdauer üben', d: '+8% Max-Leben', fn(R) { R.mod.hp += 0.08; recalc(); return 'Du atmest tiefer und fühlst dich zäher.'; } },
    { l: 'Beweglichkeit üben', d: '+5% Lauftempo', fn(R) { R.mod.spd += 0.05; recalc(); return 'Deine Schritte werden leichter.'; } }] },
  { n: 'Kartentisch', txt: 'Ein Tisch mit abgegriffenen Karten. Jemand hat hier lange gespielt.', ch: [
    { l: '50 Gold setzen', d: '45% Chance auf +100', ok: R => R.gold >= 50, fn(R) { if (rnd() < 0.45) { R.gold += 100; return 'Gewonnen! +100 Gold.'; } R.gold -= 50; return 'Verloren. -50 Gold.'; } },
    { l: 'Alles setzen', d: 'Min. 100 Gold, 40% auf das Doppelte', ok: R => R.gold >= 100, fn(R) { const g = Math.min(R.gold, 400); if (rnd() < 0.4) { R.gold += g; return 'Volltreffer! +' + g + ' Gold.'; } R.gold -= Math.ceil(g / 2); return 'Die Bank gewinnt. -' + Math.ceil(g / 2) + ' Gold.'; } },
    { l: 'Weitergehen', d: '', fn() { return 'Du lässt die Karten liegen.'; } }] },
  { n: 'Blutaltar', txt: 'Ein Altar mit dunklen Rinnen. Er verlangt ein Opfer.', ch: [
    { l: 'Blut opfern', d: '-20% Leben, Karte +1 Stufe', fn(R) { const up = Object.keys(R.cards).filter(x => R.cards[x] < 3); if (!up.length) return 'Der Altar findet nichts, das er aufwerten kann.'; const c = pick(up); R.cards[c]++; recalc(); hurtP2(0.2); return CARDS[c].n + ' wird stärker.'; } },
    { l: 'Gehen', d: '', fn() { return 'Der Altar schweigt.'; } }] },
  { n: 'Wanderalchemist', txt: 'Ein Alchemist mit klirrendem Rucksack bietet Tränke an.', ch: [
    { l: 'Trank kaufen', d: '40 Gold', ok: R => R.gold >= 40 && R.pot < G.P.st.potMax, fn(R) { R.gold -= 40; R.pot++; return 'Du bekommst einen Heiltrank.'; } },
    { l: 'Elixier kaufen', d: '70 Gold, +4% Schaden', ok: R => R.gold >= 70, fn(R) { R.gold -= 70; R.mod.dmg += 0.04; recalc(); return 'Es brennt in der Kehle, aber du fühlst dich stärker.'; } },
    { l: 'Weitergehen', d: '', fn() { return 'Der Alchemist zuckt mit den Schultern.'; } }] },
  { n: 'Spiegelkabinett', txt: 'Zerbrochene Spiegel zeigen dich in zig Versionen.', ch: [
    { l: 'Hineingehen', d: '25 Gold, Karte +1 Stufe', ok: R => R.gold >= 25, fn(R) { const up = Object.keys(R.cards).filter(x => R.cards[x] < 3); if (!up.length) return 'Dein Spiegelbild hat nichts zu geben.'; const c = pick(up); R.gold -= 25; R.cards[c]++; recalc(); return CARDS[c].n + ' wird stärker.'; } },
    { l: 'Zerschlagen', d: '+40 Gold, -10% Leben', fn(R) { R.gold += 40; hurtP2(0.1); return 'Splitter regnen. Zwischen ihnen glänzt Gold.'; } }] },
  { n: 'Geisterstimme', txt: 'Eine Stimme flüstert aus der Wand und bietet dir einen Segen an.', ch: [
    { l: 'Schärfe', d: '+6% Krit-Chance', fn(R) { R.mod.crit += 0.06; recalc(); return 'Deine Sinne schärfen sich.'; } },
    { l: 'Hast', d: '+10% Angriffstempo', fn(R) { R.mod.aspd += 0.10; recalc(); return 'Deine Hände werden schneller.'; } },
    { l: 'Panzer', d: '+8 Rüstung', fn(R) { R.mod.arm += 8; recalc(); return 'Eine kühle Schicht legt sich über deine Haut.'; } }] }
];
function hurtP2(frac) { const P = G.P; P.hp = Math.max(1, P.hp - P.st.maxHp * frac); P.flash = 0.2; sfx('hurt'); }
function eventChoose(i) {
  const m = G.modal; if (!m || m.kind !== 'event' || m.res !== null) return; const ev = EVENTS[m.ev], c = ev.ch[i]; if (c.ok && !c.ok(G.run)) { sfx('no'); return; }
  m.res = c.fn(G.run) || ''; sfx('card'); G.ev('modal', m);
}
function npcOpen() {
  const n = G.npc, rm = G.room; if (!n || G.modal) return; n.cd = 1;
  if (rm.type === 'shop') openModal({ kind: 'shop', stock: rm.stock, swap: null });
  else if (rm.type === 'forge') openModal({ kind: 'forge' });
  else if (rm.type === 'altar') openModal({ kind: 'altar', pacts: rm.pacts });
  else if (rm.type === 'event') openModal({ kind: 'event', ev: rm.ev, res: null });
  else if (rm.type === 'rest') openModal({ kind: 'rest', pick: false });
}

/* ---------- Ende, Meta ---------- */
function endRun(victory) {
  if (G.over) return; const R = G.run, M = G.meta, s = R.stats;
  const ess = Math.floor((s.rooms * 2 + s.kills * 0.12 + R.bossEss + (victory ? 60 : 0)) * (1 + 0.15 * R.heat));
  M.essence += ess; M.runs++; M.kills += s.kills; M.bosses += s.bosses; M.bestRooms = Math.max(M.bestRooms, s.rooms);
  M.heroRuns[R.hero.id] = (M.heroRuns[R.hero.id] || 0) + 1; if (victory) { M.wins++; M.heroWins[R.hero.id] = (M.heroWins[R.hero.id] || 0) + 1; M.heat = Math.min(4, Math.max(M.heat, R.heat + 1)); }
  G.over = { victory, ess, stats: Object.assign({}, s), cards: Object.assign({}, R.cards), hero: R.hero, heat: R.heat }; G.mode = victory ? 'won' : 'dead'; saveMeta();
  openModal({ kind: 'end', over: G.over });
}
function metaBuy(id) { const m = META.find(x => x.id === id), M = G.meta, lv = M.lv[id]; if (!m || lv >= m.max) return false; const c = m.cost(lv); if (M.essence < c) return false; M.essence -= c; M.lv[id]++; saveMeta(); return true; }

/* ---------- Haupt-Update ---------- */
function roomLogic(dt) {
  const rm = G.room; if (!rm) return;
  if (rm.type === 'combat' || rm.type === 'elite' || rm.type === 'boss') {
    // Sicherheitsnetze: Ein verschlossener Raum darf nie ohne Ausweg bleiben
    if (G.cleared && !rm.cleared) { rm.cleared = true; refreshDoors(); }
    if (rm.type === 'boss' && G.bossPending) { G.bpT = (G.bpT || 0) + dt; if (G.bpT > 3) { G.bpT = 0; G.bossPending = false; if (!G.boss && !G.cleared) spawnBoss(BIOMES[rm.biome].boss); } } else G.bpT = 0;
    if (G.cleared) return;
    const alive = G.enemies.filter(e => !e.dead).length;
    if (G.wave.list.length) { G.wave.t -= dt; if (G.wave.t <= 0 && G.spawnQ.length === 0 && alive <= (G.wave.first > 6 ? 2 : 1)) { spawnWave(G.wave.list.shift()); G.wave.t = 0.8; } G.clearT = 0; return; }
    if (G.spawnQ.length === 0 && alive === 0 && !G.bossPending) { G.clearT += dt; if (G.clearT > 0.7) clearRoom(); } else G.clearT = 0;
  } else if (G.npc) {
    const n = G.npc, P = G.P; n.cd -= dt;
    if (!G.modal && n.cd <= 0 && !n.done && Math.hypot(P.x - n.x, P.y - n.y) < 66) npcOpen();
  }
}
function step(dt) {
  if (G.mode === 'menu' || !G.run) return; if (G.paused || G.mapOpen) return;
  if (G.hitstop > 0) { G.hitstop -= dt; return; }
  dt = Math.min(dt, 1 / 30); G.t += dt; const P = G.P;
  if (G.mode === 'play') G.run.stats.time += dt;
  // Sicherheitsnetz: Wer stirbt, während der Raum wechselt, würde sonst nie das Ende-Fenster sehen
  if (G.mode === 'dead' && !G.over) { G.deadT = (G.deadT || 0) + dt; if (G.deadT > 3.2) { G.deadT = 0; endRun(false); } } else G.deadT = 0;
  if (G.fade.d !== 0) {
    G.fade.a += G.fade.d * dt * 3.5;
    if (G.fade.d > 0 && G.fade.a >= 1) { G.fade.a = 1; G.fade.d = -1; const cb = G.fade.cb; G.fade.cb = null; if (cb && G.mode === 'play') cb(); }
    else if (G.fade.d < 0 && G.fade.a <= 0) { G.fade.a = 0; G.fade.d = 0; }
  }
  { const tl = G.timers; for (let i = tl.length - 1; i >= 0; i--) { const t = tl[i]; if (!t) continue; if (t.dead) { tl.splice(i, 1); continue; } t.t -= dt; if (t.t <= 0) { tl.splice(i, 1); safe(t.fn); } } }
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  if (G.dark > 0 && G.dark < 1) G.dark = Math.min(1, G.dark + dt * 0.7);
  if (G.mode === 'play') { if (G.fade.d > 0) { G.input.mx = 0; G.input.my = 0; } updateAim(); updatePlayer(dt); }
  for (let i = G.rects.length - 1; i >= 0; i--) { const q = G.rects[i]; if (q.ttl !== undefined) { q.ttl -= dt; if (q.ttl <= 0) { fxBurst(q.x + q.w / 2, q.y + q.h / 2, 8, '#b98f55', 140, 4); G.rects.splice(i, 1); } } }
  if (G.mode === 'play') updateSpecials(dt); updateSpawnQ(dt); updateEnemies(dt); updatePB(dt); updateEB(dt); updateTel(dt); updateZones(dt); updatePick(dt);
  if (G.mode === 'play') { updateRewards(dt); roomLogic(dt); }
  // Türen
  if (G.mode === 'play' && G.doors.length && G.fade.d === 0 && !isLocked() && !G.modal) {
    for (const d of G.doors) if (doorHit(P, d)) { const from = OPP[d.side]; G.fade.d = 1; G.fade.cb = () => enterRoom(d.to, from); P.invuln = 1; sfx('door'); break; }
  }
  if (G.mode === 'play') updatePortal(dt);
  updateCam(dt);
  updateFx(dt);
}
function pauseGame() { if (!G.modal && G.mode === 'play') openModal({ kind: 'pause' }); }
function resumeGame() { if (G.modal && G.modal.kind === 'pause') closeModal(); }
function abandonRun() { G.modal = null; G.paused = false; endRun(false); }
