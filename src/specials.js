'use strict';
/* ============================================================
   Sonderkarten (Q / E / F), Verbündete, Wellen, Sofortkarten, Seelen
   Slots: R.sp = [Q-Karte | null, Hero-Karte (fix), F-Karte | null], je { id, lv }
   ============================================================ */
G.allies = []; G.waves = [];
function spSlot(i) { return G.run.sp[i]; }
function spReady(i) { const P = G.P, s = G.run.sp[i]; return !!s && P.sc[i] <= 0; }
function spFree() { const R = G.run; return R.sp[0] ? (R.sp[2] ? -1 : 2) : 0; }

/* ---------- Casten ---------- */
function castSpecial(i) {
  const P = G.P, R = G.run, sl = R.sp[i]; if (!sl) return;
  if (P.sc[i] > 0) { sfx('no'); return; }
  const s = SPECIALS[sl.id], v = spv(sl.id, sl.lv), w = spv(sl.id, sl.lv, 'w');
  const r = SPK[sl.id](sl.lv, v, w, i);
  if (r === 'refund') { sfx('no'); return; }
  P.sc[i] = r === 'keep' ? 0 : s.cd * (1 - P.st.spCdr);
  sfx('skill'); P.castT = 0.25; R.stats.skills++; fxRing(P.x, P.y, 40, EL_COL[s.el], 0.3, 4);
}
function coneHit(range, arc, mult, el, kb, o) {
  const P = G.P, a = P.face; o = o || {};
  fxSlash(P.x, P.y, a, range, arc, EL_COL[el]); fxSlash(P.x, P.y, a, range * 0.75, arc, '#ffffff'); shake(4);
  for (const e of G.enemies.slice()) {
    if (e.dead || e.spawn > 0 || e.inv > 0) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > range + e.r) continue;
    const ea = Math.atan2(e.y - P.y, e.x - P.x); if (arc < TAU - 0.1 && Math.abs(adiff(ea, a)) > arc / 2) continue;
    ehit(e, mult, el, { src: 'skill', noHooks: true, kb: [ea, kb] }); if (!e.dead && o.stun) status(e, 'stun', o.stun);
  }
}
function addWave(o) { o.r = o.r || 24; o.hit = new Set(); G.waves.push(o); fxRing(o.x, o.y, 40, EL_COL[o.el], 0.3, 6); }
function updateWaves(dt) {
  for (let i = G.waves.length - 1; i >= 0; i--) {
    const w = G.waves[i]; w.r += w.spd * dt;
    for (const e of G.enemies.slice()) {
      if (e.dead || e.spawn > 0 || e.inv > 0 || w.hit.has(e)) continue; const d = Math.hypot(e.x - w.x, e.y - w.y); if (d > w.r + e.r) continue; w.hit.add(e);
      const dd = ehit(e, w.mult, w.el, { src: 'skill', noHooks: true, kb: [Math.atan2(e.y - w.y, e.x - w.x), w.kb || 260] });
      if (!e.dead) { if (w.stun) status(e, 'stun', w.stun); if (w.chill) status(e, 'chill', w.chill); }
      if (w.heal && dd > 0) { const h = Math.min(dd * w.heal, w.cap - (w.healed || 0)); if (h > 0) { w.healed = (w.healed || 0) + h; healRaw(h); } }
    }
    if (w.r >= w.mx) G.waves.splice(i, 1);
  }
}
function placeWalls(cnt, dur) {
  const P = G.P, a = P.face;
  for (let i = 0; i < cnt; i++) {
    const off = (i - (cnt - 1) / 2) * 62, x = P.x + Math.cos(a) * 110 + Math.cos(a + PI / 2) * off - 23, y = P.y + Math.sin(a) * 110 + Math.sin(a + PI / 2) * off - 23;
    if (x < AR.x0 || y < AR.y0 || x + 46 > AR.x1 || y + 46 > AR.y1) continue; G.rects.push({ x, y, w: 46, h: 46, ttl: dur, wall: true }); fxBurst(x + 23, y + 23, 8, '#b98f55', 160, 4);
  }
  shake(5);
}
function blinkP(dist, mult, el) {
  const P = G.P, a = P.face, ox = P.x, oy = P.y; let d = 0;
  for (; d < dist; d += 10) { const nx = ox + Math.cos(a) * (d + 10), ny = oy + Math.sin(a) * (d + 10); if (nx < AR.x0 + P.r || nx > AR.x1 - P.r || ny < AR.y0 + P.r || ny > AR.y1 - P.r) break; let b = false; for (const q of G.rects) if (inRect(nx, ny, P.r, q)) { b = true; break; } if (b) break; }
  P.x = ox + Math.cos(a) * d; P.y = oy + Math.sin(a) * d; P.iframes = Math.max(P.iframes, 0.3);
  fxLine(ox, oy, P.x, P.y, EL_COL[el], 0.25, 6, 8); fxBurst(ox, oy, 8, EL_COL[el], 160, 4); fxBurst(P.x, P.y, 8, EL_COL[el], 160, 4);
  for (const e of G.enemies.slice()) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; const dx = e.x - ox, dy = e.y - oy, k = clamp(dx * Math.cos(a) + dy * Math.sin(a), 0, d); if (Math.hypot(dx - Math.cos(a) * k, dy - Math.sin(a) * k) < 42 + e.r) ehit(e, mult, el, { src: 'skill', noHooks: true }); }
}

