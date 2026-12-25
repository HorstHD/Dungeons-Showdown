'use strict';
/* ============================================================
   Kern: Zufall, Zustand, Werte, Schaden, Status, Reaktionen
   ============================================================ */
const TAU = Math.PI * 2, PI = Math.PI;
const W = 1280, H = 760, AR = { x0: 60, y0: 100, x1: 1220, y1: 700 }, CX = 640, CY = 400;
let _s = 1;
function seed(n) { _s = (n >>> 0) || 1; }
function rnd() { _s = (_s + 0x6D2B79F5) | 0; let t = Math.imul(_s ^ (_s >>> 15), 1 | _s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const rr = (a, b) => a + rnd() * (b - a), ri = (a, b) => Math.floor(rr(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const dst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function adiff(a, b) { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }
function wpick(items, wf) { let tot = 0; for (const i of items) tot += wf(i); let r = rnd() * tot; for (const i of items) { r -= wf(i); if (r <= 0) return i; } return items[items.length - 1]; }

const G = {
  mode: 'menu', run: null, P: null, t: 0, room: null,
  enemies: [], pb: [], eb: [], tel: [], zones: [], fx: [], txt: [], pick: [], rects: [], haz: [], doors: [], timers: [], spawnQ: [], rewards: [],
  npc: null, boss: null, vortex: null, dark: 0, banner: null, modal: null, paused: false, over: null,
  input: { mx: 0, my: 0, tx: CX, ty: CY, fire: false, roll: false, skill: [false, false, false], pot: false },
  cam: { sh: 0, x: CX, y: CY, z: 1.3 }, floor: null, floorNo: 0, portal: null, reach: null, mapOpen: false, fade: { a: 0, d: 0, cb: null }, sc: { hp: 1, dmg: 1, spd: 1 }, wave: { list: [], t: 0 }, cleared: false, clearT: 0,
  hitstop: 0, ev: function () { }, sfx: null, settings: { shake: 1, vol: 0.6, numbers: 1, cam: 'norm' }, errs: 0
};
function sfx(n) { if (G.sfx) G.sfx(n); }
function later(t, fn) { G.timers.push({ t, fn }); }
function safe(fn) { try { fn(); } catch (e) { G.errs++; if (G.errs < 5 && typeof console !== 'undefined') console.error(e); } }

/* ---------- Effekte ---------- */
function fxRing(x, y, r, col, dur, w) { G.fx.push({ k: 'ring', x, y, r, col, t: 0, dur: dur || 0.35, w: w || 4 }); }
function fxBurst(x, y, n, col, spd, size, dur) { if (G.fx.length > 400) return; for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(0.3, 1) * spd; G.fx.push({ k: 'part', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col, size: size * rr(0.6, 1.2), t: 0, dur: (dur || 0.45) * rr(0.7, 1.2) }); } }
function fxLine(x1, y1, x2, y2, col, dur, w, zig) { G.fx.push({ k: 'line', x1, y1, x2, y2, col, t: 0, dur: dur || 0.15, w: w || 3, zig: zig || 0, sd: rnd() * 1000 }); }
function fxSlash(x, y, a, range, arc, col) { G.fx.push({ k: 'slash', x, y, a, range, arc, col, t: 0, dur: 0.16 }); }
function fxFlash(x, y, r, col, dur) { G.fx.push({ k: 'flash', x, y, r, col, t: 0, dur: dur || 0.25 }); }
function ftxt(x, y, s, col, size) { if (!G.settings.numbers && size < 20) return; if (G.txt.length > 80) G.txt.shift(); G.txt.push({ x: x + rr(-8, 8), y, s, col: col || '#fff', size: size || 14, t: 0, dur: 0.8 }); }
function shake(a) { G.cam.sh = Math.max(G.cam.sh, a * G.settings.shake); }

/* ---------- Karten & Werte ---------- */
function ct(id) { const R = G.run, c = R.cards[id] || 0, t = R.tmp && R.tmp[id]; return t ? Math.max(c, t.lv) : c; }
function cv(id, k) { const t = ct(id); return t ? (CARDS[id][k || 'v'] || [0, 0, 0])[t - 1] : 0; }
function heroEl() { const R = G.run; return R.hero.id === 'Jelly' ? (R.jel || 'Neutral') : R.hero.el; }
function elCards(el) { const R = G.run; let n = 0; for (const id in R.cards) if (CARDS[id].el === el) n++; return n; }
function setCount(el) { const R = G.run; let n = heroEl() === el ? 1 : 0; for (const id in R.cards) if (CARDS[id].el === el) n++; return n; }
function newMod() { return { atk: 0, hp: 0, spd: 0, arm: 0, crit: 0, critD: 0, aspd: 0, gold: 0, el: 0, taken: 1, dmg: 0, enemyHp: 0, shopM: 1 }; }

function computeStats() {
  const R = G.run, h = R.hero, m = R.meta, M = R.mod, st = {};
  const S = {}; for (const e of EL_RING.concat('Neutral')) S[e] = setCount(e);
  let atkP = m.kraft * 0.03 + M.atk, hpP = M.hp, spdP = m.eile * 0.015 + M.spd, arm = h.arm + M.arm, crit = 0.05 + M.crit, critD = 1.6 + M.critD,
    aspdP = M.aspd, cdr = 0, rollD = 0, rollCh = 1, goldM = 1 + m.wohl * 0.06 + M.gold, potMax = 1 + m.traenke, potHeal = 0.40, healM = 1, react = 0;
  if (ct('klinge')) atkP += cv('klinge');
  if (ct('herz')) hpP += cv('herz');
  if (ct('stiefel')) { spdP += cv('stiefel'); rollD += cv('stiefel', 'w'); }
  if (ct('schild')) arm += cv('schild');
  if (ct('auge')) { crit += cv('auge'); critD += cv('auge', 'w'); }
  if (ct('tempo')) aspdP += cv('tempo');
  if (ct('trank')) { potMax += cv('trank'); potHeal += cv('trank', 'w'); }
  if (ct('stoppuhr')) cdr += cv('stoppuhr');
  if (ct('karten')) goldM += cv('karten');
  if (ct('gezeiten')) potHeal += cv('gezeiten', 'w');
  if (ct('funke')) react += cv('funke');
  let spdX = 0, regen = 0, hpFlat = 0, spCdr = cdr;
  if (h.id === 'Dealer') { aspdP += 0.15; spCdr += 0.10; }
  if (h.id === 'Kenta') { rollD += 0.15; hpFlat += 6 * Object.keys(R.cards).length; }
  if (h.id === 'Root') regen += 3.5;
  if (h.id === 'Jelly') { hpFlat += 35; regen += 1.5; }
  M.dmgJ = 0;
  if (h.id === 'Jelly' && R.jel && R.jel !== 'Neutral') {
    const k = 0.08 * elCards(R.jel);
    switch (R.jel) { case 'Feuer': M.dmgJ = k; break; case 'Blitz': aspdP += k; break; case 'Eis': hpP += k; break; case 'Wasser': regen += 30 * k; break; case 'Erde': arm += Math.round(30 * k); break; case 'Luft': spdP += k; break; }
  }
  if (ct('wald')) regen += cv('wald') * 100;
  if (S.Wasser >= 2) healM += 0.25;
  if (S.Eis >= 2) arm += 10;
  if (S.Blitz >= 2) aspdP += 0.12;
  if (S.Erde >= 2) hpP += 0.15;
  if (S.Luft >= 2) spdP += 0.10;
  if (S.Neutral >= 2) goldM += 0.10;
  if (S.Luft >= 4) rollCh += 1;
  st.maxHp = Math.max(20, Math.round((h.hp + m.vit * 6) * (1 + hpP)) + (R.flatHp || 0) + hpFlat); st.regenFrac = ct('wald') ? cv('wald') : 0; st.regen = regen - (ct('wald') ? cv('wald') * 100 : 0);
  st.atk = h.atk * (1 + atkP); st.aspd = 1 + aspdP; st.spd = h.spd * (1 + spdP + spdX); st.arm = Math.max(0, arm);
  st.crit = Math.min(0.85, crit); st.critD = critD; st.cdr = Math.min(0.6, cdr);
  st.rollCd = 0.85 * (1 - st.cdr * 0.4); st.rollCh = rollCh; st.rollDist = 185 * (1 + rollD);
  st.goldM = goldM; st.potMax = potMax; st.potHeal = potHeal; st.healM = healM; st.react = react; st.elAll = M.el; st.taken = M.taken * (h.id === 'Brom' ? 0.88 : 1);
  st.dmg = 1 + M.dmg + (M.dmgJ || 0); st.set = S; st.pickR = 150; st.lifesteal = 0; st.spCdr = Math.min(0.6, spCdr); st.spdX = spdX;
  st.slots = 8 + m.taschen; st.shopM = M.shopM; st.enemyHp = M.enemyHp;
  if (G.P) G.P.st = st;
  return st;
}
function recalc() {
  const P = G.P, old = P.st ? P.st.maxHp : 0; P.el = heroEl(); computeStats(); const n = P.st.maxHp;
  if (old && n > old) P.hp += n - old; if (P.hp > n) P.hp = n;
  P.rollCh = Math.min(Math.max(P.rollCh, 0), P.st.rollCh);
  G.run.slots = P.st.slots;
}
// Feinabstimmung für den Dungeon (Ergebnis der Bot-Simulationen), damit alle Helden ähnlich oft durchkommen
const HERO_ADJ = { Nero: 1.2, Jelly: 1.32, Mael: 1.1, Hedi: 1.1, Dealer: 1.1, Kael: 1.08, Sylra: 1.08, Nova: 1.1, Nyx: 1.04 };
function dmgMult() {
  const P = G.P, id = P.hero.id; let m = P.st.dmg * (1 + P.bf.dmg) * (HERO_ADJ[id] || 1);
  if (id === 'Kael') m *= 1 + 0.3 * (1 - clamp(P.hp / P.st.maxHp, 0, 1));
  if (id === 'Merana') m *= 1 + 0.08 * (G.allies ? G.allies.filter(a => a.kind === 'qualle' && !a.dead).length : 0);
  return m;
}
function armNow() { const P = G.P; return P.st.arm; }
function heal(x) { const P = G.P; if (P.dead) return; const a = Math.min(P.st.maxHp - P.hp, x * P.st.healM); if (a <= 0) return; P.hp += a; if (a >= 1) ftxt(P.x, P.y - 28, '+' + Math.round(a), '#6dff9a', 15); }
function healRaw(x) { const P = G.P; const a = Math.min(P.st.maxHp - P.hp, x); if (a <= 0) return; P.hp += a; ftxt(P.x, P.y - 28, '+' + Math.round(a), '#6dff9a', 15); }

/* ---------- Status ---------- */
function controlled(e) { return e.stun > 0 || e.root > 0 || e.frozenT > 0 || e.chill > 0 || e.slowT > 0; }
function ccMul(e) { return e.boss ? 0.4 : e.elite ? 0.6 : 1; }
function status(e, kind, dur, val) {
  if (e.dead) return;
  switch (kind) {
    case 'burn': e.burn = Math.max(e.burn, dur); e.burnDps = Math.max(e.burnDps || 0, val || 0); break;
    case 'wet': e.wet = Math.max(e.wet, dur); break;
    case 'chill': e.chill = Math.max(e.chill, dur * ccMul(e)); break;
    case 'freeze': e.frozenT = Math.max(e.frozenT, dur * ccMul(e)); e.chill = 0; break;
    case 'stun': e.stun = Math.max(e.stun, dur * ccMul(e)); break;
    case 'root': e.root = Math.max(e.root, dur * ccMul(e)); break;
    case 'slow': e.slowT = Math.max(e.slowT, dur); e.slowV = Math.max(e.slowV || 0, val); break;
    case 'decay': e.decay = Math.min(val.max, e.decay + 1); e.decayT = 4; e.decayDps = val.dps; break;
  }
}
function pushE(e, a, f) { if (e.mass === 0 || e.boss) { if (e.boss && f > 100) { e.kx += Math.cos(a) * f * 0.15; e.ky += Math.sin(a) * f * 0.15; } return; } const m = (e.mass === undefined ? 1 : e.mass) * (e.elite ? 0.6 : 1); e.kx += Math.cos(a) * f * m; e.ky += Math.sin(a) * f * m; }
function moveMul(e) { if (e.stun > 0 || e.frozenT > 0 || e.root > 0) return 0; let m = 1; if (G.run && ct('schlamm')) m *= 1 - cv('schlamm'); if (e.chill > 0) m *= 0.6; if (e.slowT > 0) m *= 1 - Math.min(0.8, e.slowV || 0); return m * (e.spawn > 0 ? 0 : 1); }

/* ---------- Schaden gegen Gegner ---------- */
function ehit(e, mult, el, o) {
  o = o || {}; if (e.dead || e.inv > 0 || e.spawn > 0) return 0;
  const P = G.P, st = P.st; o.mult = mult;
  let d = st.atk * mult * dmgMult();
  if (el !== 'Neutral') d *= 1 + st.elAll;
  d *= elMult(el, e.el);
  if (st.set.Feuer >= 2 && e.burn > 0) d *= 1.15;
  if (st.set.Wasser >= 4 && e.wet > 0) d *= 1.3;
  if (st.set.Eis >= 4 && (e.chill > 0 || e.frozenT > 0 || e.slowT > 0)) d *= 1.25;
  if (P.hero.id === 'Nyx' && e.hp < e.maxHp * 0.4) d *= 1.4;
  if (ct('totenkopf') && e.hp < e.maxHp * 0.5) d *= 1 + cv('totenkopf', 'w');
  if (P.ambushT > 0 && o.src === 'atk') { d *= P.ambush; P.ambushT = 0; ftxt(e.x, e.y - 30, 'Hinterhalt!', '#c9a0ff', 16); }
  let crit = false;
  if (P.windT > 0 && !o.noCrit) { crit = true; d *= SPECIALS.wind.w[(G.run.sp[1].lv || 1) - 1]; }
  else if (!o.noCrit && rnd() < st.crit + (o.critAdd || 0)) { crit = true; d *= st.critD; }
  if (!o.noStatus) d *= react(e, el, d, o);
  return edmg(e, d, el, crit, o);
}
function edmg(e, d, el, crit, o) {
  o = o || {}; if (e.dead) return 0; const P = G.P, st = P.st;
  if (e.shield > 0) { const a = Math.min(e.shield, d); e.shield -= a; d -= a; if (d <= 0) { e.flash = 0.06; return 0; } }
  e.hp -= d; e.flash = 0.1; G.run.stats.dmg += d;
  if (!o.quiet) ftxt(e.x, e.y - e.r - 6, Math.round(d), crit ? '#ffd24a' : EL_COL[el] || '#fff', crit ? 22 : 14);
  if (o.kb) pushE(e, o.kb[0], o.kb[1]);
  if (P.leechT > 0 && !o.noLife) healRaw(d * P.leechV);
  if (crit) { fxBurst(e.x, e.y, 4, '#ffd24a', 140, 3, 0.3); sfx('crit'); } else if (!o.quiet) sfx('hit');
  if (o.src === 'atk' && !o.noHooks) safe(() => onAtkHit(e, d, crit, o));
  if (e.hp <= 0) { kill(e, o); return d; }
  if (ct('totenkopf') && !e.boss && e.hp < e.maxHp * cv('totenkopf')) { ftxt(e.x, e.y - 30, 'Hinrichtung', '#e8e8e8', 15); e.hp = 0; kill(e, o); }
  return d;
}
function splash(x, y, r, mult, el, o, except) {
  let n = 0; for (const e of G.enemies.slice()) { if (e === except || e.dead) continue; if (Math.hypot(e.x - x, e.y - y) < r + e.r) { n++; ehit(e, mult, el, Object.assign({}, o)); } } return n;
}
function blast(x, y, r, mult, el, s) {
  s = s || {}; fxRing(x, y, r, EL_COL[el], 0.4, 6); fxFlash(x, y, r * 0.8, EL_COL[el], 0.25); fxBurst(x, y, 10, EL_COL[el], 260, 4); shake(Math.min(9, r / 25));
  for (const e of G.enemies.slice()) {
    if (e.dead) continue; const d = Math.hypot(e.x - x, e.y - y); if (d > r + e.r) continue;
    const a = Math.atan2(e.y - y, e.x - x);
    ehit(e, mult, el, { src: 'skill', kb: s.kb ? [a, s.kb] : null, noHooks: true });
    if (e.dead) continue;
    if (s.stun) status(e, 'stun', s.stun); if (s.freeze) status(e, 'freeze', s.freeze); if (s.root) status(e, 'root', s.root);
  }
}

/* ---------- Reaktionen ---------- */
function rtext(e, s, el) { ftxt(e.x, e.y - e.r - 24, s, EL_COL[el] || '#fff', 17); }
function react(e, el, d, o) {
  const P = G.P, st = P.st, fb = 1 + st.react; let m = 1;
  switch (el) {
    case 'Feuer':
      if (e.frozenT > 0) { m = 1.6 * fb; e.frozenT = 0; rtext(e, 'Schmelzen!', 'Feuer'); fxBurst(e.x, e.y, 8, '#ff9a4a', 200, 4); }
      else status(e, 'burn', 3, st.atk * 0.22);
      if (e.wet > 0) { e.wet = 0; m *= 1.15; rtext(e, 'Dampf', 'Wasser'); fxBurst(e.x, e.y, 6, '#dfefff', 120, 5, 0.6); }
      break;
    case 'Wasser': status(e, 'wet', 4); if (e.burn > 0) { e.burn = 0; } break;
    case 'Eis':
      if (e.wet > 0) { e.wet = 0; status(e, 'freeze', 1.3); m = 1.15 * fb; rtext(e, 'Gefroren!', 'Eis'); fxBurst(e.x, e.y, 8, '#cdf4ff', 180, 4); }
      else status(e, 'chill', 2.5);
      break;
    case 'Blitz':
      if (e.wet > 0) {
        e.wet = 0; m = fb; rtext(e, 'Überladung!', 'Blitz'); status(e, 'stun', 0.7);
        const base = d * 0.9 * fb; for (const o2 of G.enemies.slice()) { if (o2 === e || o2.dead) continue; if (Math.hypot(o2.x - e.x, o2.y - e.y) < 110) { fxLine(e.x, e.y, o2.x, o2.y, '#ffdf3d', 0.18, 3, 6); edmg(o2, base, 'Blitz', false, { quiet: false, noHooks: true }); } }
        fxRing(e.x, e.y, 110, '#ffdf3d', 0.3, 5);
      } else if (rnd() < 0.12) status(e, 'stun', 0.3);
      break;
    case 'Erde':
      if (e.frozenT > 0) { m = 2.0 * fb; e.frozenT = 0; rtext(e, 'Splitter!', 'Eis'); fxBurst(e.x, e.y, 10, '#cdf4ff', 240, 4); }
      else if (e.wet > 0) { e.wet = 0; rtext(e, 'Schlamm!', 'Erde'); G.zones.push({ side: 'p', kind: 'mud', x: e.x, y: e.y, r: 75, t: 3.5, dps: 0, el: 'Erde', slow: 0.5, tick: 0 }); }
      else if (rnd() < 0.12) status(e, 'stun', 0.35);
      break;
    case 'Luft':
      if (e.burn > 0 && !(e.rcd > 0)) {
        e.rcd = 0.6; rtext(e, 'Feuersturm!', 'Feuer'); m = fb; fxRing(e.x, e.y, 130, '#ff7a33', 0.35, 5);
        for (const o2 of G.enemies.slice()) { if (o2 === e || o2.dead) continue; if (Math.hypot(o2.x - e.x, o2.y - e.y) < 130) { status(o2, 'burn', 3, e.burnDps || st.atk * 0.22); edmg(o2, d * 0.5 * fb, 'Feuer', false, { noHooks: true }); } }
      }
      break;
  }
  return m;
}

/* ---------- Treffer-Karten ---------- */
function onAtkHit(e, d, crit, o) {
  const P = G.P, st = P.st; P.hits++;
  if (ct('flamme')) status(e, 'burn', 3, st.atk * cv('flamme'));
  if (ct('netz')) status(e, 'slow', cv('netz', 'w'), cv('netz'));
  if (ct('hammer') && rnd() < cv('hammer')) { status(e, 'stun', 0.7); fxBurst(e.x, e.y, 3, '#ffffff', 120, 3, 0.25); }
  if (ct('verfall')) status(e, 'decay', 4, { max: cv('verfall', 'w'), dps: st.atk * cv('verfall') });
  let nj = ct('kette') ? cv('kette') : 0;
  if (nj) chainFrom(e, nj + (st.set.Blitz >= 4 ? 1 : 0), cv('kette', 'w'), o.mult || 1);
  if (ct('entladung') && P.hits % cv('entladung', 'w') === 0) {
    fxFlash(e.x, e.y, 90, '#ffdf3d', 0.3); fxRing(e.x, e.y, 110, '#ffdf3d', 0.3, 6);
    for (const o2 of G.enemies.slice()) if (!o2.dead && Math.hypot(o2.x - e.x, o2.y - e.y) < 110 + o2.r) { ehit(o2, cv('entladung'), 'Blitz', { src: 'card', noHooks: true }); status(o2, 'stun', 0.5); }
    ftxt(e.x, e.y - 40, 'Entladung!', '#ffdf3d', 17);
  }
  if (crit && ct('funke') && rnd() < cv('funke', 'w')) { status(e, 'stun', 0.6); chainFrom(e, 1, 0.5, o.mult || 1); }
  if (crit && st.set.Blitz >= 4) for (let i = 0; i < 3; i++) P.sc[i] = Math.max(0, P.sc[i] - 0.5);
  if (crit && P.hero.id === 'Hedi') { P.invuln = Math.max(P.invuln, 1.2); P.hedi = 1.2; }
  if (P.hero.id === 'Merana' && o.src === 'atk' && P.hits % 5 === 0) summonAlly('qualle');
}
function chainFrom(e, n, frac, mult) {
  let cur = e; const hitL = [e];
  for (let i = 0; i < n; i++) {
    let best = null, bd = 230;
    for (const t of G.enemies) { if (t.dead || hitL.includes(t)) continue; const d = Math.hypot(t.x - cur.x, t.y - cur.y); if (d < bd) { bd = d; best = t; } }
    if (!best) break; hitL.push(best);
    fxLine(cur.x, cur.y, best.x, best.y, '#ffdf3d', 0.16, 3, 7);
    ehit(best, mult * frac, 'Blitz', { src: 'chain', noHooks: true }); cur = best;
  }
}

/* ---------- Tod, Beute ---------- */
function kill(e, o) {
  if (e.dead) return; e.dead = true; const P = G.P, R = G.run;
  R.stats.kills++; fxBurst(e.x, e.y, e.boss ? 40 : 10, EL_COL[e.el] || '#fff', e.boss ? 380 : 220, e.boss ? 7 : 4, 0.6); sfx(e.boss ? 'bossdie' : 'kill');
  if (e.boss) { fxRing(e.x, e.y, 300, EL_COL[e.el], 0.8, 8); shake(14); G.hitstop = 0.25; }
  const g = Math.round((e.gold || 0) * P.st.goldM * (e.elite ? 2.5 : 1) * (e.boss ? 1 : 1));
  const n = Math.min(8, Math.max(1, Math.ceil(g / 4)));
  for (let i = 0; i < n && g > 0; i++) G.pick.push({ k: 'gold', x: e.x, y: e.y, vx: rr(-120, 120), vy: rr(-120, 120), v: Math.max(1, Math.round(g / n)), t: 0 });
  if (rnd() < (e.elite ? 0.3 : 0.035)) dropInstant(e.x, e.y);
  if (rnd() < (e.elite ? 0.5 : 0.04)) G.pick.push({ k: 'heart', x: e.x, y: e.y, vx: rr(-60, 60), vy: rr(-60, 60), v: 0.07, t: 0 });
  soulGain(e.boss ? 8 : e.elite ? 3 : 1);
  if (ct('gezeiten') && (G.t - (P.lastGez || -9)) > 0.4) { P.lastGez = G.t; heal(P.st.maxHp * cv('gezeiten')); }
  if (P.st.set.Feuer >= 4 && e.burn > 0) { fxRing(e.x, e.y, 95, '#ff7a33', 0.35, 5); for (const o2 of G.enemies.slice()) if (!o2.dead && o2 !== e && Math.hypot(o2.x - e.x, o2.y - e.y) < 95 + o2.r) ehit(o2, 0.9, 'Feuer', { src: 'card', noHooks: true }); }
  if (e.def && e.def.split) for (let i = 0; i < 2; i++) { const c = spawnEnemy(e.def.split, e.x + rr(-14, 14), e.y + rr(-14, 14), { instant: true }); if (c) { c.kx = rr(-200, 200); c.ky = rr(-200, 200); } }
  if (e.aff && e.aff.includes('explosiv')) tele({ sh: 'c', x: e.x, y: e.y, r: 100, t: 0.8, dmg: e.dmg * 1.3, el: e.el, side: 'e' });
  G.ev('kill', e);
  if (e.boss) bossDown(e);
}
