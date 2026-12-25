'use strict';
/* ============================================================
   Kampf: Spieler, Waffen, Fähigkeiten, Karteneffekte, Geschosse, Zonen
   ============================================================ */
function makePlayer() {
  const R = G.run, h = R.hero;
  const P = {
    x: CX, y: AR.y1 - 90, vx: 0, vy: 0, kbx: 0, kby: 0, r: 14, face: -PI / 2, hero: h, el: heroEl(), w: WPN[h.wpn], hp: R.hp, shield: 0, shT: 0, iframes: 1,
    roll: 0, rollDir: 0, rollCh: 0, rollT: 0, atkCd: 0, atkN: 0, combo: 0, hits: 0, sc: [0, 0, 0], souls: 0, runT: 0, lastAtk: 0, ambush: 1, ambushT: 0,
    buffs: [], bf: { aspd: 0, spd: 0, dmg: 0 }, flags: {}, slowT: 0, slowV: 0, rootT: 0, stunT: 0, burnT: 0, burnDps: 0, decayT: 0, decayDps: 0, flash: 0, dash: null, leap: null,
    dead: false, invuln: 0, ct: { welle: 3, blitz: 2, fels: 3, tornado: 4, horn: 4, ring: 0, wirbel: 0 }, crAng: 0, crCd: [0, 0, 0, 0], spAng: 0, spCd: [0.4, 0.8], lastGez: -9, castT: 0, hzT: 0, ice: false, st: null, moving: false
  };
  G.P = P; computeStats(); P.hp = Math.min(P.hp, P.st.maxHp); P.rollCh = P.st.rollCh; return P;
}
function aimPt(range) {
  const P = G.P, I = G.input; let dx = I.tx - P.x, dy = I.ty - P.y; const d = Math.hypot(dx, dy) || 1;
  if (range && d > range) { dx *= range / d; dy *= range / d; }
  return { x: clamp(P.x + dx, AR.x0 + 20, AR.x1 - 20), y: clamp(P.y + dy, AR.y0 + 20, AR.y1 - 20) };
}
function nearestEnemy(x, y, maxd, f) {
  let best = null, bd = maxd || 1e9;
  for (const e of G.enemies) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; if (f && !f(e)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
  return best;
}
function inRect(x, y, r, q) { const cx = clamp(x, q.x, q.x + q.w), cy = clamp(y, q.y, q.y + q.h); return (x - cx) * (x - cx) + (y - cy) * (y - cy) < r * r; }
function pushOut(e) {
  for (const q of G.rects) {
    const cx = clamp(e.x, q.x, q.x + q.w), cy = clamp(e.y, q.y, q.y + q.h); const dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy;
    if (d2 < e.r * e.r) {
      if (d2 > 0.0001) { const d = Math.sqrt(d2), p = e.r - d; e.x += dx / d * p; e.y += dy / d * p; }
      else { const l = e.x - q.x, r = q.x + q.w - e.x, t = e.y - q.y, b = q.y + q.h - e.y, m = Math.min(l, r, t, b); if (m === l) e.x = q.x - e.r; else if (m === r) e.x = q.x + q.w + e.r; else if (m === t) e.y = q.y - e.r; else e.y = q.y + q.h + e.r; }
    }
  }
}
function clampArena(e) { e.x = clamp(e.x, AR.x0 + e.r, AR.x1 - e.r); e.y = clamp(e.y, AR.y0 + e.r, AR.y1 - e.r); }

/* ---------- Spieler-Update ---------- */
function updatePlayer(dt) {
  const P = G.P, st = P.st, I = G.input; if (P.dead) return;
  P.pdCd = Math.max(0, (P.pdCd || 0) - dt); P.shT2 = Math.max(0, (P.shT2 || 0) - dt); P.iframes = Math.max(0, P.iframes - dt); P.invuln = Math.max(0, P.invuln - dt); P.flash = Math.max(0, P.flash - dt); P.atkCd -= dt; P.castT -= dt;
  for (let i = 0; i < 3; i++) if (P.sc[i] > 0) P.sc[i] = Math.max(0, P.sc[i] - dt);
  if (G.t - P.lastAtk > 1.3) { P.combo = 0; P.rk = 0; }
  P.bf = { aspd: 0, spd: 0, dmg: 0 }; P.flags = {}; if (P.ladderT > 0) P.bf.aspd += 0.3;
  for (const b of P.buffs) {
    b.t -= dt; if (b.t > 0) { P.bf.aspd += b.aspd || 0; P.bf.spd += b.spd || 0; P.bf.dmg += b.dmg || 0; if (b.flag) P.flags[b.flag] = 1; if (b.aura) { b.at = (b.at || 0) - dt; if (b.at <= 0) { b.at = 0.5; fxRing(P.x, P.y, b.aura.r, EL_COL[b.aura.el], 0.4, 3); splash(P.x, P.y, b.aura.r, b.aura.dps * 0.5, b.aura.el, { src: 'zone', noHooks: true, noCrit: true }); } } }
  }
  P.buffs = P.buffs.filter(b => b.t > 0);
  if (P.shT > 0) { P.shT -= dt; if (P.shT <= 0) P.shield = 0; }
  if (P.rollCh < st.rollCh) { P.rollT += dt; if (P.rollT >= st.rollCd) { P.rollT = 0; P.rollCh++; } } else P.rollT = 0;
  P.slowT -= dt; P.rootT -= dt; P.stunT -= dt;
  if (P.burnT > 0) { P.burnT -= dt; P.burnTick = (P.burnTick || 0) - dt; if (P.burnTick <= 0) { P.burnTick = 0.5; dotP(P.burnDps * 0.5); } }
  if (P.decayT > 0) { P.decayT -= dt; P.decTick = (P.decTick || 0) - dt; if (P.decTick <= 0) { P.decTick = 0.5; dotP(P.decayDps * 0.5); } }
  P.face = Math.atan2(I.ty - P.y, I.tx - P.x);
  if (P.stunT <= 0) {
    if (I.roll) { I.roll = false; doRoll(); } else I.roll = false;
    for (let i = 0; i < 3; i++) if (I.skill[i]) { I.skill[i] = false; castSpecial(i); }
  } else { I.roll = false; I.skill = [false, false, false]; }
  if (I.pot) { I.pot = false; usePotion(); }
  // Bewegung
  let mx = I.mx, my = I.my; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  if (P.stunT > 0 || P.rootT > 0) { mx = 0; my = 0; }
  P.moving = ml > 0.1 && P.roll <= 0;
  if (P.dash) {
    const d = P.dash; d.t += dt; P.vx = d.vx; P.vy = d.vy; P.iframes = Math.max(P.iframes, 0.1);
    for (const e of G.enemies) { if (e.dead || d.hit.includes(e) || e.spawn > 0 || e.inv > 0) continue; if (Math.hypot(e.x - P.x, e.y - P.y) < P.r + e.r + 18) { d.hit.push(e); ehit(e, d.s.dmg, d.s.el, { src: 'skill', noHooks: true, kb: [Math.atan2(d.vy, d.vx), 220] }); } }
    if (d.t >= d.T) P.dash = null;
  } else if (P.leap) {
    const l = P.leap; l.t += dt; const k = Math.min(1, l.t / l.T); P.x = lerp(l.sx, l.tx, k); P.y = lerp(l.sy, l.ty, k); P.z = Math.sin(k * PI) * 70; P.iframes = Math.max(P.iframes, 0.1); P.vx = P.vy = 0;
    if (k >= 1) { P.z = 0; blast(P.x, P.y, l.s.r, l.s.dmg, l.s.el, { stun: l.s.stun, kb: 260 }); P.leap = null; sfx('slam'); }
  } else if (P.roll > 0) {
    P.roll -= dt; P.vx = Math.cos(P.rollDir) * st.rollDist / 0.26; P.vy = Math.sin(P.rollDir) * st.rollDist / 0.26;
    if (ct('flammenspur')) { P.trailT -= dt; if (P.trailT <= 0) { P.trailT = 0.05; G.zones.push({ side: 'p', kind: 'fire', x: P.x, y: P.y, r: 30, t: 2.5, dps: cv('flammenspur'), el: 'Feuer', tick: 0.2 }); } }
    if (P.roll <= 0) rollEnd();
  } else {
    P.runT = P.moving ? Math.min(2, P.runT + dt) : 0;
    let spd = st.spd * (1 + P.bf.spd); if (P.slowT > 0 && P.hero.id !== 'Kenta') spd *= 1 - P.slowV;
    if (P.hero.id === 'Varo') spd *= 1 + 0.4 * Math.min(1, P.runT / 1.2);
    if (P.hero.id === 'Koro' && P.hp < st.maxHp * 0.5) spd *= 1.15;
    if (P.laser) spd *= 0.5;
    const tvx = mx * spd, tvy = my * spd, k = P.ice ? Math.min(1, dt * 2.2) : Math.min(1, dt * 18);
    P.vx += (tvx - P.vx) * k; P.vy += (tvy - P.vy) * k;
  }
  P.x += (P.vx + P.kbx) * dt; P.y += (P.vy + P.kby) * dt; P.kbx *= Math.exp(-8 * dt); P.kby *= Math.exp(-8 * dt);
  pushOut(P); clampArena(P);
  // Gefahrenzonen
  P.ice = false; P.hzT -= dt;
  for (const h of G.haz) {
    if (Math.hypot(P.x - h.x, P.y - h.y) > h.r) continue;
    if (h.kind === 'ice') P.ice = true;
    else if (h.kind === 'water') { if (P.hero.id !== 'Kenta') { P.slowT = Math.max(P.slowT, 0.15); P.slowV = 0.3; } }
    else if (h.kind === 'thorn') { if (P.hero.id !== 'Kenta') { P.slowT = Math.max(P.slowT, 0.15); P.slowV = 0.25; } if (P.hzT <= 0) { P.hzT = 0.6; hurtP(6 * G.sc.dmg, 'Erde', {}); } }
    else if (h.kind === 'lava') { if (P.hzT <= 0) { P.hzT = 0.6; hurtP(9 * G.sc.dmg, 'Feuer', {}); } }
  }
  // Angriff
  if (I.fire && P.atkCd <= 0 && !P.dash && !P.leap && P.stunT <= 0 && P.roll <= 0) attack();
  cardTick(dt);
}
function perfectDodge() {
  const P = G.P; if (P.dead || P.roll <= 0 || P.pdCd > 0) return; P.pdCd = 0.8;
  P.buffs = P.buffs.filter(b => !b.pd); P.buffs.push({ t: 3, dmg: 0.15, pd: true }); for (let i = 0; i < 3; i++) P.sc[i] = Math.max(0, P.sc[i] - 1);
  ftxt(P.x, P.y - 44, 'Ausweichen!', '#9fe6ff', 17); fxRing(P.x, P.y, 44, '#9fe6ff', 0.3, 4); sfx('perfect'); G.run.stats.dodges++;
}
function dotP(amt) {
  const P = G.P; if (P.dead || amt <= 0) return; amt *= P.st.taken * 60 / (60 + armNow());
  if (P.shield > 0) { const a = Math.min(P.shield, amt); P.shield -= a; amt -= a; }
  P.hp -= amt; if (amt > 0.5) ftxt(P.x, P.y - 24, Math.round(amt), '#ff8a8a', 12); if (P.hp <= 0) playerDeath();
}
function hurtP(amt, el, o) {
  const P = G.P; if (P.dead || P.iframes > 0 || P.invuln > 0) return 0; o = o || {}; const st = P.st;
  amt *= st.taken * 60 / (60 + armNow()); if (P.guardT > 0) amt *= P.guardF;
  if (P.shield > 0) { const a = Math.min(P.shield, amt); P.shield -= a; amt -= a; if (amt <= 0) { P.iframes = 0.3; fxRing(P.x, P.y, 28, '#9fd0ff', 0.2, 3); sfx('block'); return 0; } }
  P.hp -= amt; P.iframes = 0.5; P.flash = 0.2; G.run.stats.taken += amt; shake(Math.min(10, 3 + amt / 8)); sfx('hurt'); ftxt(P.x, P.y - 26, Math.round(amt), '#ff5a5a', 18);
  if (o.kb) { const a = o.kb[0]; P.kbx += Math.cos(a) * o.kb[1]; P.kby += Math.sin(a) * o.kb[1]; }
  fxBurst(P.x, P.y, 6, '#ff5a5a', 160, 3);
  if (o.fx === 'root') P.rootT = Math.max(P.rootT, 0.9);
  else if (o.fx === 'chill' && P.hero.id !== 'Kenta') { P.slowT = 1.5; P.slowV = 0.35; }
  else if (o.fx === 'decay') { P.decayT = 3; P.decayDps = amt * 0.4; }
  else if (o.fx === 'stun') P.stunT = Math.max(P.stunT, 0.5);
  if (el === 'Feuer' && !o.nofire) { P.burnT = 2; P.burnDps = amt * 0.2; }
  if (P.hp <= 0) playerDeath();
  return amt;
}
function playerDeath() {
  const P = G.P, R = G.run; if (P.dead) return;
  if (R.revive > 0) {
    R.revive--; P.hp = P.st.maxHp * 0.4; P.iframes = 2.5; P.invuln = 2; ftxt(P.x, P.y - 40, 'Zweite Chance!', '#ffd24a', 22);
    blast(P.x, P.y, 300, 0, 'Neutral', { stun: 2, kb: 500 }); fxRing(P.x, P.y, 300, '#ffd24a', 0.6, 8); sfx('revive'); return;
  }
  P.dead = true; P.hp = 0; G.mode = 'dead'; sfx('death'); fxBurst(P.x, P.y, 30, '#ff5a5a', 300, 5, 0.8); G.ev('death');
}
function usePotion() {
  const P = G.P, R = G.run; if (R.pot <= 0 || P.hp >= P.st.maxHp - 0.5 || P.dead) return;
  R.pot--; heal(P.st.maxHp * P.st.potHeal); fxRing(P.x, P.y, 40, '#6dff9a', 0.4, 4); sfx('potion');
}

/* ---------- Rolle ---------- */
function doRoll() {
  const P = G.P, I = G.input, st = P.st; if (P.rollCh <= 0 || P.roll > 0 || P.dash || P.leap) return;
  P.rollCh--; const ml = Math.hypot(I.mx, I.my); P.rollDir = ml > 0.1 ? Math.atan2(I.my, I.mx) : P.face + PI;
  if (ml <= 0.1) P.rollDir = P.face;
  P.roll = 0.26; P.iframes = Math.max(P.iframes, 0.32); sfx('roll'); fxBurst(P.x, P.y, 5, '#cfd6e8', 120, 3, 0.3);
  if (ct('ring') && P.ct.ring <= 0) { P.ct.ring = 0.8; blast(P.x, P.y, 115, cv('ring'), 'Neutral', { kb: 260 }); }
  if (ct('wurzel')) {
    for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 130 + e.r) { status(e, 'root', cv('wurzel')); if (cv('wurzel', 'w')) ehit(e, cv('wurzel', 'w'), 'Erde', { src: 'card', noHooks: true }); }
    fxRing(P.x, P.y, 130, '#b98f55', 0.4, 5);
  }
  if (st.set.Erde >= 4) { P.shield = Math.max(P.shield, 60); P.shT = 1.5; }
  if (st.set.Luft >= 4) blast(P.x, P.y, 105, 0, 'Luft', { kb: 320 });
}
function rollEnd() {
  const P = G.P; if (P.hero.id === 'Sylra') P.afterRoll = 1.5;
  if (ct('wirbel') && P.ct.wirbel <= 0) {
    P.ct.wirbel = 3; const r = cv('wirbel', 'w'); fxRing(P.x, P.y, r, '#9ff0c8', 0.5, 5);
    G.zones.push({ side: 'p', kind: 'pull', x: P.x, y: P.y, r, t: 0.5, force: 700, dps: 0, el: 'Luft', tick: 9 });
    later(0.5, () => splash(P.x, P.y, 60, cv('wirbel'), 'Luft', { src: 'card', noHooks: true }));
  }
}