const SPK = {
  // --- allgemein ---
  feuerball(lv, v, w) { const P = G.P; fireProj(P.face, v / 1.6, 'Feuer', { spd: 600, r: 11, aoe: w, life: 1.0, vis: 'orb', src: 'skill', noHooks: true }); },
  heilquelle(lv, v) { const P = G.P; heal(P.st.maxHp * v); fxRing(P.x, P.y, 90, '#6dff9a', 0.6, 6); fxBurst(P.x, P.y, 14, '#6dff9a', 160, 4); },
  schildwall(lv, v, w) { const P = G.P; P.guardT = v; P.guardF = w; fxRing(P.x, P.y, 50, '#b98f55', 0.5, 7); },
  frost(lv, v, w) { const P = G.P; blast(P.x, P.y, 190, v, 'Eis', { kb: 220, stun: w || 0 }); fxFlash(P.x, P.y, 190, '#cdf4ff', 0.3); },
  druckwelle(lv, v, w) { const P = G.P; if (w) blast(P.x, P.y, 280, v, 'Neutral', { kb: 700 }); else coneHit(320, 1.3, v, 'Neutral', 700); },
  stromstoss(lv, v, w) { const P = G.P; addWave({ x: P.x, y: P.y, mx: w, spd: 560, mult: v, el: 'Blitz', kb: 160, stun: 0.3 }); shake(5); },
  barrikade(lv, v, w) { placeWalls(v, w); },
  blutsauger(lv, v, w) { const P = G.P; P.leechT = w; P.leechV = v; fxRing(P.x, P.y, 46, '#ff3a5a', 0.5, 6); },
  goettertempo(lv, v, w, i) {
    const P = G.P; blinkP(270, v, 'Blitz');
    if (w > 1) { if (P.tempoWin > 0) { P.tempoWin = 0; return; } P.tempoWin = 3; return 'keep'; }
  },
  rasant(lv, v, w) { const P = G.P; P.buffs = P.buffs.filter(b => b.id !== 'rasant'); P.buffs.push({ id: 'rasant', t: w, aspd: v }); fxBurst(P.x, P.y, 14, '#ff7a33', 220, 4); },
  eiskette(lv, v, w) { const P = G.P; G.zones.push({ side: 'p', kind: 'ichain', x: P.x, y: P.y, r: w, t: v, follow: true, slow: 0.5, tick: 0.3, dps: 0, el: 'Eis', block: true }); fxRing(P.x, P.y, w, '#9fe6ff', 0.5, 6); },
  strudel(lv, v, w) { const p = aimPt(460); G.zones.push({ side: 'p', kind: 'pull', x: p.x, y: p.y, r: v, t: w, force: 520, dps: 0.8, el: 'Luft', tick: 0.3, tor: true }); fxRing(p.x, p.y, v, '#9ff0c8', 0.5, 6); },
  // --- Hero ---
  luftstoss(lv, v, w) { coneHit(380, 1.4, v, 'Luft', w); },
  wutentbrannt(lv, v, w) { const P = G.P; G.zones.push({ side: 'p', kind: 'dmg', x: P.x, y: P.y, r: w, t: 5, dps: v, el: 'Feuer', tick: 0.25, follow: true, ring: true }); fxRing(P.x, P.y, w, '#ff7a33', 0.6, 8); },
  erdbeben(lv, v, w) { const P = G.P; tele({ sh: 'c', x: P.x, y: P.y, r: w, t: 0.5, side: 'p', mult: v, el: 'Erde', stun: 1.5, kb: 300 }); },
  schockdart(lv, v, w) { const P = G.P; fireProj(P.face, v, 'Blitz', { spd: 980, r: 8, pierce: 0, life: 0.7, vis: 'shard', stun: w, src: 'skill', noHooks: true }); },
  blizzard(lv, v, w) { const P = G.P; addWave({ x: P.x, y: P.y, mx: 700, spd: 900, mult: v, el: 'Eis', kb: 120, stun: w, chill: 3 }); G.frostT = 1.2; shake(6); },
  waldstrafe(lv, v, w) { const P = G.P; addWave({ x: P.x, y: P.y, mx: 520, spd: 700, mult: v, el: 'Erde', kb: 200, heal: w, cap: P.st.maxHp * 0.25 }); shake(5); },
  verfall(lv, v, w) {
    const P = G.P, n = Math.floor(P.souls || 0); if (n < 1) { ftxt(P.x, P.y - 40, 'Keine Seelen', '#c9a0ff', 15); return 'refund'; }
    P.laser = { t: 1 + 0.2 * n, dps: v + w * n, tick: 0 }; P.souls = 0; ftxt(P.x, P.y - 44, 'Verfall! ' + n + ' Seelen', '#c9a0ff', 18); shake(6);
  },
  entladung(lv, v, w) {
    const P = G.P, R = G.run, el = heroEl(); blast(P.x, P.y, w, v, el, { kb: 300 }); fxFlash(P.x, P.y, w, EL_COL[el], 0.4);
    R.jel = null; recalc(); ftxt(P.x, P.y - 44, 'Element zurückgesetzt', '#d6f6ff', 15);
  },
  axtbeben(lv, v, w) {
    const P = G.P; blast(P.x, P.y, w, v, 'Feuer', { kb: 300 });
    for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 150 + e.r) status(e, 'stun', 1.5);
    for (let i = G.rects.length - 1; i >= 0; i--) { const q = G.rects[i]; if (Math.hypot(q.x + q.w / 2 - P.x, q.y + q.h / 2 - P.y) < w * 0.85) { fxBurst(q.x + q.w / 2, q.y + q.h / 2, 10, '#b98f55', 200, 5); G.rects.splice(i, 1); } }
    shake(10);
  },
  ruf(lv, v, w) { for (let i = 0; i < v; i++) summonAlly('qualle'); G.quallenBuff = { t: 10, v: w }; fxRing(G.P.x, G.P.y, 90, '#3d9bff', 0.6, 6); },
  tornado(lv, v, w) {
    const P = G.P, a = P.face; G.zones.push({ side: 'p', kind: 'pull', x: P.x + Math.cos(a) * 70, y: P.y + Math.sin(a) * 70, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 40, gr: (w - 40) / 3, rmax: w, t: 5, force: 380, dps: v / 4, el: 'Luft', tick: 0.5, tor: true, stun: 0.6 });
  },
  wind(lv, v, w) { const P = G.P; P.windT = v; P.invuln = Math.max(P.invuln, v); fxBurst(P.x, P.y, 16, '#c9f5e6', 220, 4); },
  blitzleiter(lv, v, w) { const p = aimPt(360); G.zones.push({ side: 'p', kind: 'ladder', x: p.x, y: p.y, r: w, t: 8, slow: 0.3, dps: 1.5, el: 'Blitz', tick: 0.3, rods: v, ladder: true }); fxRing(p.x, p.y, w, '#ffdf3d', 0.6, 6); shake(4); },
  muddy(lv) { summonAlly('muddy', lv); },
  allin(lv, v, w) {
    const R = G.run, P = G.P; R.tmp = R.tmp || {}; const pool = CARD_IDS.filter(id => !['trank', 'karten', 'ring', 'stoppuhr'].includes(id) && (R.cards[id] || 0) < 2 && !(R.tmp[id])); const names = [];
    for (let i = 0; i < v && pool.length; i++) { const id = pool.splice(ri(0, pool.length - 1), 1)[0]; R.tmp[id] = { lv: 2, t: w }; names.push(CARDS[id].n); }
    recalc(); ftxt(P.x, P.y - 50, 'All-In: ' + names.join(', '), '#ffd24a', 15); fxRing(P.x, P.y, 70, '#ffd24a', 0.6, 6);
  },
  kiel(lv, v, w) {
    const P = G.P, p = aimPt(600), e = nearestEnemy(p.x, p.y, 320) || nearestEnemy(P.x, P.y, 600); if (!e) return 'refund';
    fxLine(P.x, P.y, e.x, e.y, '#d7dce8', 0.45, 5, 0); fxBurst(e.x, e.y, 8, '#9fd0ff', 200, 4);
    if (!e.boss) { const a = Math.atan2(e.y - P.y, e.x - P.x); e.x = clamp(P.x + Math.cos(a) * (P.r + e.r + 40), AR.x0 + e.r, AR.x1 - e.r); e.y = clamp(P.y + Math.sin(a) * (P.r + e.r + 40), AR.y0 + e.r, AR.y1 - e.r); }
    ehit(e, w, 'Wasser', { src: 'skill', noHooks: true }); if (!e.dead) { status(e, 'stun', v); status(e, 'root', v); }
  }
};

