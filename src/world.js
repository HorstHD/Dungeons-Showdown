'use strict';
/* ============================================================
   Welt: Gegner, KI, Bosse
   ============================================================ */
function roomScale() {
  const R = G.run, rm = G.room;
  G.sc = { hp: SCALE.hp[rm.biome] * (1 + SCALE.step * rm.step) * (1 + 0.15 * R.heat) * (1 + R.mod.enemyHp), dmg: SCALE.dmg[rm.biome] * (1 + 0.11 * R.heat), spd: 1 + 0.025 * R.heat };
}
function spawnEnemy(id, x, y, o) {
  o = o || {}; const d = o.def || EN[id]; if (!d) return null; const sc = G.sc;
  const e = {
    id, def: d, n: d.n, x, y, r: d.r, el: d.el, hp: d.hp * sc.hp, maxHp: d.hp * sc.hp, spd: d.spd * sc.spd, dmg: d.dmg * sc.dmg, ai: d.ai, gold: d.gold || 0,
    kx: 0, ky: 0, burn: 0, burnDps: 0, wet: 0, chill: 0, frozenT: 0, stun: 0, root: 0, slowT: 0, slowV: 0, decay: 0, decayT: 0, decayDps: 0, flash: 0, rcd: 0, shield: 0, inv: 0,
    spawn: o.instant ? 0 : 0.6, t: rr(0, 6), cd: rr(0.6, 1.6), lcd: rr(1, 2.5), st: 'move', stT: 0, face: 0, mass: d.mass, fly: d.fly, elite: false, aff: null, boss: false, dead: false, bcd: rr(2, 4), hold: 0, ba: 0, parent: o.parent || null
  };
  G.enemies.push(e); return e;
}
function makeElite(e) {
  const n = G.room.biome >= 2 ? 2 : 1; const aff = [];
  while (aff.length < n) { const a = pick(AFFIX); if (!aff.includes(a)) aff.push(a); }
  e.elite = true; e.aff = aff.map(a => a.id); e.hp *= 3.4; e.maxHp = e.hp; e.dmg *= 1.25; e.r *= 1.3; e.gold *= 2; e.n = aff[0].n + ' ' + e.n;
  if (e.aff.includes('schnell')) e.spd *= 1.4;
  if (e.aff.includes('schild')) e.shield = e.maxHp * 0.35;
  e.affTxt = aff.map(a => a.d).join(' · ');
}
function integrate(e, vx, vy, dt) {
  const mm = moveMul(e); e.x += vx * mm * dt + e.kx * dt; e.y += vy * mm * dt + e.ky * dt; const k = Math.exp(-5 * dt); e.kx *= k; e.ky *= k;
  for (const o of G.enemies) {
    if (o === e || o.dead || o.spawn > 0) continue; const dx = e.x - o.x, dy = e.y - o.y, m = e.r + o.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
    const d = Math.hypot(dx, dy); if (d < m && d > 0.01) { const p = (m - d) * 0.5 * Math.min(1, dt * 12); e.x += dx / d * p; e.y += dy / d * p; }
  }
  if (!e.fly) {
    const ox = e.x, oy = e.y; pushOut(e); const px = e.x - ox, py = e.y - oy, pl = Math.hypot(px, py);
    if (pl > 0.05 && (vx || vy) && mm > 0) { const nx = px / pl, ny = py / pl, tx = -ny, ty = nx, sp = Math.hypot(vx, vy) * mm; let sg = vx * tx + vy * ty; sg = Math.abs(sg) > sp * 0.25 ? Math.sign(sg) : (e.t > 3 ? 1 : -1); if (vx * nx + vy * ny < 0) { e.x += tx * sg * sp * dt * 0.9; e.y += ty * sg * sp * dt * 0.9; pushOut(e); } }
  }
  clampArena(e);
}
function dotE(e, abs, el) { ehit(e, abs / G.P.st.atk, el, { src: 'dot', noStatus: true, noCrit: true, noHooks: true }); }
function updateEnemies(dt) {
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i]; if (e.dead) { G.enemies.splice(i, 1); continue; }
    safe(() => updEnemy(e, dt));
  }
}
function updEnemy(e, dt) {
  const P = G.P; e.flash = Math.max(0, e.flash - dt); e.rcd -= dt; e.hold -= dt;
  if (e.spawn > 0) { e.spawn -= dt; return; }
  if (e.inv > 0) e.inv -= dt;
  if (e.burn > 0) { e.burn -= dt; e.btk = (e.btk || 0) - dt; if (e.btk <= 0) { e.btk = 0.5; dotE(e, e.burnDps * 0.5, 'Feuer'); if (e.dead) return; } }
  if (e.decay > 0) { e.decayT -= dt; e.dtk = (e.dtk || 0) - dt; if (e.dtk <= 0) { e.dtk = 0.5; dotE(e, e.decayDps * e.decay * 0.5, 'Neutral'); if (e.dead) return; } if (e.decayT <= 0) e.decay = 0; }
  e.wet = Math.max(0, e.wet - dt); e.chill = Math.max(0, e.chill - dt); e.frozenT = Math.max(0, e.frozenT - dt); e.stun = Math.max(0, e.stun - dt); e.root = Math.max(0, e.root - dt); e.slowT = Math.max(0, e.slowT - dt);
  if (e.aff) {
    if (e.aff.includes('regen')) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.01 * dt);
    if (e.aff.includes('aura')) { e.ac = (e.ac || 3) - dt; if (e.ac <= 0) { e.ac = 4.5; for (let k = 0; k < 10; k++) ebullet(e.x, e.y, k * TAU / 10, 200, { dmg: e.dmg * 0.5, el: e.el }); } }
  }
  if (P.dead) { integrate(e, 0, 0, dt); return; }
  if (e.stun > 0 || e.frozenT > 0) { integrate(e, 0, 0, dt); return; }
  switch (e.ai) {
    case 'chase': case 'blink': aiChase(e, dt); break; case 'charge': aiCharge(e, dt); break; case 'shoot': aiShoot(e, dt); break; case 'caster': aiCaster(e, dt); break;
    case 'bomb': aiBomb(e, dt); break; case 'turret': aiTurret(e, dt); break; case 'summon': aiSummon(e, dt); break; case 'boss': aiBoss(e, dt); break;
  }
}
function meleeStrike(e, kb) {
  const P = G.P, d = e.def; const dealt = hurtP(e.dmg, e.el, { kb: [Math.atan2(P.y - e.y, P.x - e.x), kb || 300], fx: d.fx });
  if (dealt > 0 && e.aff && e.aff.includes('vampir')) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.08);
  if (d.zap && dealt > 0) { P.stunT = Math.max(P.stunT, 0.25); fxLine(e.x, e.y, P.x, P.y, '#ffdf3d', 0.15, 3, 6); }
}
function aiChase(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); e.face = a;
  if (e.st === 'wind') { e.stT -= dt; integrate(e, 0, 0, dt); if (e.stT <= 0) { if (dist < d.rng + e.r + P.r + 18) meleeStrike(e); e.st = 'move'; e.cd = rr(0.7, 1.1); } return; }
  if (e.st === 'lwind') { e.stT -= dt; integrate(e, 0, 0, dt); if (e.stT <= 0) { e.st = 'lunge'; e.stT = 0.28; e.la = a; e.lh = false; } return; }
  if (e.st === 'lunge') { e.stT -= dt; integrate(e, Math.cos(e.la) * 460, Math.sin(e.la) * 460, dt); if (!e.lh && dist < e.r + P.r + 8) { e.lh = true; hurtP(e.dmg, e.el, { kb: [e.la, 300] }); } if (e.stT <= 0) { e.st = 'move'; e.lcd = rr(1.8, 2.8); } return; }
  e.cd -= dt; e.lcd -= dt; e.bcd -= dt;
  if (e.ai === 'blink' && e.bcd <= 0 && dist > 150) {
    e.bcd = rr(3, 4.5); fxBurst(e.x, e.y, 8, '#a56bff', 160, 4); const ba = P.face + PI + rr(-0.5, 0.5); e.x = clamp(P.x + Math.cos(ba) * 80, AR.x0 + e.r, AR.x1 - e.r); e.y = clamp(P.y + Math.sin(ba) * 80, AR.y0 + e.r, AR.y1 - e.r); fxBurst(e.x, e.y, 8, '#a56bff', 160, 4);
    e.st = 'wind'; e.stT = (d.wind || 0.4) + 0.15; return;
  }
  const sp = e.spd; let vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
  if (d.lunge) {
    if (dist < 320 && dist > 120 && e.lcd <= 0) { e.st = 'lwind'; e.stT = 0.4; return; }
    if (dist < 280) { const s = Math.sin(G.t * 1.4 + e.t * 5) > 0 ? 1 : -1; vx += Math.cos(a + PI / 2) * sp * 0.7 * s; vy += Math.sin(a + PI / 2) * sp * 0.7 * s; }
  }
  if (dist < d.rng + e.r + P.r + 6 && e.cd <= 0) { e.st = 'wind'; e.stT = d.wind || 0.3; return; }
  integrate(e, vx, vy, dt);
  if (d.trail) { e.tr = (e.tr || 0) - dt; if (e.tr <= 0) { e.tr = 0.45; G.zones.push({ side: 'e', kind: 'fire', x: e.x, y: e.y, r: 24, t: 2.2, dps: e.dmg * 0.8, el: 'Feuer', tick: 0.3 }); } }
}
function aiCharge(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
  switch (e.st) {
    case 'move':
      e.cd -= dt; e.face = a; integrate(e, Math.cos(a) * e.spd, Math.sin(a) * e.spd, dt);
      if (e.cd <= 0 && dist < (d.slam ? 190 : 380)) {
        e.st = 'wind'; e.stT = d.wind; e.la = a;
        if (d.slam) tele({ sh: 'c', x: e.x, y: e.y, r: 125, t: d.wind, dmg: e.dmg * 1.2, el: e.el, side: 'e', cb: t => { for (let k = 0; k < 8; k++) ebullet(t.x, t.y, k * TAU / 8 + 0.2, 220, { dmg: e.dmg * 0.5, el: e.el, vis: 'shard' }); } });
        else tele({ sh: 'l', x: e.x, y: e.y, a, len: d.dspd * d.cdash + e.r, w: e.r * 2, t: d.wind, dmg: 0, el: e.el, side: 'e' });
      }
      break;
    case 'wind': e.stT -= dt; integrate(e, 0, 0, dt); if (e.stT <= 0) { if (d.slam) { e.st = 'rec'; e.stT = 1.0; } else { e.st = 'dash'; e.stT = d.cdash; e.dh = false; } } break;
    case 'dash':
      e.stT -= dt; integrate(e, Math.cos(e.la) * d.dspd, Math.sin(e.la) * d.dspd, dt);
      if (!e.dh && dist < e.r + P.r + 4) { e.dh = true; hurtP(e.dmg, e.el, { kb: [e.la, 420] }); }
      if (d.trail) { e.tr = (e.tr || 0) - dt; if (e.tr <= 0) { e.tr = 0.1; G.zones.push({ side: 'e', kind: 'fire', x: e.x, y: e.y, r: 24, t: 2.2, dps: e.dmg * 0.8, el: 'Feuer', tick: 0.3 }); } }
      if (e.stT <= 0) { e.st = 'rec'; e.stT = 0.8; } break;
    case 'rec': e.stT -= dt; integrate(e, 0, 0, dt); if (e.stT <= 0) { e.st = 'move'; e.cd = rr(1.6, 2.6); } break;
  }
}
function shootPattern(e, pat, a) {
  const d = e.def, o = { dmg: e.dmg, el: e.el, fx: d.fx };
  if (pat === 'single') ebullet(e.x, e.y, a, d.bspd, o);
  else if (pat === 'fan3') for (let k = -1; k <= 1; k++) ebullet(e.x, e.y, a + k * 0.28, d.bspd, o);
  else if (pat === 'ring8') { e.ro = (e.ro || 0) + 0.3; for (let k = 0; k < 8; k++) ebullet(e.x, e.y, e.ro + k * TAU / 8, d.bspd, o); }
  else if (pat === 'sniper') { e.hold = 0.9; tele({ sh: 'l', x: e.x, y: e.y, a, len: 900, w: 12, t: 0.85, dmg: 0, el: e.el, side: 'e', cb: () => { if (!e.dead) ebullet(e.x, e.y, a, d.bspd, { dmg: e.dmg, el: e.el, r: 6, vis: 'needle', fx: 'chill' }); } }); }
  sfx('eshoot');
}
function aiShoot(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); e.face = a; e.cd -= dt; e.bcd -= dt;
  if (e.hold <= 0) {
    let vx = 0, vy = 0;
    if (dist < d.range * 0.55) { vx = -Math.cos(a) * e.spd; vy = -Math.sin(a) * e.spd; }
    else if (dist > d.range * 0.95) { vx = Math.cos(a) * e.spd; vy = Math.sin(a) * e.spd; }
    else { const s = Math.sin(G.t * 0.8 + e.t * 7) > 0 ? 1 : -1; vx = Math.cos(a + PI / 2) * e.spd * 0.5 * s; vy = Math.sin(a + PI / 2) * e.spd * 0.5 * s; }
    integrate(e, vx, vy, dt);
  } else integrate(e, 0, 0, dt);
  if (d.blinkAway && dist < 170 && e.bcd <= 0) { e.bcd = 4; fxBurst(e.x, e.y, 8, EL_COL[e.el], 160, 4); const ba = a + PI + rr(-0.8, 0.8); e.x = clamp(P.x + Math.cos(ba) * 300, AR.x0 + 30, AR.x1 - 30); e.y = clamp(P.y + Math.sin(ba) * 300, AR.y0 + 30, AR.y1 - 30); fxBurst(e.x, e.y, 8, EL_COL[e.el], 160, 4); }
  if (e.cd <= 0 && dist < d.range * 1.15) { e.cd = d.rate * rr(0.9, 1.15); shootPattern(e, d.pat, a); }
}
function aiCaster(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); e.face = a; e.cd -= dt;
  if (e.hold <= 0) {
    let vx = 0, vy = 0; if (dist < d.range * 0.6) { vx = -Math.cos(a) * e.spd; vy = -Math.sin(a) * e.spd; } else if (dist > d.range) { vx = Math.cos(a) * e.spd; vy = Math.sin(a) * e.spd; }
    integrate(e, vx, vy, dt);
  } else integrate(e, 0, 0, dt);
  if (e.cd > 0 || dist > d.range * 1.2) return;
  e.cd = d.rate * rr(0.9, 1.1); e.hold = 0.5; const px = P.x + P.vx * 0.3, py = P.y + P.vy * 0.3; sfx('cast');
  const mk = (x, y, r, cb) => tele({ sh: 'c', x: clamp(x, AR.x0, AR.x1), y: clamp(y, AR.y0, AR.y1), r, t: d.delay, dmg: e.dmg * 1.2, el: e.el, side: 'e', fx: d.fx, cb });
  if (d.spell === 'circle') mk(px, py, d.sr);
  else if (d.spell === 'circle3') { mk(px, py, d.sr); for (let k = 0; k < 2; k++) { const ra = rnd() * TAU; mk(px + Math.cos(ra) * 120, py + Math.sin(ra) * 120, d.sr); } }
  else if (d.spell === 'lines') for (let k = -1; k <= 1; k++) tele({ sh: 'l', x: e.x, y: e.y, a: a + k * 0.28, len: 650, w: 54, t: d.delay, dmg: e.dmg * 1.1, el: e.el, side: 'e', fx: d.fx });
  else if (d.spell === 'meteor') for (let k = 0; k < 3; k++) { const ra = rnd() * TAU, rd = k ? rr(60, 150) : 0; mk(px + Math.cos(ra) * rd, py + Math.sin(ra) * rd, d.sr, t => G.zones.push({ side: 'e', kind: 'fire', x: t.x, y: t.y, r: d.sr * 0.8, t: 3, dps: e.dmg * 0.7, el: 'Feuer', tick: 0.3 })); }
}
function aiBomb(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
  if (e.st === 'fuse') {
    e.stT -= dt; integrate(e, 0, 0, dt);
    if (e.stT <= 0) { e.dead = true; tele({ sh: 'c', x: e.x, y: e.y, r: d.br, t: 0.02, dmg: e.dmg, el: e.el, side: 'e', cb: t => G.zones.push({ side: 'e', kind: 'poison', x: t.x, y: t.y, r: d.br * 0.8, t: 3, dps: e.dmg * 0.4, el: 'Erde', slow: 0.3, tick: 0.4 }) }); }
    return;
  }
  e.face = a; integrate(e, Math.cos(a) * e.spd, Math.sin(a) * e.spd, dt);
  if (dist < d.br * 0.7) { e.st = 'fuse'; e.stT = d.fuse; }
}
function aiTurret(e, dt) {
  const P = G.P, d = e.def, a = Math.atan2(P.y - e.y, P.x - e.x); e.face = a; e.cd -= dt; integrate(e, 0, 0, dt);
  if (e.cd <= 0) { e.cd = d.rate; shootPattern(e, d.pat, a); }
}
function aiSummon(e, dt) {
  const P = G.P, d = e.def, dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1; e.cd -= dt;
  integrate(e, dist < 240 ? -dx / dist * e.spd : 0, dist < 240 ? -dy / dist * e.spd : 0, dt);
  if (e.cd <= 0) { e.cd = d.rate; const cnt = G.enemies.filter(m => m.parent === e && !m.dead).length; if (cnt < d.max) { const ra = rnd() * TAU; fxBurst(e.x, e.y, 8, EL_COL[e.el], 140, 4); spawnEnemy(d.kind, e.x + Math.cos(ra) * 50, e.y + Math.sin(ra) * 50, { parent: e }); } }
}