/* ---------- Angriffe ---------- */
function attack() {
  const P = G.P, w = P.w, st = P.st, a = P.face;
  P.atkN++; P.lastAtk = G.t; P.atkCd = 1 / (w.rate * st.aspd * (1 + P.bf.aspd));
  if (w.kind === 'melee') { sfx('swing'); melee(w, a); if (w.dbl) later(w.dbl, () => { if (!P.dead) { sfx('swing'); melee(w, a, { extra: true }); } }); }
  else if (w.kind === 'proj') { sfx('shoot'); projAtk(w, a); }
  else if (w.kind === 'ground') groundAtk(w);
  else if (w.kind === 'shadow') shadowAtk(w, a);
  if (ct('eispfeil') && P.atkN % cv('eispfeil', 'w') === 0) fireProj(a, cv('eispfeil'), 'Eis', { spd: 920, r: 8, pierce: 99, life: 0.7, vis: 'ice', src: 'card', noHooks: true });
  if (ct('faecher')) { const n = cv('faecher', 'w'); for (let i = 0; i < n; i++) fireProj(a + (i - (n - 1) / 2) * 0.4, cv('faecher'), 'Luft', { spd: 660, r: 7, pierce: 1, life: 0.5, vis: 'wind', src: 'card', noHooks: true }); }
}
function melee(w, a, ex) {
  const P = G.P, hid = P.hero.id; ex = ex || {}; let cm = ex.mult || 1, rg = w.range, arc = w.arc, step = null;
  if (w.steps && !ex.extra) { step = w.steps[P.combo % w.steps.length]; P.combo++; cm *= step.m || 1; rg *= step.r || 1; arc = Math.min(TAU, arc * (step.a || 1)); if (step.cd) P.atkCd *= step.cd; }
  fxSlash(P.x, P.y, a, rg, arc, EL_COL[P.el]); const hit = [];
  for (const e of G.enemies.slice()) {
    if (e.dead || e.spawn > 0 || e.inv > 0) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > rg + e.r) continue;
    const ea = Math.atan2(e.y - P.y, e.x - P.x); if (arc < TAU - 0.1 && Math.abs(adiff(ea, a)) > arc / 2 && d > e.r + 30) continue;
    ehit(e, w.mult * cm, P.el, { src: 'atk', kb: [ea, w.kb || 150] }); hit.push(e);
  }
  if (step && step.rage) { P.buffs = P.buffs.filter(b => b.id !== 'rage'); P.buffs.push({ id: 'rage', t: 3, aspd: 0.2 }); ftxt(P.x, P.y - 34, 'Raserei!', '#ff7a33', 14); }
  if (step && step.quake) blast(P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, 110, 1.2, 'Erde', { stun: 0.4, kb: 200 });
  if (w.shock3 && !ex.extra) {
    if (hit.length) { P.rk = (P.rk || 0) + 1; if (P.rk % 3 === 0) { for (const e of hit) if (!e.dead) status(e, 'stun', 0.75); fxRing(P.x + Math.cos(a) * 50, P.y + Math.sin(a) * 50, 90, '#ffdf3d', 0.3, 5); ftxt(P.x, P.y - 34, 'Schock!', '#ffdf3d', 15); } } else P.rk = 0;
  }
  if (hid === 'Koro' && !ex.extra && P.hp < P.st.maxHp * 0.5) fireProj(a, 0.7, 'Erde', { spd: 640, r: 10, life: 0.7, vis: 'rock', src: 'skill', noHooks: true });
}
function fireProj(a, mult, el, o) {
  const P = G.P; o = o || {}; const ox = o.x !== undefined ? o.x : P.x + Math.cos(a) * 18, oy = o.y !== undefined ? o.y : P.y + Math.sin(a) * 18, spd = o.spd || 700;
  G.pb.push({ x: ox, y: oy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, spd, a, r: o.r || 6, mult, el, life: o.life || 0.8, life0: o.life || 0.8, pierce: o.pierce || 0, hits: [], vis: o.vis || 'orb', aoe: o.aoe || 0, boom: o.boom || false, ret: false, src: o.src || 'atk', noHooks: o.noHooks || false, kb: o.kb || 130, stun: o.stun || 0, t: 0 });
}
function projAtk(w, a) {
  const P = G.P, R = G.run, hid = P.hero.id; let n = w.n || 1, mult = w.mult, vis = w.vis;
  if (w.fan) n = 2 + (R.sp[0] || R.sp[2] ? 1 : 0);
  if (hid === 'Sylra' && P.afterRoll > 0) { mult *= 1.6; vis = 'wind'; }
  for (let i = 0; i < n; i++) { const off = n > 1 ? (i - (n - 1) / 2) * 0.26 : 0; fireProj(a + off, mult, P.el, { spd: w.spd, r: w.r, pierce: w.pierce || 0, life: w.life, vis, aoe: w.aoe || 0 }); }
}
function groundAtk(w) {
  const P = G.P, p = aimPt(w.rng), dd = Math.hypot(p.x - P.x, p.y - P.y); sfx('swing');
  P.atkCd = (0.5 + dd / 500) / (P.st.aspd * (1 + P.bf.aspd));
  tele({ sh: 'c', x: p.x, y: p.y, r: w.r, t: 0.2 + 0.6 * dd / 500, side: 'p', mult: w.mult, el: P.el, kb: 150, src: 'atk' });
}
function shadowAtk(w, a) {
  const P = G.P, s = Math.min(1, (P.souls || 0) / 15); sfx('shoot');
  P.atkCd = 1 / ((0.9 + 0.9 * s) * P.st.aspd * (1 + P.bf.aspd));
  fireProj(a, 0.8 + 1.8 * s, P.el, { spd: 380 + 220 * s, r: 8 + 5 * s, life: 1.2, vis: 'shadow', pierce: s > 0.6 ? 1 : 0 });
}