/* ---------- Seelen (Nero) ---------- */
function soulGain(n) { const P = G.P; if (P && P.hero.id === 'Nero') P.souls = Math.min(15, (P.souls || 0) + n); }

/* ---------- Verbündete ---------- */
function summonAlly(kind, lv) {
  const P = G.P, A = G.allies;
  if (kind === 'qualle') {
    const alive = A.filter(a => a.kind === 'qualle' && !a.dead); if (alive.length >= 5) { alive[0].hp = alive[0].maxHp; return; }
    A.push({ kind, x: P.x + rr(-50, 50), y: P.y + rr(-50, 50), hp: 70, maxHp: 70, r: 11, cd: rr(0.3, 1), ph: rnd() * TAU, dead: false, hurt: 0 }); fxBurst(P.x, P.y, 8, '#3d9bff', 140, 3);
  } else {
    for (const a of A) if (a.kind === 'muddy') a.dead = true;
    const hp = lv > 1 ? 550 : 400; A.push({ kind, x: P.x + 50, y: P.y, hp, maxHp: hp, r: 24, cd: 0.5, dead: false, hurt: 0, lv: lv || 1, swing: 0 });
    fxRing(P.x + 50, P.y, 80, '#b98f55', 0.5, 7); fxBurst(P.x + 50, P.y, 14, '#b98f55', 220, 5); shake(5);
    if (lv > 1) blast(P.x + 50, P.y, 130, 0.5, 'Erde', { stun: 1.0, kb: 260 });
  }
  A.splice(0, A.length, ...A.filter(a => !a.dead));
}
function updateAllies(dt) {
  const P = G.P, A = G.allies; if (!P) return; const buff = G.quallenBuff && G.quallenBuff.t > 0 ? 1 + G.quallenBuff.v : 1;
  for (let i = A.length - 1; i >= 0; i--) {
    const a = A[i]; a.hurt = Math.max(0, a.hurt - dt); a.ph += dt * 2;
    // Kontaktschaden von Gegnern
    for (const e of G.enemies) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; if (Math.hypot(e.x - a.x, e.y - a.y) < e.r + a.r + 4) { a.hp -= (e.dmg || 8) * G.sc.dmg * 0.45 * dt; a.hurt = 0.15; } }
    if (a.hp <= 0) { a.dead = true; fxBurst(a.x, a.y, 10, a.kind === 'qualle' ? '#3d9bff' : '#b98f55', 200, 4); A.splice(i, 1); continue; }
    if (a.kind === 'qualle') {
      const idx = A.filter(q => q.kind === 'qualle').indexOf(a), ang = G.t * 1.3 + idx * TAU / 5, tx = P.x + Math.cos(ang) * 62, ty = P.y + Math.sin(ang) * 62 - 10;
      a.x += (tx - a.x) * Math.min(1, dt * 5); a.y += (ty - a.y) * Math.min(1, dt * 5);
      a.cd -= dt; if (a.cd <= 0) { const e = nearestEnemy(a.x, a.y, 340); if (e) { a.cd = 1.1; fireProj(Math.atan2(e.y - a.y, e.x - a.x), 0.45 * buff, 'Wasser', { x: a.x, y: a.y, spd: 560, r: 6, life: 0.6, vis: 'spirit', src: 'ally', noHooks: true }); } else a.cd = 0.25; }
    } else {
      const broken = P.hero.id === 'Koro' && P.hp < P.st.maxHp * 0.5, dmg = (a.lv > 1 ? 1.2 : 0.9) * (broken ? 1.4 : 1), as = (a.lv > 1 ? 0.8 : 0.94) * (broken ? 0.74 : 1);
      a.swing = Math.max(0, a.swing - dt); a.cd -= dt; const e = nearestEnemy(a.x, a.y, 600);
      if (e) {
        const d = Math.hypot(e.x - a.x, e.y - a.y), reach = a.r + e.r + 22;
        if (d > reach) { const sp = 150 * dt; a.x += (e.x - a.x) / d * sp; a.y += (e.y - a.y) / d * sp; }
        else if (a.cd <= 0) { a.cd = as; a.swing = 0.25; fxRing(a.x, a.y, 76, '#b98f55', 0.2, 5); splash(a.x, a.y, 76, dmg, 'Erde', { src: 'ally', noHooks: true, noCrit: true, kb: [Math.atan2(e.y - a.y, e.x - a.x), 220] }); sfx('slam'); }
      } else { const d = Math.hypot(P.x - a.x, P.y - a.y); if (d > 90) { const sp = 190 * dt; a.x += (P.x - a.x) / d * sp; a.y += (P.y - a.y) / d * sp; } }
      a.x = clamp(a.x, AR.x0 + a.r, AR.x1 - a.r); a.y = clamp(a.y, AR.y0 + a.r, AR.y1 - a.r);
    }
  }
  if (G.quallenBuff) { G.quallenBuff.t -= dt; if (G.quallenBuff.t <= 0) G.quallenBuff = null; }
}