/* ---------- Bosse ---------- */
function spawnBoss(id) {
  const B = BOSSES[id], R = G.run, rm = G.room;
  const hp = B.hp * SCALE.hp[rm.biome] * (1 + 0.15 * R.heat) * (1 + R.mod.enemyHp);
  const bp = bossSpawnPos(), e = spawnEnemy(id, bp.x, bp.y, { instant: true, def: { n: B.n, el: B.el, hp: 1, spd: B.spd, r: B.r, dmg: B.dmg, ai: 'boss', gold: 70, shape: 'boss_' + id, fly: B.fly, mass: 0 } });
  e.hp = e.maxHp = hp; e.boss = true; e.bid = id; e.bossB = B; e.phase = 1; e.inv = 2.2; e.busy = 2.0; e.acd = 0.5; e.nextSplit = 0.66; e.cc = 0; e.z = 0;
  G.boss = e; G.banner = { t: 3.2, title: B.n, sub: B.t, col: B.col2 }; sfx('boss'); return e;
}
function minions() { return G.enemies.filter(m => !m.dead && !m.boss).length; }
function ring(e, n, spd, o, off, gap) {
  for (let k = 0; k < n; k++) { if (gap && Math.abs(adiff(k * TAU / n + (off || 0), gap.a)) < gap.w) continue; ebullet(e.x, e.y, k * TAU / n + (off || 0), spd, o); }
}
const BOSS_ATK = {
  urwurzel: [
    { id: 'lanes', w: 3, ph: 1, fn(e, ph) {
      const P = G.P, n = ph > 1 ? 7 : 5; const xs = [P.x];
      for (let i = 0; i < n - 1; i++) xs.push(AR.x0 + 60 + (AR.x1 - AR.x0 - 120) * (i + rnd() * 0.7) / (n - 1));
      xs.forEach((x, i) => later(i * 0.12, () => { if (!e.dead) tele({ sh: 'l', x, y: AR.y0, a: PI / 2, len: AR.y1 - AR.y0, w: 76, t: 1.0, dmg: e.dmg * 1.1, el: 'Erde', fx: 'root', side: 'e' }); }));
      if (ph > 1) later(0.8, () => { if (!e.dead) for (let k = 0; k < 2; k++) tele({ sh: 'l', x: AR.x0, y: P.y + (k ? 130 : -130), a: 0, len: AR.x1 - AR.x0, w: 70, t: 1.0, dmg: e.dmg * 1.1, el: 'Erde', fx: 'root', side: 'e' }); });
      return ph > 1 ? 3.0 : 2.4;
    } },
    { id: 'seeds', w: 2, ph: 1, fn(e) {
      const P = G.P; for (let k = 0; k < 3; k++) {
        const x = clamp(P.x + rr(-240, 240), AR.x0 + 60, AR.x1 - 60), y = clamp(P.y + rr(-200, 200), AR.y0 + 60, AR.y1 - 60);
        tele({ sh: 'c', x, y, r: 52, t: 1.3, dmg: e.dmg * 0.6, el: 'Erde', side: 'e', cb: t => { if (!e.dead && minions() < 9) for (let j = 0; j < 2; j++) spawnEnemy('krabbler', t.x + rr(-20, 20), t.y + rr(-20, 20)); } });
      }
      return 2.0;
    } },
    { id: 'spin', w: 3, ph: 1, fn(e, ph) {
      const n = ph > 1 ? 4 : 3; for (let k = 0; k < n; k++) later(k * 0.6, () => { if (!e.dead) { ring(e, ph > 1 ? 18 : 14, 230, { dmg: e.dmg * 0.55, el: 'Erde', vis: 'shard' }, k * 0.22 + rnd() * 0.2); sfx('eshoot'); } });
      return n * 0.6 + 0.8;
    } },
    { id: 'slam', w: 2.5, ph: 1, fn(e, ph) {
      const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x); e.mv = { vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, t: 0.6 };
      later(0.65, () => { if (!e.dead) tele({ sh: 'c', x: e.x, y: e.y, r: 170, t: 0.9, dmg: e.dmg * 1.5, el: 'Erde', side: 'e', cb: t => { ring({ x: t.x, y: t.y }, ph > 1 ? 14 : 10, 210, { dmg: e.dmg * 0.5, el: 'Erde', vis: 'shard' }, rnd()); } }); });
      return 2.4;
    } }
  ],
  gallertkoenig: [
    { id: 'hop', w: 3, ph: 1, fn(e, ph) {
      const n = ph > 1 ? 3 : 2; for (let k = 0; k < n; k++) later(k * 1.3, () => {
        if (e.dead) return; const P = G.P, tx = clamp(P.x + rr(-70, 70), AR.x0 + e.r, AR.x1 - e.r), ty = clamp(P.y + rr(-70, 70), AR.y0 + e.r, AR.y1 - e.r);
        e.jump = { t: 0, T: 0.9, sx: e.x, sy: e.y, tx, ty };
        tele({ sh: 'c', x: tx, y: ty, r: 135, t: 0.95, dmg: e.dmg * 1.4, el: 'Wasser', side: 'e', cb: t => { status(e, 'wet', 0); ring({ x: t.x, y: t.y }, 12, 220, { dmg: e.dmg * 0.4, el: 'Wasser' }, rnd()); } });
      });
      return n * 1.3 + 0.4;
    } },
    { id: 'spritz', w: 3, ph: 1, fn(e, ph) {
      const n = ph > 1 ? 3 : 2; for (let k = 0; k < n; k++) later(k * 0.5, () => { if (e.dead) return; const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x), c = ph > 1 ? 9 : 7; for (let j = 0; j < c; j++) ebullet(e.x, e.y, a + (j - (c - 1) / 2) * 0.16, 310, { dmg: e.dmg * 0.5, el: 'Wasser' }); sfx('eshoot'); });
      return n * 0.5 + 0.8;
    } },
    { id: 'welle', w: 2.5, ph: 1, fn(e) {
      for (let k = 0; k < 2; k++) later(k * 0.9, () => { if (!e.dead) { ring(e, 26, 190, { dmg: e.dmg * 0.5, el: 'Wasser' }, 0, { a: rnd() * TAU - PI, w: 0.34 }); sfx('eshoot'); } });
      return 2.2;
    } }
  ],
  boreas: [
    { id: 'needles', w: 3, ph: 1, fn(e, ph) {
      const n = ph > 1 ? 5 : 4; for (let w = 0; w < 3; w++) later(w * 0.7, () => { if (e.dead) return; const P = G.P; for (let k = 0; k < n; k++) { const x = clamp(P.x + P.vx * 0.4 + (k ? rr(-200, 200) : 0), AR.x0 + 20, AR.x1 - 20), y = clamp(P.y + P.vy * 0.4 + (k ? rr(-180, 180) : 0), AR.y0 + 20, AR.y1 - 20); tele({ sh: 'c', x, y, r: 56, t: 0.85, dmg: e.dmg, el: 'Eis', fx: 'chill', side: 'e' }); } sfx('cast'); });
      return 2.9;
    } },
    { id: 'vortex', w: 2, ph: 1, fn(e, ph) {
      G.vortex = { x: CX, y: CY, t: 3.2, force: ph > 1 ? 190 : 150 }; G.zones.push({ side: 'e', kind: 'frost', x: CX, y: CY, r: 75, t: 3.2, dps: e.dmg * 1.2, el: 'Eis', tick: 0.3, fx: 'chill' });
      e.mv = { vx: (CX - e.x) * 1.5, vy: (AR.y0 + 90 - e.y) * 1.5, t: 0.6 };
      for (let k = 0; k < 26; k++) later(0.6 + k * 0.11, () => { if (!e.dead) { const a = k * 0.5; ebullet(e.x, e.y, a, 200, { dmg: e.dmg * 0.45, el: 'Eis', vis: 'shard' }); ebullet(e.x, e.y, a + PI, 200, { dmg: e.dmg * 0.45, el: 'Eis', vis: 'shard' }); } });
      return 3.8;
    } },
    { id: 'cones', w: 3, ph: 1, fn(e) {
      for (let k = 0; k < 2; k++) later(k * 1.2, () => { if (e.dead) return; const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x) + (k ? 0.17 : 0); for (let j = -1; j <= 1; j++) tele({ sh: 'l', x: e.x, y: e.y, a: a + j * 0.35, len: 950, w: 80, t: 0.9, dmg: e.dmg * 1.1, el: 'Eis', fx: 'chill', side: 'e' }); });
      return 2.8;
    } },
    { id: 'spiral', w: 2.5, ph: 1, fn(e, ph) {
      const arms = ph > 1 ? 3 : 2; for (let k = 0; k < 34; k++) later(k * 0.09, () => { if (e.dead) return; for (let j = 0; j < arms; j++) ebullet(e.x, e.y, k * 0.3 + j * TAU / arms, 210, { dmg: e.dmg * 0.45, el: 'Eis', vis: 'shard' }); });
      return 3.4;
    } },
    { id: 'wichtel', w: 2, ph: 2, fn(e) { if (minions() < 7) for (let k = 0; k < 3; k++) { const a = rnd() * TAU; spawnEnemy('wichtel', e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60); } fxRing(e.x, e.y, 120, '#9fe6ff', 0.5, 6); return 1.6; } }
  ],
  umbra: [
    { id: 'hieb', w: 3, ph: 1, fn(e) {
      const P = G.P; fxBurst(e.x, e.y, 14, '#a56bff', 220, 5); const ba = P.face + PI + rr(-0.6, 0.6); e.x = clamp(P.x + Math.cos(ba) * 170, AR.x0 + 40, AR.x1 - 40); e.y = clamp(P.y + Math.sin(ba) * 170, AR.y0 + 40, AR.y1 - 40); fxBurst(e.x, e.y, 14, '#a56bff', 220, 5);
      tele({ sh: 'c', x: P.x, y: P.y, r: 100, t: 0.6, dmg: e.dmg * 1.3, el: 'Neutral', side: 'e', cb: () => { if (!e.dead) { const q = G.P, a = Math.atan2(q.y - e.y, q.x - e.x); for (let k = -3; k <= 3; k++) ebullet(e.x, e.y, a + k * 0.14, 360, { dmg: e.dmg * 0.5, el: 'Neutral', vis: 'shard' }); } } });
      return 1.7;
    } },
    { id: 'salve', w: 3, ph: 1, fn(e, ph) {
      for (let k = 0; k < 3; k++) later(k * 0.45, () => { if (e.dead) return; const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x), c = ph > 1 ? 11 : 9; for (let j = 0; j < c; j++) ebullet(e.x, e.y, a + (j - (c - 1) / 2) * 0.15, 290, { dmg: e.dmg * 0.5, el: 'Neutral', vis: 'shard' }); sfx('eshoot'); });
      return 1.9;
    } },
    { id: 'pools', w: 2, ph: 1, fn(e) {
      const P = G.P; for (let k = 0; k < 6; k++) { const a = rnd() * TAU, d = k ? rr(60, 230) : 0, x = clamp(P.x + Math.cos(a) * d, AR.x0 + 40, AR.x1 - 40), y = clamp(P.y + Math.sin(a) * d, AR.y0 + 40, AR.y1 - 40); tele({ sh: 'c', x, y, r: 70, t: 0.8, dmg: e.dmg * 0.8, el: 'Neutral', fx: 'decay', side: 'e', cb: t => G.zones.push({ side: 'e', kind: 'decay', x: t.x, y: t.y, r: 70, t: 6, dps: e.dmg * 0.5, el: 'Neutral', slow: 0.25, tick: 0.4, fx: 'decay' }) }); }
      return 1.5;
    } },
    { id: 'rush', w: 2.5, ph: 1, fn(e) {
      for (let k = 0; k < 3; k++) later(k * 0.95, () => {
        if (e.dead) return; const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x), sx = e.x, sy = e.y, len = Math.min(720, Math.hypot(P.x - sx, P.y - sy) + 260);
        tele({ sh: 'l', x: sx, y: sy, a, len, w: 64, t: 0.55, dmg: e.dmg * 1.2, el: 'Neutral', side: 'e', cb: () => { if (!e.dead) { fxLine(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len, '#a56bff', 0.3, 18, 0); e.x = clamp(sx + Math.cos(a) * len, AR.x0 + 30, AR.x1 - 30); e.y = clamp(sy + Math.sin(a) * len, AR.y0 + 30, AR.y1 - 30); } } });
      });
      return 3.2;
    } },
    { id: 'call', w: 2, ph: 2, fn(e) { if (minions() < 6) { const l = ['imp', 'imp', 'schattenklinge']; l.forEach(id => { const a = rnd() * TAU; spawnEnemy(id, clamp(e.x + Math.cos(a) * 90, AR.x0 + 30, AR.x1 - 30), clamp(e.y + Math.sin(a) * 90, AR.y0 + 30, AR.y1 - 30)); }); } fxRing(e.x, e.y, 150, '#a56bff', 0.5, 6); return 1.6; } },
    { id: 'nova', w: 3, ph: 3, fn(e) {
      for (let k = 0; k < 2; k++) later(k * 0.8, () => { if (!e.dead) { ring(e, 32, 200, { dmg: e.dmg * 0.5, el: 'Neutral', vis: 'shard' }, 0, { a: rnd() * TAU - PI, w: 0.3 }); sfx('eshoot'); } });
      return 2.0;
    } },
    { id: 'spiral', w: 3, ph: 3, fn(e) { for (let k = 0; k < 40; k++) later(k * 0.08, () => { if (e.dead) return; for (let j = 0; j < 3; j++) ebullet(e.x, e.y, k * 0.27 + j * TAU / 3, 230, { dmg: e.dmg * 0.45, el: 'Neutral', vis: 'shard' }); }); return 3.4; } }
  ]
};
function bossPhase(e, ph) {
  e.inv = Math.max(e.inv, 1.0); e.busy = Math.max(e.busy, 1.3); shake(10); fxRing(e.x, e.y, 260, EL_COL[e.el], 0.7, 8); sfx('boss');
  G.eb.length = 0; G.tel = G.tel.filter(t => t.side !== 'e');
  const id = e.bid; ftxt(e.x, e.y - e.r - 50, 'Phase ' + ph, '#ffd24a', 26);
  if (id === 'urwurzel') { e.spd *= 1.25; for (let k = 0; k < 4; k++) spawnEnemy('krabbler', e.x + rr(-120, 120), e.y + rr(-120, 120)); }
  if (id === 'gallertkoenig') e.spd *= 1.2;
  if (id === 'boreas') { e.spd *= 1.2; for (let k = 0; k < 3; k++) spawnEnemy('wichtel', e.x + rr(-100, 100), e.y + rr(-100, 100)); }
  if (id === 'umbra') {
    e.spd *= 1.15; for (let k = 0; k < 2; k++) { const c = spawnEnemy('nerosch', e.x + rr(-120, 120), e.y + rr(-120, 120)); if (c) { c.hp = c.maxHp = e.maxHp * 0.035; c.gold = 0; c.n = 'Schatten Nero'; } }
    if (ph === 3) { G.dark = 0.001; ftxt(CX, CY, 'Finsternis', '#a56bff', 30); }
  }
}
function aiBoss(e, dt) {
  const P = G.P, B = e.bossB, id = e.bid, f = e.hp / e.maxHp; const ph = B.phases === 3 ? (f < 0.33 ? 3 : f < 0.66 ? 2 : 1) : (f < 0.5 ? 2 : 1);
  if (ph !== e.phase) { e.phase = ph; bossPhase(e, ph); }
  if (id === 'gallertkoenig' && f < e.nextSplit && e.nextSplit > 0.1) { e.nextSplit -= 0.33; for (let k = 0; k < 4; k++) spawnEnemy('tropf', e.x + Math.cos(k * 1.57) * 80, e.y + Math.sin(k * 1.57) * 80); ftxt(e.x, e.y - e.r - 40, 'Gallertteilung!', '#a8dcff', 20); fxRing(e.x, e.y, 200, '#3d9bff', 0.5, 6); }
  e.cc -= dt;
  if (e.jump) {
    const j = e.jump; j.t += dt; const k = Math.min(1, j.t / j.T); e.x = lerp(j.sx, j.tx, k); e.y = lerp(j.sy, j.ty, k); e.z = Math.sin(k * PI) * 130; e.inv = Math.max(e.inv, 0.05);
    if (k >= 1) { e.jump = null; e.z = 0; shake(8); sfx('slam'); } return;
  }
  const dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); e.face = a;
  if (dist < e.r + P.r + 6 && e.cc <= 0) { e.cc = 0.9; hurtP(e.dmg * 0.6, e.el, { kb: [a, 420] }); }
  if (e.mv) { e.mv.t -= dt; integrate(e, e.mv.vx, e.mv.vy, dt); if (e.mv.t <= 0) e.mv = null; }
  else if (e.busy <= 0 || id === 'urwurzel' || id === 'gallertkoenig') {
    let want = id === 'urwurzel' ? 230 : id === 'gallertkoenig' ? 170 : id === 'boreas' ? 340 : 300, vx = 0, vy = 0;
    if (id === 'urwurzel' || id === 'gallertkoenig') { if (dist > want) { vx = Math.cos(a) * e.spd; vy = Math.sin(a) * e.spd; } }
    else { const s = Math.sin(G.t * 0.5) > 0 ? 1 : -1, rad = dist - want; vx = Math.cos(a + PI / 2) * e.spd * 0.7 * s + Math.cos(a) * clamp(rad, -80, 80) * 0.9; vy = Math.sin(a + PI / 2) * e.spd * 0.7 * s + Math.sin(a) * clamp(rad, -80, 80) * 0.9; }
    if (e.busy > 0) { vx *= 0.3; vy *= 0.3; } integrate(e, vx, vy, dt);
  } else integrate(e, 0, 0, dt);
  if (e.busy > 0) { e.busy -= dt; return; }
  e.acd -= dt; if (e.acd > 0) return;
  const list = BOSS_ATK[id].filter(x => x.ph <= ph), at = wpick(list, x => x.w * (x.id === e.last ? 0.25 : 1)); e.last = at.id; e.busy = at.fn(e, ph) || 1.5; e.acd = (ph >= 2 ? 0.45 : 0.7);
}
function bossDown(e) {
  G.boss = null; G.dark = 0; G.vortex = null; G.eb.length = 0; G.tel = G.tel.filter(t => t.side !== 'e'); G.zones = G.zones.filter(z => z.side === 'p'); for (const t of G.timers) t.dead = true;
  for (const o of G.enemies) if (!o.dead && o !== e) { o.dead = true; fxBurst(o.x, o.y, 8, EL_COL[o.el], 200, 4); }
  G.run.stats.bosses++; G.run.bossEss += 18 + G.room.biome * 4;
  for (let i = 0; i < 14; i++) G.pick.push({ k: 'gold', x: e.x, y: e.y, vx: rr(-260, 260), vy: rr(-260, 260), v: Math.round(6 * G.P.st.goldM), t: 0 });
  ftxt(e.x, e.y - 50, 'Boss besiegt!', '#ffd24a', 28);
}