/* ---------- Karten-Ticks ---------- */
function cardTick(dt) {
  const P = G.P, st = P.st, C = P.ct; for (const k in C) if (C[k] > 0) C[k] -= dt;
  const alive = () => G.enemies.filter(e => !e.dead && e.spawn <= 0 && e.inv <= 0);
  if (ct('welle') && C.welle <= 0) { C.welle = cv('welle', 'w'); if (alive().length) { blast(P.x, P.y, 210, cv('welle'), 'Wasser', { kb: 380 }); ftxt(P.x, P.y - 40, 'Flutwelle', '#3d9bff', 14); } else C.welle = 1; }
  if (ct('blitz') && C.blitz <= 0) {
    C.blitz = cv('blitz', 'w'); const l = alive(); if (l.length) { const e = pick(l); fxLine(e.x + rr(-20, 20), e.y - 400, e.x, e.y, '#ffdf3d', 0.2, 4, 14); fxFlash(e.x, e.y, 50, '#ffdf3d', 0.2); sfx('zap'); splash(e.x, e.y, 50, cv('blitz'), 'Blitz', { src: 'card', noHooks: true }); } else C.blitz = 1;
  }
  if (ct('fels') && C.fels <= 0) { C.fels = cv('fels', 'w'); const e = nearestEnemy(P.x, P.y, 700); if (e) tele({ sh: 'c', x: e.x, y: e.y, r: 78, t: 0.55, side: 'p', mult: cv('fels'), el: 'Erde', stun: 0.8, kb: 100 }); else C.fels = 1; }
  if (ct('tornado') && C.tornado <= 0) {
    C.tornado = cv('tornado', 'w'); const e = nearestEnemy(P.x, P.y, 800);
    if (e) { G.zones.push({ side: 'p', kind: 'pull', x: e.x, y: e.y, r: 125, t: 4, force: 380, dps: cv('tornado'), el: 'Luft', tick: 0.25, tor: true }); ftxt(e.x, e.y - 40, 'Tornado', '#9ff0c8', 15); } else C.tornado = 1;
  }
  if (ct('horn') && C.horn <= 0) { C.horn = 16; const v = cv('horn'); P.buffs.push({ t: 6, aspd: v, spd: v * 0.7, dmg: v * 0.8 }); fxRing(P.x, P.y, 120, '#ffd24a', 0.5, 5); ftxt(P.x, P.y - 40, 'Kriegsruf!', '#ffd24a', 16); sfx('horn'); }
  if (ct('eiskristall')) {
    const n = cv('eiskristall'); P.crAng += dt * 2.6;
    for (let k = 0; k < n; k++) {
      if (P.crCd[k] > 0) { P.crCd[k] -= dt; continue; }
      const a = P.crAng + k * TAU / n, cx = P.x + Math.cos(a) * 54, cy = P.y + Math.sin(a) * 54;
      for (const e of G.enemies) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; if (Math.hypot(e.x - cx, e.y - cy) < 14 + e.r && G.t - (e.crT || -9) > 0.6) { e.crT = G.t; ehit(e, cv('eiskristall', 'w'), 'Eis', { src: 'card', noHooks: true, kb: [a, 160] }); } }
      for (let j = G.eb.length - 1; j >= 0; j--) { const b = G.eb[j]; if (Math.hypot(b.x - cx, b.y - cy) < 14 + b.r) { G.eb.splice(j, 1); P.crCd[k] = 4; fxBurst(cx, cy, 6, '#cdf4ff', 150, 3); sfx('block'); break; } }
    }
  }
  if (ct('mensch')) {
    const n = cv('mensch', 'w'); P.spAng += dt * 1.8;
    for (let k = 0; k < n; k++) {
      P.spCd[k] -= dt; if (P.spCd[k] > 0) continue; const a = P.spAng + k * PI, sx = P.x + Math.cos(a) * 46, sy = P.y + Math.sin(a) * 46 - 18;
      const e = nearestEnemy(sx, sy, 520); if (!e) { P.spCd[k] = 0.2; continue; } P.spCd[k] = 0.9;
      fireProj(Math.atan2(e.y - sy, e.x - sx), cv('mensch'), 'Neutral', { x: sx, y: sy, spd: 760, r: 6, life: 0.8, vis: 'spirit', src: 'ally', noHooks: true });
    }
  }
}