/* ---------- Timer & Dauerwirkungen ---------- */
function updateSpecials(dt) {
  const P = G.P, R = G.run; if (!P || P.dead) return;
  for (const k of ['windT', 'leechT', 'guardT', 'afterRoll', 'hedi', 'ladderT', 'tempoWin']) if (P[k] > 0) P[k] -= dt;
  if (G.frostT > 0) G.frostT -= dt;
  if (R.tmp) { let ch = false; for (const id in R.tmp) { R.tmp[id].t -= dt; if (R.tmp[id].t <= 0) { delete R.tmp[id]; ch = true; } } if (ch) { recalc(); ftxt(P.x, P.y - 40, 'All-In endet', '#ffd24a', 14); } }
  const rg = P.st.regen + P.st.regenFrac * P.st.maxHp; if (rg > 0 && P.hp < P.st.maxHp) P.hp = Math.min(P.st.maxHp, P.hp + rg * dt);
  if (P.laser) {
    const L = P.laser; L.t -= dt; L.tick -= dt; const a = P.face;
    if (L.tick <= 0) {
      L.tick = 0.2; fxLine(P.x, P.y, P.x + Math.cos(a) * 900, P.y + Math.sin(a) * 900, '#a56bff', 0.22, 26, 0); fxLine(P.x, P.y, P.x + Math.cos(a) * 900, P.y + Math.sin(a) * 900, '#ffffff', 0.2, 8, 0);
      for (const e of G.enemies.slice()) { if (e.dead || e.spawn > 0 || e.inv > 0) continue; const dx = e.x - P.x, dy = e.y - P.y, k = dx * Math.cos(a) + dy * Math.sin(a); if (k < 0) continue; if (Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 36 + e.r) ehit(e, L.dps * 0.2, 'Neutral', { src: 'zone', noHooks: true, noCrit: true, quiet: true }); }
      shake(2);
    }
    if (L.t <= 0) P.laser = null;
  }
  updateWaves(dt); updateAllies(dt);
}