/* ---------- Geschosse ---------- */
function explodeP(b) { fxRing(b.x, b.y, b.aoe, EL_COL[b.el], 0.3, 4); fxBurst(b.x, b.y, 8, EL_COL[b.el], 200, 4); sfx('boom'); splash(b.x, b.y, b.aoe, b.mult * 0.7, b.el, { src: 'skill', noHooks: true }, b.last); }
function updatePB(dt) {
  const P = G.P;
  for (let i = G.pb.length - 1; i >= 0; i--) {
    const b = G.pb[i]; if (!b) continue; b.t += dt; b.life -= dt;
    if (b.boom) {
      if (!b.ret && b.t >= b.life0 * 0.5) { b.ret = true; b.hits = []; G.zones.push({ side: 'p', kind: 'pull', x: b.x, y: b.y, r: 125, t: 0.4, force: 600, dps: 0, el: 'Wasser', tick: 9 }); fxRing(b.x, b.y, 125, '#9fd0ff', 0.4, 4); }
      if (b.ret) { const a = Math.atan2(P.y - b.y, P.x - b.x); b.vx = Math.cos(a) * b.spd * 1.05; b.vy = Math.sin(a) * b.spd * 1.05; if (Math.hypot(P.x - b.x, P.y - b.y) < 24) { G.pb.splice(i, 1); continue; } }
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life <= 0 || b.x < AR.x0 - 20 || b.x > AR.x1 + 20 || b.y < AR.y0 - 20 || b.y > AR.y1 + 20) { if (b.aoe && b.life <= 0) explodeP(b); G.pb.splice(i, 1); continue; }
    let dead = false;
    for (const q of G.rects) if (inRect(b.x, b.y, b.r, q)) { if (b.aoe) explodeP(b); dead = true; break; }
    if (dead && !b.boom) { G.pb.splice(i, 1); continue; }
    for (const e of G.enemies) {
      if (e.dead || e.spawn > 0 || e.inv > 0 || b.hits.includes(e)) continue;
      if (Math.hypot(e.x - b.x, e.y - b.y) < b.r + e.r) {
        b.hits.push(e); b.last = e; ehit(e, b.mult, b.el, { src: b.src, noHooks: b.noHooks, kb: [Math.atan2(b.vy, b.vx), b.kb] }); if (b.stun && !e.dead) status(e, 'stun', b.stun);
        if (b.aoe) { explodeP(b); b.pierce = -1; } b.pierce--; if (b.pierce < 0) { dead = true; break; }
      }
    }
    if (dead && !b.boom) G.pb.splice(i, 1);
  }
}
function ebullet(x, y, a, spd, o) {
  o = o || {}; G.eb.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: o.r || 7, dmg: o.dmg || 8, el: o.el || 'Neutral', life: o.life || 4, fx: o.fx, homing: o.homing || 0, spd, t: 0, vis: o.vis || 'orb', acc: o.acc || 0 });
}
function updateEB(dt) {
  const P = G.P;
  for (let i = G.eb.length - 1; i >= 0; i--) {
    const b = G.eb[i]; if (!b) continue; b.t += dt; b.life -= dt;
    if (b.homing && b.t < 2.5) { const ta = Math.atan2(P.y - b.y, P.x - b.x), ca = Math.atan2(b.vy, b.vx), d = adiff(ta, ca), na = ca + clamp(d, -b.homing * dt, b.homing * dt); b.vx = Math.cos(na) * b.spd; b.vy = Math.sin(na) * b.spd; }
    if (b.acc) { const s = Math.hypot(b.vx, b.vy) + b.acc * dt, a = Math.atan2(b.vy, b.vx); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life <= 0 || b.x < AR.x0 - 30 || b.x > AR.x1 + 30 || b.y < AR.y0 - 30 || b.y > AR.y1 + 30) { G.eb.splice(i, 1); continue; }
    let gone = false; for (const q of G.rects) if (inRect(b.x, b.y, b.r, q)) { gone = true; break; }
    if (gone) { fxBurst(b.x, b.y, 3, EL_COL[b.el], 80, 2, 0.2); G.eb.splice(i, 1); continue; }
    if (!P.dead && Math.hypot(P.x - b.x, P.y - b.y) < b.r + P.r * 0.7) { if (P.iframes <= 0 && P.invuln <= 0) { hurtP(b.dmg, b.el, { fx: b.fx, kb: [Math.atan2(b.vy, b.vx), 160] }); G.eb.splice(i, 1); } else if (P.roll > 0 && !b.pd) { b.pd = true; perfectDodge(); } }
  }
}

/* ---------- Telegraphs ---------- */
function tele(o) {
  o.t0 = o.t; o.side = o.side || 'e'; o.sh = o.sh || 'c'; if (o.dmg === undefined) o.dmg = 0; o.el = o.el || 'Neutral'; G.tel.push(o); return o;
}
function resolveTel(tt) {
  const P = G.P, col = EL_COL[tt.el];
  const inside = (px, py, pr) => {
    if (tt.sh === 'c') return Math.hypot(px - tt.x, py - tt.y) < tt.r + pr;
    const dx = px - tt.x, dy = py - tt.y, c = Math.cos(tt.a), s = Math.sin(tt.a), lx = dx * c + dy * s, ly = -dx * s + dy * c; return lx >= -pr && lx <= tt.len + pr && Math.abs(ly) <= tt.w / 2 + pr;
  };
  if (tt.sh === 'c') { fxRing(tt.x, tt.y, tt.r, col, 0.35, 6); fxFlash(tt.x, tt.y, tt.r * 0.9, col, 0.22); fxBurst(tt.x, tt.y, Math.min(14, 4 + tt.r / 12), col, 230, 4); shake(tt.side === 'e' ? 4 : 3); }
  else { const ex = tt.x + Math.cos(tt.a) * tt.len, ey = tt.y + Math.sin(tt.a) * tt.len; fxLine(tt.x, tt.y, ex, ey, col, 0.25, tt.w * 0.9, 0); fxBurst(ex, ey, 6, col, 160, 3); }
  if (tt.dmg > 0 || tt.mult) {
    if (tt.side === 'e') {
      if (!P.dead && inside(P.x, P.y, P.r * 0.4)) { if (P.roll > 0) perfectDodge(); const ka = tt.sh === 'c' ? Math.atan2(P.y - tt.y, P.x - tt.x) : tt.a; hurtP(tt.dmg, tt.el, { fx: tt.fx, kb: [ka, 280] }); }
    } else {
      for (const e of G.enemies.slice()) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; if (inside(e.x, e.y, e.r)) { const ka = Math.atan2(e.y - tt.y, e.x - tt.x); ehit(e, tt.mult, tt.el, { src: tt.src || 'skill', noHooks: !tt.src, kb: tt.kb ? [ka, tt.kb] : null }); if (!e.dead) { if (tt.stun) status(e, 'stun', tt.stun); if (tt.freeze) status(e, 'freeze', tt.freeze); } } }
    }
  }
  if (tt.cb) safe(() => tt.cb(tt));
}
function updateTel(dt) {
  for (let i = G.tel.length - 1; i >= 0; i--) { const t = G.tel[i]; if (!t) continue; t.t -= dt; if (t.t <= 0) { G.tel.splice(i, 1); safe(() => resolveTel(t)); } }
}