/* ---------- Sofortkarten ---------- */
function dropInstant(x, y) { const it = pick(INSTANT); G.pick.push({ k: 'inst', id: it.id, x, y, vx: rr(-80, 80), vy: rr(-80, 80), t: 0 }); }
function useInstant(id) {
  const P = G.P, R = G.run, it = INSTANT.find(i => i.id === id); if (!it) return;
  ftxt(P.x, P.y - 52, it.n, it.col, 18); fxRing(P.x, P.y, 60, it.col, 0.5, 6); sfx('card');
  const alive = () => G.enemies.filter(e => !e.dead && e.spawn <= 0 && e.inv <= 0);
  switch (id) {
    case 'impuls': blast(P.x, P.y, 300, 0.4, 'Luft', { kb: 900 }); break;
    case 'eispfeil': for (let i = 0; i < 10; i++) fireProj(i * TAU / 10, 1.2, 'Eis', { spd: 700, r: 8, pierce: 2, life: 0.8, vis: 'ice', src: 'skill', noHooks: true }); break;
    case 'blitzschlag': { const l = alive(); for (let i = 0; i < 5 && l.length; i++) { const e = l[ri(0, l.length - 1)]; later(i * 0.12, () => { if (e.dead) return; fxLine(e.x + rr(-20, 20), e.y - 400, e.x, e.y, '#ffdf3d', 0.2, 4, 14); splash(e.x, e.y, 60, 2.2, 'Blitz', { src: 'skill', noHooks: true }); }); } break; }
    case 'heiltrank': heal(P.st.maxHp * 0.3); break;
    case 'lebenstrank': R.flatHp += 8; recalc(); P.hp += 8; break;
    case 'lebensring': G.zones.push({ side: 'p', kind: 'heal', x: P.x, y: P.y, r: 70, t: 8, dps: 0, heal: 0.03, el: 'Neutral', tick: 0.5, follow: true, ring: true }); break;
    case 'verwurzeln': for (const e of alive()) status(e, 'root', 2.5); break;
    case 'ueberhitzung': P.buffs.push({ id: 'heat', t: 8, aspd: 0.4 }); break;
  }
}