/* ---------- Zonen ---------- */
function updateZones(dt) {
  const P = G.P;
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; if (!z) continue; z.t -= dt; if (z.follow) { z.x = P.x; z.y = P.y; }
    if (z.vx) { z.x += z.vx * dt; z.y += z.vy * dt; if (z.x < AR.x0 || z.x > AR.x1) z.vx *= -1; if (z.y < AR.y0 || z.y > AR.y1) z.vy *= -1; }
    if (z.gr && z.r < (z.rmax || 999)) z.r += z.gr * dt;
    if (z.t <= 0) { G.zones.splice(i, 1); continue; }
    if (z.side === 'p') {
      if (z.kind === 'pull') { for (const e of G.enemies) { if (e.dead || e.mass === 0 || e.boss) continue; const d = Math.hypot(z.x - e.x, z.y - e.y); if (d < z.r + e.r && d > 8) { const f = z.force * dt * (e.mass === undefined ? 1 : e.mass) * (e.elite ? 0.6 : 1); e.x += (z.x - e.x) / d * Math.min(f, d); e.y += (z.y - e.y) / d * Math.min(f, d); } } }
      if (z.slow) for (const e of G.enemies) if (!e.dead && Math.hypot(z.x - e.x, z.y - e.y) < z.r + e.r) { e.slowT = Math.max(e.slowT, 0.25); e.slowV = Math.max(e.slowV || 0, z.slow); }
      if (z.block) for (let j = G.eb.length - 1; j >= 0; j--) { const b = G.eb[j]; if (Math.hypot(b.x - z.x, b.y - z.y) < z.r) { fxBurst(b.x, b.y, 4, '#cdf4ff', 120, 3, 0.25); G.eb.splice(j, 1); } }
      if (z.ladder && !P.dead && Math.hypot(z.x - P.x, z.y - P.y) < z.r) P.ladderT = 0.2;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = z.ladder || z.block ? 0.3 : 0.5; if (z.stun) for (const e of G.enemies) if (!e.dead && Math.hypot(z.x - e.x, z.y - e.y) < z.r + e.r) status(e, 'stun', z.stun);
        if (z.dps) for (const e of G.enemies.slice()) if (!e.dead && e.spawn <= 0 && e.inv <= 0 && Math.hypot(z.x - e.x, z.y - e.y) < z.r + e.r) ehit(e, z.dps * (z.tick || 0.5), z.el, { src: 'zone', noHooks: true, noCrit: true });
        if (z.heal && Math.hypot(z.x - P.x, z.y - P.y) < z.r) heal(P.st.maxHp * z.heal * 0.5);
      }
    } else {
      if (z.slow && !P.dead && Math.hypot(z.x - P.x, z.y - P.y) < z.r && P.hero.id !== 'Kenta') { P.slowT = Math.max(P.slowT, 0.25); P.slowV = Math.max(P.slowV, z.slow); }
      z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; if (z.dps && !P.dead && Math.hypot(z.x - P.x, z.y - P.y) < z.r + P.r * 0.5) hurtP(z.dps * 0.5, z.el, { fx: z.fx, nofire: true }); }
    }
  }
  if (G.vortex) { const v = G.vortex; v.t -= dt; if (v.t <= 0) G.vortex = null; else if (!P.dead) { const d = Math.hypot(v.x - P.x, v.y - P.y); if (d > 10) { const f = v.force * dt; P.x += (v.x - P.x) / d * f; P.y += (v.y - P.y) / d * f; } } }
}

/* ---------- Beute, FX ---------- */
function updatePick(dt) {
  const P = G.P, R = G.run;
  for (let i = G.pick.length - 1; i >= 0; i--) {
    const p = G.pick[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-4 * dt); p.vy *= Math.exp(-4 * dt);
    p.x = clamp(p.x, AR.x0 + 8, AR.x1 - 8); p.y = clamp(p.y, AR.y0 + 8, AR.y1 - 8);
    const d = Math.hypot(P.x - p.x, P.y - p.y);
    if (!P.dead && (p.t > 0.35 && (d < P.st.pickR || G.cleared))) { const f = 520 * dt; p.x += (P.x - p.x) / (d || 1) * Math.min(f, d); p.y += (P.y - p.y) / (d || 1) * Math.min(f, d); }
    if (d < 20 && p.t > 0.15 && !P.dead) {
      if (p.k === 'gold') { R.gold += p.v; R.stats.gold += p.v; sfx('gold'); } else if (p.k === 'heart') { heal(P.st.maxHp * p.v); sfx('potion'); } else if (p.k === 'inst') useInstant(p.id);
      G.pick.splice(i, 1);
    }
  }
}
function updateFx(dt) {
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.k === 'part') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= Math.exp(-3 * dt); f.vy *= Math.exp(-3 * dt); } if (f.t >= f.dur) G.fx.splice(i, 1); }
  for (let i = G.txt.length - 1; i >= 0; i--) { const f = G.txt[i]; f.t += dt; f.y -= 38 * dt; if (f.t >= f.dur) G.txt.splice(i, 1); }
  G.cam.sh = Math.max(0, G.cam.sh - dt * 30);
}
