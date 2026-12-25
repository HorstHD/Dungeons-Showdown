'use strict';
/* ============================================================
   Grafik: alles prozedural auf Canvas (virtuell 1280x760)
   ============================================================ */
const FD = "'Lilita One','Arial Black',Impact,sans-serif", FB = "Nunito,'Segoe UI',system-ui,sans-serif";
const CV = { c: null, x: null, sc: 1, dpr: 1, w: W, h: H };
const PATHS = {};
function hx(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hx(a), B = hx(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
function rgba(h, a) { const A = hx(h); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }
function icon(c, id, x, y, s, col, lw) {
  if (!IC[id]) return; let p = PATHS[id]; if (!p) p = PATHS[id] = new Path2D(IC[id]);
  c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.strokeStyle = col; c.lineWidth = lw || 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); c.restore();
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function text(c, s, x, y, size, col, align, font, stroke) {
  c.font = (font === FB ? '800 ' : '') + size + 'px ' + (font || FD); c.textAlign = align || 'left'; c.textBaseline = 'middle';
  if (stroke) { c.lineWidth = Math.max(3, size / 5); c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = col || '#fff'; c.fillText(s, x, y);
}
function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function hashRng(s) { let a = (s >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function artTile(c, im, x, y, w, h, sz) { const k = sz / artDims(im)[0]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(k, k); c.fillStyle = c.createPattern(im, 'repeat'); c.fillRect(0, 0, w / k + 2, h / k + 2); c.restore(); }
const ART_FOOT = 0.88, ART_BK = { urwurzel: 3.5, gallertkoenig: 3.3, boreas: 4.4, umbra: 4.6 };
/* ---------- Helden ---------- */
function drawWeapon(c, h, P, o) {
  const L = h.look, a = o.face, el = EL_COL[h.el], t = o.t; let sw = 0;
  if (o.swing) sw = o.swing;
  c.save(); c.translate(o.x, o.y + 1); c.rotate(a + sw); c.scale(L.w > 1 ? 1.1 : 1, L.w > 1 ? 1.1 : 1);
  const wi = L.weapon !== 'fist' && art('weapons/' + L.weapon);
  if (wi) {
    const LEN = { sword: 66, bow: 54, staff: 68, snow: 68, hammer: 60, dagger: 44, orb: 46, cards: 42, anchor: 58 }[L.weapon] || 56, dm = artDims(wi), hh = LEN * dm[1] / dm[0];
    if (Math.cos(a + sw) < 0) c.scale(1, -1); if (L.weapon === 'orb') c.translate(0, Math.sin(t * 5) * 3);
    c.drawImage(wi, 10 - LEN * 0.2, -hh / 2, LEN, hh); c.restore(); return;
  }
  switch (L.weapon) {
    case 'sword': c.fillStyle = '#6b4a2a'; c.fillRect(6, -2, 10, 4); c.fillStyle = '#c9a85a'; c.fillRect(15, -6, 3, 12); c.fillStyle = '#e8f2ff'; c.beginPath(); c.moveTo(18, -3); c.lineTo(44, -1.5); c.lineTo(50, 0); c.lineTo(44, 1.5); c.lineTo(18, 3); c.closePath(); c.fill(); c.fillStyle = rgba(el, 0.7); c.fillRect(18, -0.8, 28, 1.6); break;
    case 'bow': c.strokeStyle = '#8a5a2b'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(8, 0, 20, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(8 + Math.cos(-1.15) * 20, Math.sin(-1.15) * 20); c.lineTo(o.draw ? 0 : 8, 0); c.lineTo(8 + Math.cos(1.15) * 20, Math.sin(1.15) * 20); c.stroke(); break;
    case 'staff': case 'snow': c.strokeStyle = '#6b4a2a'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(36, 0); c.stroke(); glow(c, 40, 0, 16, el, 0.7); if (L.weapon === 'snow') { c.fillStyle = '#eafaff'; c.beginPath(); c.moveTo(40, -9); c.lineTo(46, 0); c.lineTo(40, 9); c.lineTo(34, 0); c.closePath(); c.fill(); } else { c.fillStyle = L.acc; c.beginPath(); c.arc(40, 0, 6.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(38, -2, 2, 0, TAU); c.fill(); } break;
    case 'hammer': c.strokeStyle = '#6b4a2a'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, 0); c.lineTo(36, 0); c.stroke(); c.fillStyle = '#7d8498'; rrect(c, 30, -12, 18, 24, 3); c.fill(); c.fillStyle = L.acc; c.fillRect(30, -12, 5, 24); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(35, -10, 10, 3); break;
    case 'dagger': c.fillStyle = '#4a3a2a'; c.fillRect(6, -2, 8, 4); c.fillStyle = L.acc; c.fillRect(13, -5, 2.5, 10); c.fillStyle = '#dfe6ff'; c.beginPath(); c.moveTo(15, -2.5); c.lineTo(34, 0); c.lineTo(15, 2.5); c.closePath(); c.fill(); break;
    case 'orb': { const k = Math.sin(t * 5) * 3; glow(c, 26, k, 20, '#ffdf3d', 0.7); c.fillStyle = '#fff39a'; c.beginPath(); c.arc(26, k, 7, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(21, k - 3); c.lineTo(27, k + 1); c.lineTo(24, k + 1); c.lineTo(30, k + 5); c.stroke(); break; }
    case 'cards': for (let i = -1; i <= 1; i++) { c.save(); c.translate(22, i * 5); c.rotate(i * 0.35); c.fillStyle = '#fff'; rrect(c, -6, -8, 12, 16, 2); c.fill(); c.fillStyle = i === 0 ? '#c0392b' : '#1c1330'; c.fillRect(-3, -4, 6, 8); c.restore(); } break;
    case 'anchor': c.strokeStyle = '#d7dce8'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 0); c.lineTo(36, 0); c.moveTo(30, -9); c.lineTo(30, 9); c.stroke(); c.beginPath(); c.arc(36, 0, 8, -1.9, 1.9, true); c.stroke(); c.beginPath(); c.arc(8, 0, 3, 0, TAU); c.stroke(); break;
    case 'fist': { const e = o.swing ? Math.abs(Math.sin(o.k * PI)) * 14 : 0; c.fillStyle = L.acc; c.beginPath(); c.arc(14 + e, -7, 6, 0, TAU); c.fill(); c.beginPath(); c.arc(14 - e * 0.3, 7, 6, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(12 + e, -9, 2, 4); c.fillRect(12 - e * 0.3, 5, 2, 4); break; }
  }
  c.restore();
}
function drawHero(c, h, x, y, o) {
  o = o || {}; const L = h.look, s = (o.s || 1) * L.w, face = o.face || 0, f = Math.cos(face) < 0 ? -1 : 1, t = o.t || 0, mv = !!o.moving, z = o.z || 0;
  const bob = mv ? -Math.abs(Math.sin(t * 12)) * 2.5 : Math.sin(t * 2.5) * -1;
  c.save();
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y + 14 * s, 13 * s * (1 - z / 220), 5 * s, 0, 0, TAU); c.fill(); }
  const drawProc = () => {
    c.save(); c.translate(x, y - z + bob * s); c.scale(f * s, s);
    const lp = mv ? Math.sin(t * 12) * 3.5 : 0;
    c.fillStyle = mix(L.body, '#000000', 0.5); c.fillRect(-7, 6, 5.5, 9 + lp * 0.5); c.fillRect(1.5, 6, 5.5, 9 - lp * 0.5);
    if (L.hat === 'hood') { c.fillStyle = mix(L.body, '#000000', 0.25); c.beginPath(); c.moveTo(-11, 2); c.lineTo(11, 2); c.lineTo(8, 14); c.lineTo(-8, 14); c.closePath(); c.fill(); }
    c.fillStyle = L.body; rrect(c, -10, -6, 20, 17, 6); c.fill();
    c.fillStyle = L.acc; c.fillRect(-10, 4, 20, 3); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-8, -5, 5, 9);
    if (L.hat === 'wizard' || L.hat === 'long') { c.fillStyle = mix(L.body, '#000000', 0.2); c.beginPath(); c.moveTo(-10, 6); c.lineTo(10, 6); c.lineTo(12, 15); c.lineTo(-12, 15); c.closePath(); c.fill(); }
    if (L.hat === 'long') { c.fillStyle = L.hair; rrect(c, -12, -22, 7, 28, 3); c.fill(); rrect(c, 5, -22, 7, 26, 3); c.fill(); }
    c.fillStyle = L.skin; c.beginPath(); c.arc(0, -14, 10, 0, TAU); c.fill();
    // Haare / Hut
    c.fillStyle = L.hair;
    switch (L.hat) {
      case 'wings': c.beginPath(); c.arc(0, -17, 10.5, PI, TAU); c.fill(); c.fillRect(-10.5, -17, 4, 6); c.fillStyle = L.acc; c.beginPath(); c.moveTo(-9, -20); c.lineTo(-20, -28); c.lineTo(-13, -15); c.closePath(); c.fill(); c.beginPath(); c.moveTo(9, -20); c.lineTo(20, -28); c.lineTo(13, -15); c.closePath(); c.fill(); break;
      case 'hood': c.fillStyle = mix(L.body, '#000000', 0.15); c.beginPath(); c.arc(0, -15, 12, PI * 0.95, TAU * 1.03); c.lineTo(10, -8); c.lineTo(-10, -8); c.closePath(); c.fill(); c.fillStyle = L.skin; c.beginPath(); c.arc(2, -13, 8, 0, TAU); c.fill(); c.fillStyle = L.hair; c.beginPath(); c.arc(2, -18, 8, PI, TAU); c.fill(); break;
      case 'wizard': c.fillStyle = L.body; c.beginPath(); c.ellipse(0, -21, 15, 4.5, 0, 0, TAU); c.fill(); c.fillStyle = mix(L.body, '#000000', 0.1); c.beginPath(); c.moveTo(-9, -22); c.lineTo(4, -42); c.lineTo(9, -22); c.closePath(); c.fill(); c.fillStyle = L.acc; c.fillRect(-9, -25, 18, 3); c.fillStyle = L.hair; c.fillRect(-10, -19, 20, 4); break;
      case 'horns': c.beginPath(); c.arc(0, -17, 10.5, PI, TAU); c.fill(); c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(-8, -22); c.lineTo(-17, -33); c.lineTo(-4, -24); c.closePath(); c.fill(); c.beginPath(); c.moveTo(8, -22); c.lineTo(17, -33); c.lineTo(4, -24); c.closePath(); c.fill(); c.fillStyle = L.hair; c.fillRect(-6, -8, 12, 8); break;
      case 'spiky': case 'spiky2': c.beginPath(); c.arc(0, -17, 10.5, PI, TAU); c.fill(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4.5 - 3, -22); c.lineTo(i * 4.5 + (i ? i * 1.5 : 0), -34 + Math.abs(i) * 3); c.lineTo(i * 4.5 + 3, -22); c.closePath(); c.fill(); } break;
      case 'top': c.fillStyle = '#1c1330'; c.fillRect(-14, -24, 28, 4); c.fillRect(-8, -40, 16, 17); c.fillStyle = L.acc; c.fillRect(-8, -28, 16, 3); c.fillStyle = L.hair; c.fillRect(-10, -20, 20, 4); break;
      case 'cap': c.fillStyle = '#f2f2f2'; c.beginPath(); c.arc(0, -20, 10.5, PI, TAU); c.fill(); c.fillStyle = L.body; c.fillRect(-10.5, -22, 21, 4); c.fillStyle = L.acc; c.fillRect(2, -21, 12, 2.5); c.fillStyle = L.hair; c.fillRect(-10, -16, 4, 6); break;
      default: c.beginPath(); c.arc(0, -17, 10.5, PI, TAU); c.fill();
    }
    // Augen
    c.fillStyle = '#16161e'; c.fillRect(2.5, -15, 2.6, 3.8); c.fillRect(6.5, -15, 2.6, 3.8);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(3.1, -14.6, 1, 1); c.fillRect(7.1, -14.6, 1, 1);
    c.restore();
  };
  const sp = art('heroes/' + h.id), HH = 74 * s;
  const drawBody = sp ? () => { const q = mv ? Math.sin(t * 12) * 0.045 : Math.sin(t * 2.5) * 0.012; c.save(); c.translate(x, y - z + bob * s + 15 * s); c.rotate(mv ? Math.sin(t * 12) * 0.05 * f : 0); c.scale(1 - q, 1 + q); artDraw(c, sp, 0, (1 - ART_FOOT) * HH, HH, f < 0); c.restore(); } : drawProc;
  const wpos = { x, y: y - z + bob * s * 0.6 + 1, face, t, swing: o.swing, k: o.k, draw: o.draw };
  if (o.weaponBehind) { drawWeapon(c, h, null, wpos); drawBody(); } else { drawBody(); drawWeapon(c, h, null, wpos); }
  c.restore();
}

/* ---------- Gegner ---------- */
function drawEnemy(c, e) {
  const R = e.r, t = G.t + e.t, col = EL_COL[e.el], dk = EL_DARK[e.el];
  if (e.spawn > 0) {
    const k = 1 - e.spawn / 0.6; c.save(); c.strokeStyle = rgba(col, 0.9); c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, R * (1.8 - k * 0.8), 0, TAU); c.stroke(); c.globalAlpha = k * 0.6; c.fillStyle = col; c.beginPath(); c.arc(e.x, e.y, R * k, 0, TAU); c.fill(); c.restore(); return;
  }
  const fl = e.flash > 0, fly = e.fly ? 8 + Math.sin(t * 3) * 3 : 0, z = e.z || 0;
  const body = fl ? '#ffffff' : mix(dk, col, 0.42), hi = fl ? '#ffffff' : mix(dk, col, 0.75), dark = fl ? '#ffffff' : dk, eye = fl ? '#ffffff' : (e.elite ? '#ffd24a' : '#fff4d0');
  const sx = Math.cos(e.face || 0) < 0 ? -1 : 1, sh = e.def.shape || 'bug';
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(e.x, e.y + R * 0.8, R * (1 - (fly + z) / 220), R * 0.35, 0, 0, TAU); c.fill();
  c.translate(e.x, e.y - fly - z);
  const spdv = Math.hypot(e.kx || 0, e.ky || 0);
  if (e.st === 'wind') { const k = Math.sin(t * 40) * 2; c.translate(k, 0); }
  const sp = e.boss ? (art('bosses/' + e.bid + '_' + (e.phase || 1)) || art('bosses/' + e.bid)) : art('enemies/' + e.id);
  if (sp) {
    const boss = !!e.boss, HH = Math.max(boss ? 70 : 30, R * (boss ? (ART_BK[e.bid] || 3.6) : 3.0)) * (e.elite ? 1.1 : 1), w = Math.sin(t * (boss ? 2 : 9) + e.t) * 0.045, sq = e.z ? 1 + e.z / 600 : 1;
    c.translate(0, R * 0.85); c.scale((1 - w) / sq, (1 + w) * sq); if (fl) c.filter = 'brightness(3) saturate(0.15)';
    artDraw(c, sp, 0, (1 - ART_FOOT) * HH, HH, sx < 0);
  } else switch (sh) {
    case 'bug': {
      c.strokeStyle = dark; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { const w = Math.sin(t * 14 + i) * 3; c.beginPath(); c.moveTo(-R * 0.4, i * R * 0.45); c.lineTo(-R * 1.0, i * R * 0.7 + w); c.moveTo(R * 0.4, i * R * 0.45); c.lineTo(R * 1.0, i * R * 0.7 - w); c.stroke(); }
      c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, R * 0.9, R * 0.75, 0, 0, TAU); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(-R * 0.15, -R * 0.25, R * 0.5, R * 0.28, 0, 0, TAU); c.fill();
      c.fillStyle = eye; c.beginPath(); c.arc(sx * R * 0.35, -R * 0.15, R * 0.2, 0, TAU); c.arc(sx * R * 0.7, -R * 0.1, R * 0.17, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(sx * R * 0.4, -R * 0.15, R * 0.09, 0, TAU); c.fill();
      c.strokeStyle = hi; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx * R * 0.6, -R * 0.5); c.quadraticCurveTo(sx * R * 0.9, -R * 1.0, sx * R * 1.2, -R * 0.9); c.stroke(); break;
    }
    case 'golem': {
      const st = e.st === 'dash' ? 1 : 0, j = e.st === 'wind' ? Math.sin(t * 50) * 1.5 : 0;
      c.fillStyle = body; rrect(c, -R * 0.95 + j, -R * 0.75, R * 1.9, R * 1.6, R * 0.25); c.fill(); c.fillStyle = hi; rrect(c, -R * 0.75 + j, -R * 0.65, R * 0.9, R * 0.5, R * 0.15); c.fill();
      c.fillStyle = mix(dk, col, 0.3); rrect(c, -R * 0.55, -R * 1.15, R * 1.1, R * 0.7, R * 0.2); c.fill(); c.fillStyle = body; rrect(c, -R * 1.25, -R * 0.4, R * 0.5, R * 1.0, R * 0.2); c.fill(); rrect(c, R * 0.75, -R * 0.4, R * 0.5, R * 1.0, R * 0.2); c.fill();
      glow(c, sx * R * 0.2, -R * 0.82, R * 0.8, col, fl ? 0 : 0.55); c.fillStyle = fl ? '#fff' : col; c.fillRect(-R * 0.35, -R * 0.95, R * 0.25, R * 0.18); c.fillRect(R * 0.1, -R * 0.95, R * 0.25, R * 0.18);
      c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * 0.3, -R * 0.2); c.lineTo(0, R * 0.1); c.lineTo(-R * 0.1, R * 0.5); c.moveTo(R * 0.4, -R * 0.1); c.lineTo(R * 0.2, R * 0.3); c.stroke();
      if (e.def.trail && !fl) glow(c, 0, R * 0.1, R * 1.2, '#ff7a33', 0.35 + Math.sin(t * 6) * 0.1); break;
    }
    case 'archer': {
      c.fillStyle = body; c.beginPath(); c.moveTo(-R * 0.8, R * 0.9); c.lineTo(R * 0.8, R * 0.9); c.lineTo(R * 0.5, -R * 0.3); c.lineTo(-R * 0.5, -R * 0.3); c.closePath(); c.fill();
      c.fillStyle = hi; c.beginPath(); c.arc(0, -R * 0.55, R * 0.62, PI, TAU); c.lineTo(R * 0.62, -R * 0.1); c.lineTo(-R * 0.62, -R * 0.1); c.closePath(); c.fill(); c.fillStyle = '#16161e'; c.fillRect(sx * R * 0.05, -R * 0.55, R * 0.5, R * 0.3); c.fillStyle = eye; c.fillRect(sx * R * 0.2, -R * 0.5, R * 0.14, R * 0.12); c.fillRect(sx * R * 0.42, -R * 0.5, R * 0.14, R * 0.12);
      c.save(); c.rotate(e.face || 0); c.strokeStyle = e.def.pat === 'sniper' ? '#cdf4ff' : '#8a5a2b'; c.lineWidth = 3; c.beginPath(); c.arc(R * 0.5, 0, R * 1.1, -1.0, 1.0); c.stroke(); c.restore(); break;
    }
    case 'bomb': {
      const fz = e.st === 'fuse', p = fz ? (Math.sin(t * 30) > 0 ? 1 : 0) : 0, k = fz ? 1 + Math.sin(t * 30) * 0.08 : 1; c.scale(k, k);
      c.fillStyle = fl || p ? '#ffeccc' : body; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.fillStyle = fl ? '#fff' : hi; c.beginPath(); c.arc(-R * 0.3, -R * 0.35, R * 0.35, 0, TAU); c.fill();
      c.fillStyle = dark; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; c.beginPath(); c.arc(Math.cos(a) * R * 0.65, Math.sin(a) * R * 0.65, R * 0.14, 0, TAU); c.fill(); }
      c.strokeStyle = '#6b4a2a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -R); c.quadraticCurveTo(R * 0.3, -R * 1.4, R * 0.1, -R * 1.6); c.stroke(); glow(c, R * 0.1, -R * 1.6, R * 0.7, '#ffb347', 0.8); c.fillStyle = '#fff'; c.beginPath(); c.arc(R * 0.1, -R * 1.6, 2.5, 0, TAU); c.fill();
      c.fillStyle = eye; c.beginPath(); c.arc(-R * 0.25, 0, R * 0.16, 0, TAU); c.arc(R * 0.25, 0, R * 0.16, 0, TAU); c.fill(); c.fillStyle = '#111'; c.fillRect(-R * 0.3, -R * 0.05, R * 0.1, R * 0.12); c.fillRect(R * 0.2, -R * 0.05, R * 0.1, R * 0.12); break;
    }
    case 'mage': {
      c.fillStyle = body; c.beginPath(); c.moveTo(-R * 0.95, R * 0.95); c.lineTo(R * 0.95, R * 0.95); c.lineTo(R * 0.45, -R * 0.4); c.lineTo(-R * 0.45, -R * 0.4); c.closePath(); c.fill(); c.fillStyle = hi; c.fillRect(-R * 0.9, R * 0.7, R * 1.8, R * 0.2);
      c.fillStyle = '#e9cdb4'; c.beginPath(); c.arc(0, -R * 0.55, R * 0.45, 0, TAU); c.fill(); c.fillStyle = body; c.beginPath(); c.moveTo(-R * 0.75, -R * 0.65); c.lineTo(sx * R * 0.2, -R * 1.9); c.lineTo(R * 0.75, -R * 0.65); c.closePath(); c.fill(); c.fillStyle = hi; c.fillRect(-R * 0.75, -R * 0.72, R * 1.5, R * 0.14);
      c.fillStyle = '#16161e'; c.fillRect(sx * R * 0.05, -R * 0.55, R * 0.12, R * 0.14); c.fillRect(sx * R * 0.28, -R * 0.55, R * 0.12, R * 0.14);
      const cast = e.hold > 0 ? 1 : 0; c.strokeStyle = '#6b4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx * R * 1.0, R * 0.8); c.lineTo(sx * R * 1.1, -R * 0.9); c.stroke(); glow(c, sx * R * 1.1, -R * 1.0, R * (0.9 + cast * 0.8), col, 0.7 + cast * 0.3); c.fillStyle = fl ? '#fff' : col; c.beginPath(); c.arc(sx * R * 1.1, -R * 1.0, R * 0.28, 0, TAU); c.fill(); break;
    }
    case 'blob': {
      const sq = 1 + Math.sin(t * 6) * 0.08; c.scale(sq, 2 - sq);
      c.fillStyle = body; c.beginPath(); c.moveTo(-R, R * 0.7); c.bezierCurveTo(-R * 1.1, -R * 1.1, R * 1.1, -R * 1.1, R, R * 0.7); c.closePath(); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(-R * 0.35, -R * 0.35, R * 0.28, R * 0.16, -0.5, 0, TAU); c.fill();
      c.fillStyle = eye; c.beginPath(); c.arc(-R * 0.28 + sx * 2, 0, R * 0.2, 0, TAU); c.arc(R * 0.28 + sx * 2, 0, R * 0.2, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(-R * 0.25 + sx * 4, 0, R * 0.09, 0, TAU); c.arc(R * 0.31 + sx * 4, 0, R * 0.09, 0, TAU); c.fill(); break;
    }
    case 'crab': {
      const sn = e.st === 'wind' ? 1 : 0;
      c.fillStyle = hi; c.beginPath(); c.arc(-R * 1.05, -R * 0.2 - sn * 6, R * 0.42, 0, TAU); c.arc(R * 1.05, -R * 0.2 - sn * 6, R * 0.42, 0, TAU); c.fill(); c.fillStyle = dark; c.beginPath(); c.moveTo(-R * 1.05, -R * 0.2 - sn * 6); c.lineTo(-R * 1.25, -R * 0.7); c.lineTo(-R * 0.85, -R * 0.55); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 1.05, -R * 0.2 - sn * 6); c.lineTo(R * 1.25, -R * 0.7); c.lineTo(R * 0.85, -R * 0.55); c.closePath(); c.fill();
      c.strokeStyle = dark; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const w = Math.sin(t * 10 + i) * 2.5; c.beginPath(); c.moveTo(-R * 0.5, R * 0.1 + i * R * 0.25); c.lineTo(-R * 1.0, R * 0.4 + i * R * 0.3 + w); c.moveTo(R * 0.5, R * 0.1 + i * R * 0.25); c.lineTo(R * 1.0, R * 0.4 + i * R * 0.3 - w); c.stroke(); }
      c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, R * 0.95, R * 0.7, 0, 0, TAU); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(0, -R * 0.2, R * 0.6, R * 0.25, 0, 0, TAU); c.fill(); c.fillStyle = eye; c.beginPath(); c.arc(-R * 0.3, -R * 0.55, R * 0.16, 0, TAU); c.arc(R * 0.3, -R * 0.55, R * 0.16, 0, TAU); c.fill(); break;
    }
    case 'jelly': {
      c.strokeStyle = hi; c.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * 0.35, R * 0.2); for (let k = 1; k <= 4; k++) c.lineTo(i * R * 0.35 + Math.sin(t * 5 + k + i) * 3, R * 0.2 + k * R * 0.3); c.stroke(); }
      c.fillStyle = body; c.beginPath(); c.arc(0, 0, R, PI, TAU); c.quadraticCurveTo(R * 0.5, R * 0.4, 0, R * 0.3); c.quadraticCurveTo(-R * 0.5, R * 0.4, -R, 0); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(-R * 0.35, -R * 0.45, R * 0.3, R * 0.14, -0.4, 0, TAU); c.fill(); c.fillStyle = eye; c.beginPath(); c.arc(-R * 0.3, -R * 0.1, R * 0.15, 0, TAU); c.arc(R * 0.3, -R * 0.1, R * 0.15, 0, TAU); c.fill(); break;
    }
    case 'ghost': {
      const al = fl ? 1 : 0.92; c.globalAlpha = al; c.fillStyle = body; c.beginPath(); c.arc(0, -R * 0.1, R * 0.95, PI, TAU); c.lineTo(R * 0.95, R * 0.9);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo(R * 0.95 - (i + 0.5) * R * 0.475, R * 1.35 + Math.sin(t * 6 + i) * 3, R * 0.95 - (i + 1) * R * 0.475, R * 0.9); c.closePath(); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(-R * 0.35, -R * 0.5, R * 0.3, R * 0.15, -0.4, 0, TAU); c.fill(); c.globalAlpha = 1;
      glow(c, -R * 0.3 + sx * 2, -R * 0.1, R * 0.5, col, fl ? 0 : 0.5); glow(c, R * 0.3 + sx * 2, -R * 0.1, R * 0.5, col, fl ? 0 : 0.5); c.fillStyle = eye; c.beginPath(); c.ellipse(-R * 0.3 + sx * 2, -R * 0.1, R * 0.12, R * 0.2, 0, 0, TAU); c.ellipse(R * 0.3 + sx * 2, -R * 0.1, R * 0.12, R * 0.2, 0, 0, TAU); c.fill(); break;
    }
    case 'shell': {
      const op = e.cd < 0.5 ? 0.5 : 0.15; c.fillStyle = dark; c.beginPath(); c.ellipse(0, R * 0.1, R, R * 0.6, 0, 0, TAU); c.fill(); glow(c, 0, 0, R * 1.2, col, 0.5);
      c.fillStyle = '#f4f0ff'; c.beginPath(); c.arc(0, R * 0.05, R * 0.28, 0, TAU); c.fill();
      c.fillStyle = body; c.beginPath(); c.moveTo(-R, R * 0.1); c.quadraticCurveTo(0, -R * (0.9 + op), R, R * 0.1); c.quadraticCurveTo(0, -R * (0.2 + op), -R, R * 0.1); c.fill(); c.fillStyle = hi; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * 0.3, -R * 0.1); c.lineTo(i * R * 0.38, -R * 0.55); c.lineTo(i * R * 0.22, -R * 0.55); c.closePath(); c.fill(); } break;
    }
    case 'wolf': {
      c.scale(sx, 1); const lg = Math.sin(t * 16) * 3;
      c.fillStyle = dark; c.fillRect(-R * 0.9, R * 0.3, R * 0.3, R * 0.7 + lg * 0.3); c.fillRect(-R * 0.1, R * 0.3, R * 0.3, R * 0.7 - lg * 0.3); c.fillRect(R * 0.35, R * 0.3, R * 0.3, R * 0.7 + lg * 0.3);
      c.fillStyle = body; c.beginPath(); c.ellipse(-R * 0.2, 0, R * 1.0, R * 0.55, 0, 0, TAU); c.fill(); c.fillStyle = hi; c.beginPath(); c.ellipse(-R * 0.3, -R * 0.2, R * 0.6, R * 0.2, 0, 0, TAU); c.fill();
      c.fillStyle = body; c.beginPath(); c.moveTo(-R * 1.0, -R * 0.1); c.quadraticCurveTo(-R * 1.6, -R * 0.5 + lg * 0.2, -R * 1.5, R * 0.2); c.lineTo(-R * 0.9, R * 0.1); c.fill();
      c.beginPath(); c.arc(R * 0.8, -R * 0.2, R * 0.5, 0, TAU); c.fill(); c.beginPath(); c.moveTo(R * 1.1, -R * 0.1); c.lineTo(R * 1.6, R * 0.08); c.lineTo(R * 1.1, R * 0.3); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(R * 0.6, -R * 0.55); c.lineTo(R * 0.7, -R * 1.05); c.lineTo(R * 0.95, -R * 0.55); c.closePath(); c.fill(); c.fillStyle = eye; c.beginPath(); c.arc(R * 0.95, -R * 0.3, R * 0.1, 0, TAU); c.fill(); break;
    }
    case 'imp': {
      const fl2 = Math.sin(t * 20) * 3; c.fillStyle = dark; c.beginPath(); c.moveTo(-R * 0.3, -R * 0.3); c.lineTo(-R * 1.5, -R * 0.9 + fl2); c.lineTo(-R * 0.9, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 0.3, -R * 0.3); c.lineTo(R * 1.5, -R * 0.9 - fl2); c.lineTo(R * 0.9, 0); c.closePath(); c.fill();
      c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.moveTo(0, R * 0.6); c.quadraticCurveTo(-sx * R * 1.0, R * 1.2, -sx * R * 0.8, R * 0.5); c.stroke();
      c.fillStyle = body; c.beginPath(); c.ellipse(0, R * 0.1, R * 0.7, R * 0.85, 0, 0, TAU); c.fill(); c.fillStyle = hi; c.beginPath(); c.moveTo(-R * 0.45, -R * 0.65); c.lineTo(-R * 0.75, -R * 1.25); c.lineTo(-R * 0.1, -R * 0.8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 0.45, -R * 0.65); c.lineTo(R * 0.75, -R * 1.25); c.lineTo(R * 0.1, -R * 0.8); c.closePath(); c.fill();
      c.fillStyle = eye; c.beginPath(); c.arc(-R * 0.25, -R * 0.1, R * 0.17, 0, TAU); c.arc(R * 0.25, -R * 0.1, R * 0.17, 0, TAU); c.fill(); c.fillStyle = '#111'; c.fillRect(-R * 0.3, -R * 0.12, R * 0.1, R * 0.2); c.fillRect(R * 0.2, -R * 0.12, R * 0.1, R * 0.2); break;
    }
    case 'crystal': {
      const sp = e.cd < 0.8; c.rotate(Math.sin(t * 1.5) * 0.08); glow(c, 0, 0, R * 1.8, col, 0.45 + (sp ? 0.3 : 0));
      c.fillStyle = body; c.beginPath(); c.moveTo(0, -R * 1.5); c.lineTo(R * 0.9, -R * 0.2); c.lineTo(R * 0.55, R * 1.1); c.lineTo(-R * 0.55, R * 1.1); c.lineTo(-R * 0.9, -R * 0.2); c.closePath(); c.fill();
      c.fillStyle = hi; c.beginPath(); c.moveTo(0, -R * 1.5); c.lineTo(R * 0.2, -R * 0.1); c.lineTo(-R * 0.35, R * 1.1); c.lineTo(-R * 0.55, R * 1.1); c.lineTo(-R * 0.9, -R * 0.2); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.globalAlpha = 0.5; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -R * 1.5); c.lineTo(R * 0.2, -R * 0.1); c.lineTo(R * 0.55, R * 1.1); c.moveTo(R * 0.2, -R * 0.1); c.lineTo(-R * 0.9, -R * 0.2); c.stroke(); c.globalAlpha = 1; break;
    }
    default: drawBoss(c, e, sh, R, t, body, hi, dark, eye, col, dk, fl);
  }
  c.restore();
  drawStatus(c, e, R, fly + z, t, col);
}
function drawBoss(c, e, sh, R, t, body, hi, dark, eye, col, dk, fl) {
  const B = e.bossB, c1 = fl ? '#fff' : B.col, c2 = fl ? '#fff' : B.col2, ph = e.phase || 1;
  const sq = e.z ? 1 + e.z / 600 : 1; c.scale(1 / sq, sq);
  switch (sh) {
    case 'boss_urwurzel': {
      c.strokeStyle = fl ? '#fff' : '#3b2c16'; c.lineWidth = 10; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2, w = Math.sin(t * 2 + i) * 8; c.beginPath(); c.moveTo(Math.cos(a) * R * 0.5, R * 0.3 + Math.sin(a) * R * 0.3); c.quadraticCurveTo(Math.cos(a) * R * 1.1, R * 0.6 + Math.sin(a) * R * 0.5 + w, Math.cos(a) * R * 1.45, R * 0.4 + Math.sin(a) * R * 0.9); c.stroke(); }
      for (const s of [-1, 1]) { c.strokeStyle = fl ? '#fff' : '#4a3a24'; c.lineWidth = 16; c.beginPath(); c.moveTo(s * R * 0.7, -R * 0.1); c.quadraticCurveTo(s * R * 1.3, -R * 0.5 + Math.sin(t * 2 + s) * 10, s * R * 1.3, R * 0.3 + Math.cos(t * 2) * 8); c.stroke(); c.fillStyle = c2; c.beginPath(); c.arc(s * R * 1.3, R * 0.35 + Math.cos(t * 2) * 8, 12, 0, TAU); c.fill(); }
      c.fillStyle = fl ? '#fff' : '#5b4326'; c.beginPath(); c.ellipse(0, 0, R * 0.85, R, 0, 0, TAU); c.fill(); c.fillStyle = fl ? '#fff' : '#6d5130'; c.beginPath(); c.ellipse(-R * 0.25, -R * 0.2, R * 0.35, R * 0.7, 0.1, 0, TAU); c.fill();
      c.strokeStyle = '#2b1f0e'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * 0.3, -R * 0.9); c.quadraticCurveTo(i * R * 0.35, 0, i * R * 0.25, R * 0.9); c.stroke(); }
      for (let i = 0; i < 7; i++) { const a = PI + i * PI / 6; c.fillStyle = i % 2 ? c1 : c2; c.beginPath(); c.ellipse(Math.cos(a) * R * 0.85, -R * 0.75 + Math.sin(a) * R * 0.45, 20, 11, a, 0, TAU); c.fill(); }
      glow(c, 0, -R * 0.2, R * 0.7, ph > 1 ? '#ff7a33' : c2, 0.5); c.fillStyle = ph > 1 ? '#ffcf5a' : '#e8ffb0'; c.beginPath(); c.moveTo(-R * 0.45, -R * 0.35); c.lineTo(-R * 0.1, -R * 0.2); c.lineTo(-R * 0.4, -R * 0.1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 0.45, -R * 0.35); c.lineTo(R * 0.1, -R * 0.2); c.lineTo(R * 0.4, -R * 0.1); c.closePath(); c.fill();
      c.fillStyle = '#1a1208'; c.beginPath(); c.ellipse(0, R * 0.25, R * 0.3, R * 0.14 + Math.sin(t * 3) * 3, 0, 0, TAU); c.fill(); break;
    }
    case 'boss_gallertkoenig': {
      const w = 1 + Math.sin(t * 2.5) * 0.04; c.scale(w, 2 - w);
      c.strokeStyle = fl ? '#fff' : rgba(c2, 0.8); c.lineWidth = 9; c.lineCap = 'round'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * R * 0.27, R * 0.5); for (let k = 1; k <= 5; k++) c.lineTo(i * R * 0.27 + Math.sin(t * 3 + k * 0.8 + i) * 8, R * 0.5 + k * R * 0.17); c.stroke(); }
      const g = c.createRadialGradient(-R * 0.3, -R * 0.4, 6, 0, 0, R * 1.05); g.addColorStop(0, fl ? '#fff' : c2); g.addColorStop(1, fl ? '#fff' : c1); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, PI, TAU); c.quadraticCurveTo(R * 0.7, R * 0.7, 0, R * 0.55); c.quadraticCurveTo(-R * 0.7, R * 0.7, -R, 0); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-R * 0.4, -R * 0.55, R * 0.3, R * 0.12, -0.5, 0, TAU); c.fill();
      c.fillStyle = fl ? '#fff' : '#ffd24a'; c.beginPath(); c.moveTo(-R * 0.5, -R * 0.95); for (let i = 0; i < 5; i++) { c.lineTo(-R * 0.5 + i * R * 0.25 + R * 0.125, -R * 1.35); c.lineTo(-R * 0.5 + (i + 1) * R * 0.25, -R * 0.95); } c.closePath(); c.fill();
      c.fillStyle = '#0e2a52'; c.beginPath(); c.arc(-R * 0.3, -R * 0.1, R * 0.15, 0, TAU); c.arc(R * 0.3, -R * 0.1, R * 0.15, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-R * 0.26, -R * 0.14, R * 0.05, 0, TAU); c.arc(R * 0.34, -R * 0.14, R * 0.05, 0, TAU); c.fill(); c.strokeStyle = '#0e2a52'; c.lineWidth = 3; c.beginPath(); c.arc(0, R * 0.12, R * 0.25, 0.2, PI - 0.2); c.stroke(); break;
    }
    case 'boss_boreas': {
      for (let k = 0; k < 4; k++) { c.strokeStyle = rgba(k % 2 ? B.col2 : B.col, 0.8 - k * 0.12); c.lineWidth = 7 - k; c.beginPath(); for (let a = 0; a < TAU * 1.5; a += 0.2) { const rr2 = R * (0.35 + a / (TAU * 1.5) * (0.7 + k * 0.1)), aa = a + t * (2.4 - k * 0.3) + k * 1.6; const px = Math.cos(aa) * rr2, py = Math.sin(aa) * rr2 * 0.85; if (a === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke(); }
      glow(c, 0, 0, R * 1.6, B.col2, 0.4); c.fillStyle = fl ? '#fff' : '#e6fbff'; c.beginPath(); c.arc(0, 0, R * 0.38, 0, TAU); c.fill(); c.fillStyle = fl ? '#fff' : (ph > 1 ? '#ff6a8a' : '#2a5b7a'); c.beginPath(); c.ellipse(0, 0, R * 0.2, R * 0.26, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-R * 0.06, -R * 0.08, R * 0.05, 0, TAU); c.fill();
      for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * TAU / 5, rr2 = R * 1.25; c.save(); c.translate(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.8); c.rotate(a + PI / 2); c.fillStyle = fl ? '#fff' : '#cdf4ff'; c.beginPath(); c.moveTo(0, -11); c.lineTo(5, 0); c.lineTo(0, 11); c.lineTo(-5, 0); c.closePath(); c.fill(); c.restore(); } break;
    }
    case 'boss_umbra': {
      const dr = ph >= 3 ? 1.4 : 1; glow(c, 0, 0, R * 2.4, '#a56bff', 0.28 * dr);
      c.fillStyle = fl ? '#fff' : '#1a1030'; c.beginPath(); c.moveTo(-R * 0.9, R * 1.4); for (let i = 0; i <= 6; i++) c.lineTo(-R * 0.9 + i * R * 0.3, R * 1.4 + (i % 2 ? 10 : -4) + Math.sin(t * 4 + i) * 5); c.lineTo(R * 0.9, R * 1.4); c.lineTo(R * 0.55, -R * 0.4); c.lineTo(-R * 0.55, -R * 0.4); c.closePath(); c.fill();
      c.fillStyle = fl ? '#fff' : '#2a1b4a'; c.beginPath(); c.moveTo(-R * 1.1, R * 0.6); c.quadraticCurveTo(-R * 1.5, 0, -R * 0.6, -R * 0.35); c.lineTo(-R * 0.4, R * 1.0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(R * 1.1, R * 0.6); c.quadraticCurveTo(R * 1.5, 0, R * 0.6, -R * 0.35); c.lineTo(R * 0.4, R * 1.0); c.closePath(); c.fill();
      c.fillStyle = fl ? '#fff' : '#120a22'; c.beginPath(); c.arc(0, -R * 0.55, R * 0.62, 0, TAU); c.fill(); glow(c, -R * 0.25, -R * 0.55, R * 0.4, '#a56bff', 0.9); glow(c, R * 0.25, -R * 0.55, R * 0.4, '#a56bff', 0.9); c.fillStyle = fl ? '#fff' : '#f0dcff'; c.fillRect(-R * 0.38, -R * 0.6, R * 0.26, R * 0.12); c.fillRect(R * 0.12, -R * 0.6, R * 0.26, R * 0.12);
      c.fillStyle = fl ? '#fff' : '#ffd24a'; c.beginPath(); c.moveTo(-R * 0.6, -R * 1.0); for (let i = 0; i < 4; i++) { c.lineTo(-R * 0.6 + i * R * 0.3 + R * 0.15, -R * 1.55); c.lineTo(-R * 0.6 + (i + 1) * R * 0.3, -R * 1.0); } c.closePath(); c.fill(); c.fillStyle = '#a56bff'; c.beginPath(); c.arc(0, -R * 1.2, R * 0.08, 0, TAU); c.fill();
      for (let i = 0; i < 3 + ph; i++) { const a = t * 1.6 + i * TAU / (3 + ph); c.fillStyle = rgba('#a56bff', 0.85); c.beginPath(); c.arc(Math.cos(a) * R * 1.4, Math.sin(a) * R * 0.9, 7, 0, TAU); c.fill(); } break;
    }
    default: c.fillStyle = c1; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  }
}
function drawStatus(c, e, R, lift, t, col) {
  c.save(); c.translate(e.x, e.y - lift);
  if (e.elite) { c.strokeStyle = '#ffd24a'; c.lineWidth = 2.5; c.setLineDash([8, 6]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(0, 0, R * 1.15 + 3, 0, TAU); c.stroke(); c.setLineDash([]); }
  if (e.shield > 0) { c.strokeStyle = 'rgba(159,208,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R * 1.3, 0, TAU); c.stroke(); c.fillStyle = 'rgba(159,208,255,.12)'; c.fill(); }
  if (e.inv > 0 && e.boss) { c.strokeStyle = 'rgba(255,255,255,' + (0.4 + Math.sin(t * 14) * 0.3) + ')'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R * 1.25, 0, TAU); c.stroke(); }
  if (e.frozenT > 0) { c.fillStyle = 'rgba(190,240,255,.55)'; rrect(c, -R * 1.05, -R * 1.1, R * 2.1, R * 2.2, 6); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
  else if (e.chill > 0 || e.slowT > 0) { c.strokeStyle = 'rgba(159,230,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, R * 0.2, R * 1.1, 0.2, PI - 0.2); c.stroke(); }
  if (e.burn > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1, fx = Math.cos(a) * R * 0.6, fy = -R * 0.6 - ((t * 40 + i * 13) % 18); c.fillStyle = i % 2 ? '#ffd24a' : '#ff7a33'; c.beginPath(); c.ellipse(fx, fy, 3.5, 5, 0, 0, TAU); c.fill(); }
  if (e.wet > 0) { c.fillStyle = 'rgba(61,155,255,.8)'; for (let i = 0; i < 3; i++) { const dy = ((t * 30 + i * 9) % 16); c.beginPath(); c.arc(-R * 0.5 + i * R * 0.5, -R * 0.4 + dy, 2.2, 0, TAU); c.fill(); } }
  if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; c.fillStyle = '#ffd24a'; c.font = '14px ' + FB; c.textAlign = 'center'; c.fillText('★', Math.cos(a) * R * 0.8, -R * 1.2 + Math.sin(a) * 4); }
  if (e.root > 0) { c.strokeStyle = '#5a8a2e'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; c.beginPath(); c.moveTo(Math.cos(a) * R * 1.2, R * 0.9); c.lineTo(Math.cos(a) * R * 0.5, -R * 0.1); c.stroke(); } }
  if (e.decay > 0) { c.fillStyle = 'rgba(165,107,255,.9)'; c.font = '13px ' + FD; c.textAlign = 'center'; c.fillText('x' + e.decay, 0, -R * 1.5 - 4); }
  if (!e.boss && (e.hp < e.maxHp || e.elite)) {
    const w = Math.max(30, R * 2.3), y = -R - 16 - (e.elite ? 6 : 0), k = clamp(e.hp / e.maxHp, 0, 1);
    c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(-w / 2 - 1, y - 1, w + 2, 6); c.fillStyle = e.elite ? '#ffd24a' : '#ff5a5a'; c.fillRect(-w / 2, y, w * k, 4);
    if (e.shield > 0) { c.fillStyle = '#9fd0ff'; c.fillRect(-w / 2, y - 3, w * clamp(e.shield / e.maxHp, 0, 1), 2); }
    if (e.elite) { text(c, e.n, 0, y - 10, 13, '#ffe9a6', 'center', FB, 'rgba(0,0,0,.8)'); }
  }
  c.restore();
}

/* ---------- Welt-Objekte ---------- */
const DCOL = { combat: '#ff6a5a', elite: '#ffd24a', shop: '#ffd24a', forge: '#ff9a4a', altar: '#c9a0ff', event: '#9ff0c8', rest: '#6dff9a', boss: '#ff4a8a' };
function drawRect(c, q, b) {
  const top = mix(b.wall, '#ffffff', 0.12), side = mix(b.wall, '#000000', 0.35), d = 12;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(q.x + 4, q.y + q.h - 2, q.w, d + 6);
  c.fillStyle = side; c.fillRect(q.x, q.y + q.h - d, q.w, d + 8); c.fillStyle = top; rrect(c, q.x, q.y - 8, q.w, q.h, 5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(q.x + 3, q.y - 6, q.w - 6, 4); c.strokeStyle = rgba(b.acc, 0.35); c.lineWidth = 1.5; rrect(c, q.x + 0.75, q.y - 7.25, q.w - 1.5, q.h - 1.5, 5); c.stroke();
  if (q.wall) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(q.x + 8, q.y + 6); c.lineTo(q.x + q.w / 2, q.y + q.h / 2); c.lineTo(q.x + q.w - 8, q.y + 12); c.stroke(); }
}
function drawHaz(c, h, t) {
  const col = { thorn: '#5a8a2e', water: '#3d9bff', ice: '#bff0ff', lava: '#ff6a2a' }[h.kind];
  c.save(); c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.clip();
  const g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r); g.addColorStop(0, rgba(col, h.kind === 'ice' ? 0.35 : 0.5)); g.addColorStop(1, rgba(col, h.kind === 'ice' ? 0.2 : 0.28)); c.fillStyle = g; c.fillRect(h.x - h.r, h.y - h.r, h.r * 2, h.r * 2);
  if (h.kind === 'water') { c.strokeStyle = 'rgba(190,230,255,.45)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(h.x, h.y, ((t * 18 + i * h.r / 3) % h.r), 0, TAU); c.stroke(); } }
  if (h.kind === 'lava') { for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.3, rr2 = h.r * (0.3 + (i % 3) * 0.22); c.fillStyle = rgba('#ffd24a', 0.35 + Math.sin(t * 3 + i) * 0.2); c.beginPath(); c.arc(h.x + Math.cos(a) * rr2, h.y + Math.sin(a) * rr2, 6 + (i % 3) * 3, 0, TAU); c.fill(); } }
  if (h.kind === 'ice') { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(h.x - h.r * 0.6, h.y + h.r * 0.2); c.lineTo(h.x - h.r * 0.1, h.y - h.r * 0.1); c.lineTo(h.x + h.r * 0.5, h.y - h.r * 0.5); c.moveTo(h.x - h.r * 0.1, h.y - h.r * 0.1); c.lineTo(h.x + h.r * 0.2, h.y + h.r * 0.5); c.stroke(); }
  if (h.kind === 'thorn') { c.fillStyle = '#2d4a16'; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr2 = h.r * (0.2 + (i % 5) * 0.17), x = h.x + Math.cos(a) * rr2, y = h.y + Math.sin(a) * rr2; c.beginPath(); c.moveTo(x - 4, y + 5); c.lineTo(x, y - 8); c.lineTo(x + 4, y + 5); c.closePath(); c.fill(); } }
  c.restore(); c.strokeStyle = rgba(col, 0.7); c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.stroke(); c.setLineDash([]);
}
function drawZone(c, z, t) {
  const col = z.kind === 'poison' ? '#7dff5a' : z.kind === 'mud' ? '#8a6a3a' : z.kind === 'decay' ? '#a56bff' : z.kind === 'heal' ? '#6dff9a' : z.kind === 'frost' ? '#9fe6ff' : EL_COL[z.el] || '#fff';
  const fade = Math.min(1, z.t * 2, (z.t0 !== undefined ? 1 : 1)); c.save(); c.globalAlpha = fade;
  const g = c.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.r); g.addColorStop(0, rgba(col, z.side === 'e' ? 0.36 : 0.28)); g.addColorStop(0.8, rgba(col, z.side === 'e' ? 0.24 : 0.16)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill();
  c.strokeStyle = rgba(z.side === 'e' ? '#ff5a5a' : col, 0.65); c.lineWidth = 2.5; c.setLineDash([10, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(z.x, z.y, z.r * 0.97, 0, TAU); c.stroke(); c.setLineDash([]);
  if (z.kind === 'pull') { c.strokeStyle = rgba(col, 0.6); c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); for (let a = 0; a < 4.2; a += 0.25) { const rr2 = z.r * (1 - a / 4.6), aa = a + t * 7 + k * 2.1; if (a === 0) c.moveTo(z.x + Math.cos(aa) * rr2, z.y + Math.sin(aa) * rr2); else c.lineTo(z.x + Math.cos(aa) * rr2, z.y + Math.sin(aa) * rr2); } c.stroke(); } }
  else if (z.kind === 'fire') { for (let i = 0; i < 5; i++) { const a = i * 1.7 + t * 0.7, rr2 = z.r * (0.2 + (i % 3) * 0.25), fy = ((t * 50 + i * 17) % 26); c.fillStyle = i % 2 ? '#ffd24a' : '#ff6a2a'; c.beginPath(); c.ellipse(z.x + Math.cos(a) * rr2, z.y + Math.sin(a) * rr2 * 0.8 - fy * 0.5, 5, 8 - fy * 0.15, 0, 0, TAU); c.fill(); } }
  else if (z.kind === 'heal') { c.fillStyle = rgba('#d4ffe2', 0.8); for (let i = 0; i < 5; i++) { const a = i * 1.3, rr2 = z.r * (0.2 + (i % 3) * 0.25), fy = ((t * 30 + i * 11) % 30); c.fillRect(z.x + Math.cos(a) * rr2 - 1.5, z.y + Math.sin(a) * rr2 * 0.8 - fy, 3, 9); c.fillRect(z.x + Math.cos(a) * rr2 - 4.5, z.y + Math.sin(a) * rr2 * 0.8 - fy + 3, 9, 3); } }
  else if (z.kind === 'poison' || z.kind === 'decay') { c.fillStyle = rgba(col, 0.5); for (let i = 0; i < 4; i++) { const a = i * 1.9 + t * 0.4, rr2 = z.r * (0.25 + (i % 3) * 0.2), fy = ((t * 18 + i * 9) % 22); c.beginPath(); c.arc(z.x + Math.cos(a) * rr2, z.y + Math.sin(a) * rr2 - fy, 5 - fy * 0.1, 0, TAU); c.fill(); } }
  if (z.ladder) { const n = z.rods || 3; c.strokeStyle = rgba('#ffdf3d', 0.8); c.lineWidth = 2.5; const pts = []; for (let i = 0; i < n; i++) { const a = i * TAU / n - PI / 2, x = z.x + Math.cos(a) * z.r * 0.92, y = z.y + Math.sin(a) * z.r * 0.92; pts.push([x, y]); c.fillStyle = '#c8b030'; c.fillRect(x - 3, y - 20, 6, 24); glow(c, x, y - 22, 14, '#ffdf3d', 0.7); }
    c.beginPath(); pts.forEach((q, i) => { const q2 = pts[(i + 1) % n], mx = (q[0] + q2[0]) / 2 + Math.sin(t * 40 + i) * 6, my = (q[1] + q2[1]) / 2 + Math.cos(t * 37 + i) * 6; c.moveTo(q[0], q[1] - 20); c.lineTo(mx, my - 20); c.lineTo(q2[0], q2[1] - 20); }); c.stroke(); }
  c.restore();
}
function drawWave(c, w) { c.save(); const col = EL_COL[w.el], k = 1 - w.r / w.mx; c.globalAlpha = clamp(k * 1.6, 0.15, 0.9); c.strokeStyle = col; c.lineWidth = 10 + 10 * k; c.beginPath(); c.arc(w.x, w.y, w.r, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(w.x, w.y, w.r, 0, TAU); c.stroke(); c.restore(); }
function drawAlly(c, a, t) {
  c.save(); c.translate(a.x, a.y); if (a.hurt > 0) c.filter = 'brightness(2)';
  if (a.kind === 'qualle') {
    const by = Math.sin(a.ph) * 3, im = art('allies/qualle'); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 18, 9, 3, 0, 0, TAU); c.fill(); glow(c, 0, by, 24, '#3d9bff', 0.35);
    if (im) artDraw(c, im, 0, by + 12, 34, false); else { c.fillStyle = 'rgba(120,190,255,.85)'; c.beginPath(); c.arc(0, by, 11, PI, TAU); c.quadraticCurveTo(11, by + 6, 6, by + 7); c.lineTo(-6, by + 7); c.quadraticCurveTo(-11, by + 6, -11, by); c.fill(); c.strokeStyle = 'rgba(200,230,255,.8)'; c.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 4, by + 7); c.quadraticCurveTo(i * 4 + Math.sin(a.ph + i) * 3, by + 13, i * 4, by + 18); c.stroke(); } c.fillStyle = '#0e2a52'; c.fillRect(-4, by - 3, 2, 3); c.fillRect(2, by - 3, 2, 3); }
  } else {
    const im = art('allies/muddy'); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 22, 22, 7, 0, 0, TAU); c.fill(); const sq = a.swing > 0 ? 1 + Math.sin(a.swing / 0.25 * PI) * 0.12 : 1; c.scale(sq, 2 - sq);
    if (im) artDraw(c, im, 0, 24, 62, false); else { c.fillStyle = '#6b5a3a'; rrect(c, -20, -16, 40, 36, 10); c.fill(); c.fillStyle = '#85704a'; c.beginPath(); c.arc(0, -20, 14, 0, TAU); c.fill(); c.fillStyle = '#9bbf5a'; c.fillRect(-12, -30, 24, 5); c.fillStyle = '#fff6c0'; c.fillRect(-7, -22, 4, 5); c.fillRect(3, -22, 4, 5); c.fillStyle = '#6b5a3a'; c.beginPath(); c.arc(-26, 0, 9, 0, TAU); c.arc(26, 0, 9, 0, TAU); c.fill(); }
  }
  c.restore(); if (a.hp < a.maxHp) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(a.x - 16, a.y - a.r - 14, 32, 4); c.fillStyle = '#6dff9a'; c.fillRect(a.x - 16, a.y - a.r - 14, 32 * clamp(a.hp / a.maxHp, 0, 1), 4); }
}
function drawTel(c, tt, t) {
  const k = 1 - tt.t / tt.t0, en = tt.side === 'e', col = en ? '#ff4a4a' : '#7dffa8', ec = EL_COL[tt.el];
  c.save();
  if (tt.sh === 'c') {
    c.fillStyle = rgba(col, 0.08 + 0.14 * k); c.beginPath(); c.arc(tt.x, tt.y, tt.r, 0, TAU); c.fill();
    c.fillStyle = rgba(en ? ec : col, 0.22 + 0.2 * k); c.beginPath(); c.arc(tt.x, tt.y, tt.r * k, 0, TAU); c.fill();
    c.strokeStyle = rgba(col, 0.55 + 0.45 * k); c.lineWidth = 3; c.beginPath(); c.arc(tt.x, tt.y, tt.r, 0, TAU); c.stroke();
    if (en) { c.strokeStyle = rgba(ec, 0.8); c.lineWidth = 2; c.setLineDash([6, 8]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(tt.x, tt.y, tt.r * 0.8, 0, TAU); c.stroke(); c.setLineDash([]); }
  } else {
    c.translate(tt.x, tt.y); c.rotate(tt.a);
    c.fillStyle = rgba(col, 0.07 + 0.12 * k); c.fillRect(0, -tt.w / 2, tt.len, tt.w);
    c.fillStyle = rgba(en ? ec : col, 0.2 + 0.25 * k); c.fillRect(0, -tt.w / 2 * k, tt.len, tt.w * k);
    c.strokeStyle = rgba(col, 0.5 + 0.5 * k); c.lineWidth = 2.5; c.strokeRect(0, -tt.w / 2, tt.len, tt.w);
  }
  c.restore();
}
function drawPB(c, b, P) {
  const col = EL_COL[b.el], a = Math.atan2(b.vy, b.vx), t = G.t;
  c.save(); c.translate(b.x, b.y);
  if (b.vis === 'anchor') { c.restore(); c.strokeStyle = '#aab3cc'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(P.x, P.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]); c.save(); c.translate(b.x, b.y); c.rotate(t * 12); c.strokeStyle = '#e4e8f4'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(12, 0); c.moveTo(6, -8); c.lineTo(6, 8); c.moveTo(-12, 0); c.lineTo(-18, -7); c.moveTo(-12, 0); c.lineTo(-18, 7); c.stroke(); glow(c, 0, 0, 24, col, 0.5); c.restore(); return; }
  c.rotate(a);
  c.strokeStyle = rgba(col, 0.35); c.lineWidth = b.r * 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18 - b.r, 0); c.lineTo(0, 0); c.stroke();
  switch (b.vis) {
    case 'arrow': c.strokeStyle = '#e8d9b8'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-16, 0); c.lineTo(10, 0); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(16, 0); c.lineTo(8, -5); c.lineTo(8, 5); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-18, -3, 5, 2); c.fillRect(-18, 1, 5, 2); break;
    case 'flood': glow(c, 0, 0, 36, col, 0.55); c.fillStyle = '#dff2ff'; c.beginPath(); c.moveTo(22, 0); c.quadraticCurveTo(2, -20, -14, -16); c.quadraticCurveTo(-4, 0, -14, 16); c.quadraticCurveTo(2, 20, 22, 0); c.fill(); break;
    case 'shard': c.fillStyle = col; c.beginPath(); c.moveTo(12, 0); c.lineTo(0, -4.5); c.lineTo(-9, 0); c.lineTo(0, 4.5); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-2, -1, 8, 2); break;
    case 'card': c.rotate(t * 20); c.fillStyle = '#fff'; rrect(c, -6, -8, 12, 16, 2); c.fill(); c.fillStyle = col; c.fillRect(-4, -6, 8, 12); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); break;
    case 'joker': c.rotate(t * 14); glow(c, 0, 0, 36, '#ffd24a', 0.7); c.fillStyle = '#fff'; rrect(c, -10, -14, 20, 28, 3); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-7, -11, 14, 22); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); break;
    case 'wind': glow(c, 0, 0, 20, col, 0.35); c.strokeStyle = '#eafff6'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(-8, 0, 14, -0.9, 0.9); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(-10, 0, 9, -0.9, 0.9); c.stroke(); break;
    case 'ice': glow(c, 0, 0, 24, col, 0.5); c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(24, 0); c.lineTo(-2, -6); c.lineTo(-14, 0); c.lineTo(-2, 6); c.closePath(); c.fill(); break;
    case 'shadow': glow(c, 0, 0, b.r * 3.4, '#a56bff', 0.7); c.fillStyle = '#1a0f2e'; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill(); c.strokeStyle = '#c9a0ff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e8d4ff'; c.beginPath(); c.arc(b.r * 0.3, 0, b.r * 0.3, 0, TAU); c.fill(); break;
    case 'rock': c.rotate(t * 10); c.fillStyle = '#8a6a43'; c.beginPath(); c.moveTo(-9, -4); c.lineTo(-2, -10); c.lineTo(9, -5); c.lineTo(8, 6); c.lineTo(-3, 9); c.closePath(); c.fill(); c.strokeStyle = '#3b2c16'; c.lineWidth = 2; c.stroke(); break;
    case 'spirit': glow(c, 0, 0, 16, '#e6e9ff', 0.6); c.fillStyle = '#f4f4ff'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); break;
    default: glow(c, 0, 0, b.r * 3.2, col, 0.6); c.fillStyle = col; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, b.r * 0.5, 0, TAU); c.fill();
  }
  c.restore();
}
function drawEB(c, b) {
  const col = EL_COL[b.el], a = Math.atan2(b.vy, b.vx); c.save(); c.translate(b.x, b.y);
  if (b.vis === 'needle') { c.rotate(a); glow(c, 0, 0, 18, col, 0.5); c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(18, 0); c.lineTo(-10, -3); c.lineTo(-10, 3); c.closePath(); c.fill(); }
  else if (b.vis === 'shard') { c.rotate(a); glow(c, 0, 0, 16, col, 0.45); c.fillStyle = col; c.beginPath(); c.moveTo(11, 0); c.lineTo(0, -5); c.lineTo(-9, 0); c.lineTo(0, 5); c.closePath(); c.fill(); c.strokeStyle = '#ff5a5a'; c.lineWidth = 1.5; c.stroke(); }
  else { glow(c, 0, 0, b.r * 3.4, '#ff4a4a', 0.35); glow(c, 0, 0, b.r * 2.6, col, 0.6); c.fillStyle = col; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, b.r * 0.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,60,60,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, b.r + 1.5, 0, TAU); c.stroke(); }
  c.restore();
}
function drawFx(c) {
  for (const f of G.fx) {
    const k = f.t / f.dur; c.save();
    if (f.k === 'ring') { c.strokeStyle = f.col; c.globalAlpha = 1 - k; c.lineWidth = f.w * (1 - k) + 1; c.beginPath(); c.arc(f.x, f.y, f.r * (0.25 + 0.75 * (1 - (1 - k) * (1 - k))), 0, TAU); c.stroke(); }
    else if (f.k === 'part') { c.globalAlpha = 1 - k; c.fillStyle = f.col; const s = f.size * (1 - k * 0.6); c.fillRect(f.x - s / 2, f.y - s / 2, s, s); }
    else if (f.k === 'line') {
      const n = f.zig ? 8 : 1, dx = f.x2 - f.x1, dy = f.y2 - f.y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r = hashRng(f.sd + Math.floor(f.t * 60));
      for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? '#ffffff' : f.col; c.globalAlpha = (1 - k) * (pass ? 0.9 : 0.8); c.lineWidth = pass ? Math.max(1, f.w * 0.35) : f.w * (1 - k * 0.5); c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x1, f.y1); for (let i = 1; i < n; i++) { const j = (r() - 0.5) * f.zig * 2; c.lineTo(f.x1 + dx * i / n + nx * j, f.y1 + dy * i / n + ny * j); } c.lineTo(f.x2, f.y2); c.stroke(); }
    }
    else if (f.k === 'slash') { c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = (1 - k) * 0.9; const sw = -f.arc / 2 + f.arc * Math.min(1, k * 2.2); c.strokeStyle = f.col; c.lineCap = 'round'; c.lineWidth = 16 * (1 - k) + 2; c.beginPath(); c.arc(0, 0, f.range * 0.82, -f.arc / 2, sw); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.arc(0, 0, f.range * 0.82, Math.max(-f.arc / 2, sw - f.arc * 0.5), sw); c.stroke(); }
    else if (f.k === 'flash') { c.globalCompositeOperation = 'lighter'; glow(c, f.x, f.y, f.r * (0.6 + k * 0.6), f.col, (1 - k) * 0.9); }
    c.restore();
  }
}
function drawTexts(c) {
  for (const f of G.txt) { const k = f.t / f.dur, pop = k < 0.12 ? 0.7 + k / 0.12 * 0.5 : 1.2 - Math.min(0.2, (k - 0.12)); c.save(); c.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; c.translate(f.x, f.y); c.scale(pop, pop); text(c, String(f.s), 0, 0, f.size, f.col, 'center', FD, 'rgba(0,0,0,.85)'); c.restore(); }
}

/* ---------- Türen, NPC, Belohnungen ---------- */
function drawNpc(c, n, t) {
  const col = n.done ? '#6a7088' : '#ffd24a'; c.save(); c.translate(n.x, n.y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 22, 20, 7, 0, 0, TAU); c.fill(); glow(c, 0, 0, 60, col, n.done ? 0.12 : 0.28);
  const nsp = art('npc/' + n.kind); if (nsp) { c.globalAlpha = n.done ? 0.7 : 1; artDraw(c, nsp, 0, 22 + (1 - ART_FOOT) * 100, 100, false); c.globalAlpha = 1; } else {
  c.fillStyle = '#3a2a5e'; c.beginPath(); c.moveTo(-20, 22); c.lineTo(20, 22); c.lineTo(11, -8); c.lineTo(-11, -8); c.closePath(); c.fill(); c.fillStyle = '#4a3578'; c.beginPath(); c.arc(0, -14, 13, 0, TAU); c.fill(); c.fillStyle = '#120a22'; c.beginPath(); c.arc(0, -12, 8, 0, TAU); c.fill(); c.fillStyle = col; c.fillRect(-5, -13, 3, 3); c.fillRect(2, -13, 3, 3);
  }
  const by = Math.sin(t * 2.5) * 4; icon(c, n.ic, 0, -50 + by, 28, col, 2.4); c.restore();
  const names = { shop: 'Händler', forge: 'Schmiede', altar: 'Altar', event: 'Schrein', rest: 'Rastplatz' }; text(c, names[n.kind], n.x, n.y + 46, 16, col, 'center', FD, 'rgba(0,0,0,.8)');
}
const RWCOL = { special: '#7be0ff', card: '#c9a0ff', bosscards: '#ffd24a', gold: '#ffd24a', heal: '#6dff9a', hp: '#ff6a8a' };
function drawReward(c, r, t) {
  const col = RWCOL[r.k], by = Math.sin(t * 3) * 5; c.save(); c.translate(r.x, r.y);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 26, 20, 6, 0, 0, TAU); c.fill(); glow(c, 0, by, 70, col, 0.5 + Math.sin(t * 4) * 0.12);
  c.fillStyle = 'rgba(10,13,20,.9)'; c.beginPath(); c.arc(0, by, r.k === 'bosscards' ? 30 : 24, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); icon(c, r.k === 'bosscards' ? 'boss' : RW_ICON[r.k], 0, by, r.k === 'bosscards' ? 34 : 28, col, 2.4);
  c.restore(); text(c, r.k === 'bosscards' ? 'Boss-Beute' : RW_LABEL[r.k], r.x, r.y + 48, 16, col, 'center', FD, 'rgba(0,0,0,.8)');
}
function drawPickups(c) {
  const t = G.t; for (const p of G.pick) {
    if (p.k === 'inst') { const it = INSTANT.find(i => i.id === p.id), by = Math.sin(t * 4 + p.x) * 3; glow(c, p.x, p.y + by, 34, it.col, 0.6); c.save(); c.translate(p.x, p.y + by); c.rotate(PI / 4); c.fillStyle = 'rgba(10,13,20,.92)'; rrect(c, -11, -11, 22, 22, 4); c.fill(); c.strokeStyle = it.col; c.lineWidth = 2.5; c.stroke(); c.restore(); icon(c, it.ic, p.x, p.y + by, 16, it.col, 2); continue; }
    const pi = art(p.k === 'gold' ? 'obj/gold' : 'obj/heart');
    if (pi) { const sx = p.k === 'gold' ? 0.3 + Math.abs(Math.cos(t * 6 + p.x)) * 0.7 : 1 + Math.sin(t * 8) * 0.08; glow(c, p.x, p.y, p.k === 'gold' ? 14 : 20, p.k === 'gold' ? '#ffd24a' : '#ff6a8a', 0.35); c.save(); c.translate(p.x, p.y); c.scale(sx, p.k === 'gold' ? 1 : sx); c.drawImage(pi, -11, -11, 22, 22); c.restore(); continue; }
    if (p.k === 'gold') { const sx = Math.abs(Math.cos(t * 6 + p.x)); c.fillStyle = '#ffd24a'; c.beginPath(); c.ellipse(p.x, p.y, 6 * (0.3 + sx * 0.7), 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 1.5; c.stroke(); glow(c, p.x, p.y, 14, '#ffd24a', 0.35); }
    else { glow(c, p.x, p.y, 20, '#ff6a8a', 0.5); c.save(); c.translate(p.x, p.y); const s = 1 + Math.sin(t * 8) * 0.1; c.scale(s, s); c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-12, -2, -6, -10, 0, -4); c.bezierCurveTo(6, -10, 12, -2, 0, 7); c.fill(); c.restore(); }
  }
}

/* ---------- Spieler ---------- */
function drawPlayer(c) {
  const P = G.P, t = G.t, h = P.hero; if (!P) return;
  let alpha = 1; if (P.windT > 0 || P.hedi > 0) alpha = 0.4 + Math.sin(t * 20) * 0.08; else if (P.dead) alpha = 0.3; else if (P.iframes > 0 && P.roll <= 0 && P.iframes < 1.5 && Math.floor(t * 30) % 2) alpha = 0.45;
  if (P.roll > 0) {
    c.save(); c.globalAlpha = 0.35; c.fillStyle = h.look.body; for (let i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(P.x - P.vx * 0.012 * i, P.y - P.vy * 0.012 * i, 12, 14, 0, 0, TAU); c.fill(); } c.restore();
    c.save(); c.translate(P.x, P.y); c.rotate(P.rollDir + (0.26 - P.roll) * 24); c.translate(-P.x, -P.y); drawHero(c, h, P.x, P.y, { face: 0, t, moving: false, alpha: 0.9, s: 0.85, noShadow: true }); c.restore();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(P.x, P.y + 13, 12, 4, 0, 0, TAU); c.fill(); return;
  }
  const w = P.w, rate = w.rate * P.st.aspd * (1 + P.bf.aspd), k = 1 - clamp(P.atkCd * rate, 0, 1); let sw = 0;
  if (w.kind === 'melee' && k < 0.4) { const kk = k / 0.4; sw = (kk - 0.5) * w.arc * (P.atkN % 2 ? 1 : -1) * (h.look.weapon === 'fist' ? 0 : 1); }
  if (P.shield > 0) { c.save(); c.strokeStyle = 'rgba(159,208,255,' + (0.55 + Math.sin(t * 8) * 0.15) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y - 2, 26, 0, TAU); c.stroke(); c.fillStyle = 'rgba(159,208,255,.1)'; c.fill(); c.restore(); }
  for (const b of P.buffs) { if (b.t > 0 && (b.aura)) { c.save(); c.strokeStyle = rgba(EL_COL[b.aura.el], 0.5); c.lineWidth = 3; c.setLineDash([8, 8]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(P.x, P.y, b.aura.r, 0, TAU); c.stroke(); c.restore(); } }
  if (P.buffs.length) glow(c, P.x, P.y, 44, '#ffd24a', 0.18);
  c.save(); if (P.flash > 0) { c.filter = 'brightness(2.2) saturate(.4)'; }
  drawHero(c, h, P.x, P.y, { face: P.face, t, moving: P.moving, z: P.z || 0, alpha, swing: sw, k, draw: P.atkCd > 0 && w.kind === 'proj' && k < 0.5, weaponBehind: Math.sin(P.face) < -0.3 });
  c.restore();
  if (P.burnT > 0) for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#ffd24a' : '#ff7a33'; c.beginPath(); c.ellipse(P.x + Math.cos(t * 7 + i * 2) * 9, P.y - 20 - ((t * 40 + i * 12) % 16), 3, 5, 0, 0, TAU); c.fill(); }
  if (P.stunT > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; c.fillStyle = '#ffd24a'; c.font = '14px ' + FB; c.textAlign = 'center'; c.fillText('★', P.x + Math.cos(a) * 14, P.y - 38 + Math.sin(a) * 4); }
  if (P.rootT > 0) { c.strokeStyle = '#5a8a2e'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; c.beginPath(); c.moveTo(P.x + Math.cos(a) * 20, P.y + 16); c.lineTo(P.x + Math.cos(a) * 8, P.y); c.stroke(); } }
  // Eiskristalle & Gefährten
  if (ct('eiskristall')) { const n = cv('eiskristall'); for (let k2 = 0; k2 < n; k2++) { if (P.crCd[k2] > 0) continue; const a = P.crAng + k2 * TAU / n, x = P.x + Math.cos(a) * 54, y = P.y + Math.sin(a) * 54; glow(c, x, y, 18, '#9fe6ff', 0.6); c.fillStyle = '#e6fbff'; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -11); c.lineTo(5, 0); c.lineTo(0, 11); c.lineTo(-5, 0); c.closePath(); c.fill(); c.restore(); } }
  if (ct('mensch')) { const n = cv('mensch', 'w'); for (let k2 = 0; k2 < n; k2++) { const a = P.spAng + k2 * PI, x = P.x + Math.cos(a) * 46, y = P.y + Math.sin(a) * 46 - 18 + Math.sin(t * 4 + k2) * 3; glow(c, x, y, 20, '#c9d4ff', 0.5); c.fillStyle = 'rgba(240,244,255,.92)'; c.beginPath(); c.arc(x, y - 3, 7, PI, TAU); c.lineTo(x + 7, y + 8); for (let i = 0; i < 3; i++) c.quadraticCurveTo(x + 7 - (i + 0.5) * 4.7, y + 12, x + 7 - (i + 1) * 4.67, y + 8); c.closePath(); c.fill(); c.fillStyle = '#2a2f40'; c.fillRect(x - 3.5, y - 4, 2.2, 3); c.fillRect(x + 1.5, y - 4, 2.2, 3); } }
}

/* ---------- Szene ---------- */
function drawScene(c) {
  const P = G.P, rm = G.room, b = BIOMES[rm.biome], t = G.t;
  drawFloor(c, rm); drawTorches(c, rm, t);
  for (const h of G.haz) drawHaz(c, h, t);
  for (const z of G.zones) drawZone(c, z, t);
  for (const w of G.waves) drawWave(c, w);
  for (const tt of G.tel) drawTel(c, tt, t);
  for (const d of G.doors) drawDoor(c, d, t, P);
  if (G.portal) drawPortal(c, G.portal, t);
  drawPickups(c);
  // Sortierte Objekte
  const L = [];
  pushWorldArt(L, c, rm, b);
  if (G.npc) L.push({ y: G.npc.y + 20, f: () => drawNpc(c, G.npc, t) });
  for (const r of G.rewards) L.push({ y: r.y, f: () => drawReward(c, r, t) });
  for (const s of G.spawnQ) L.push({ y: s.y, f: () => { const k = 1 - s.t / s.T; c.save(); c.strokeStyle = rgba(EL_COL[EN[s.id].el], 0.8); c.lineWidth = 3; c.setLineDash([6, 6]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(s.x, s.y, 26 - k * 8, 0, TAU); c.stroke(); c.restore(); text(c, '!', s.x, s.y, 20, '#ffd24a', 'center', FD, 'rgba(0,0,0,.7)'); } });
  for (const e of G.enemies) if (!e.dead) L.push({ y: e.y, f: () => drawEnemy(c, e) });
  for (const a of G.allies) L.push({ y: a.y, f: () => drawAlly(c, a, t) });
  if (P) L.push({ y: P.y, f: () => drawPlayer(c) });
  L.sort((a, b2) => a.y - b2.y); for (const o of L) o.f();
  for (const bb of G.pb) drawPB(c, bb, P);
  for (const bb of G.eb) drawEB(c, bb);
  drawFx(c); drawTexts(c);
}
function drawDark(c) {
  if (G.frostT > 0) { c.fillStyle = 'rgba(190,235,255,' + Math.min(0.3, G.frostT * 0.25) + ')'; c.fillRect(0, 0, W, H); }
  if (G.dark <= 0) return; const P = G.P, k = G.dark, z = G.cam.z, r = (330 - k * 90) * z, sp = w2s(P.x, P.y); const g = c.createRadialGradient(sp.x, sp.y, r * 0.35, sp.x, sp.y, r); g.addColorStop(0, 'rgba(8,4,18,0)'); g.addColorStop(1, 'rgba(8,4,18,' + 0.93 * k + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/* ---------- HUD ---------- */
function layoutButtons() {
  const B = [], touch = G.touch;
  if (touch) {
    B.push({ id: 'roll', x: 1160, y: 590, r: 52 }, { id: 'skill0', x: 1030, y: 640, r: 42 }, { id: 'skill1', x: 1060, y: 524, r: 50 }, { id: 'skill2', x: 1165, y: 466, r: 42 }, { id: 'pot', x: 930, y: 680, r: 34 }, { id: 'pause', x: 1240, y: 120, r: 26 });
  } else B.push({ id: 'roll', x: 484, y: 730, r: 25 }, { id: 'skill0', x: 560, y: 730, r: 25 }, { id: 'skill1', x: 628, y: 730, r: 29 }, { id: 'skill2', x: 696, y: 730, r: 25 }, { id: 'pot', x: 774, y: 730, r: 25 });
  return B;
}
function drawBtn(c, bt, t) {
  const P = G.P, R = G.run, h = P.hero; let ic = '', key = '', fill = 0, cdTxt = '', ready = true, col = EL_COL[h.el], pips = 0;
  if (bt.id === 'roll') { ic = 'tempo'; key = keyLabel('roll'); pips = P.rollCh; ready = P.rollCh > 0; fill = P.rollCh < P.st.rollCh ? 1 - P.rollT / P.st.rollCd : 1; col = '#cfd6e8'; if (P.rollCh > 0) fill = 1; }
  else if (bt.id === 'pot') { ic = 'trank'; key = keyLabel('pot'); ready = R.pot > 0 && P.hp < P.st.maxHp - 0.5; col = '#6dff9a'; cdTxt = String(R.pot); }
  else if (bt.id === 'pause') { c.save(); c.fillStyle = 'rgba(10,13,20,.6)'; c.beginPath(); c.arc(bt.x, bt.y, bt.r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(bt.x - 7, bt.y - 9, 5, 18); c.fillRect(bt.x + 2, bt.y - 9, 5, 18); c.restore(); return; }
  else { const i = +bt.id.slice(5), sl = R.sp[i], d = sl && SPECIALS[sl.id]; key = keyLabel('sp' + i);
    if (!d) { ic = 'funke'; col = '#4a5570'; ready = false; fill = 1; }
    else { ic = d.ic; col = EL_COL[d.el]; const cd = d.cd * (1 - P.st.spCdr); fill = P.sc[i] > 0 ? 1 - P.sc[i] / cd : 1; ready = P.sc[i] <= 0; if (P.sc[i] > 0) cdTxt = P.sc[i] >= 10 ? String(Math.ceil(P.sc[i])) : (Math.ceil(P.sc[i] * 10) / 10).toFixed(1).replace('.', ','); } }
  c.save(); const r = bt.r;
  c.fillStyle = 'rgba(10,13,20,.88)'; c.beginPath(); c.arc(bt.x, bt.y, r, 0, TAU); c.fill();
  if (fill < 1 || bt.id === 'skill1') { c.save(); c.beginPath(); c.arc(bt.x, bt.y, r - 1, 0, TAU); c.clip(); c.fillStyle = rgba(col, bt.id === 'skill1' ? 0.22 : 0.12); c.fillRect(bt.x - r, bt.y + r - 2 * r * clamp(fill, 0, 1), 2 * r, 2 * r); c.restore(); }
  if (ready && bt.id.startsWith('skill') && R.sp[+bt.id.slice(5)]) glow(c, bt.x, bt.y, r * 2.2, col, 0.45 + Math.sin(t * 6) * 0.2);
  c.strokeStyle = ready ? col : '#4a5570'; c.lineWidth = ready ? 3 : 2; c.beginPath(); c.arc(bt.x, bt.y, r, 0, TAU); c.stroke();
  if (fill < 1) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(bt.x, bt.y, r, -PI / 2, -PI / 2 + TAU * clamp(fill, 0, 1)); c.stroke(); }
  icon(c, ic, bt.x, bt.y - (cdTxt && bt.id.startsWith('skill') && !ready ? 2 : 0), r * 0.95, ready ? '#fff' : '#7a839c', 2.2);
  if (cdTxt) text(c, cdTxt, bt.x + (bt.id === 'pot' ? r * 0.55 : 0), bt.y + (bt.id === 'pot' ? r * 0.5 : 1), bt.id === 'pot' ? 16 : 17, bt.id === 'pot' ? '#6dff9a' : '#fff', 'center', FD, 'rgba(0,0,0,.9)');
  if (!G.touch) { const kw = key.length > 1 ? 5 + key.length * 3.6 : 9, kx = bt.x - r * 0.7, ky = bt.y - r * 0.7; c.fillStyle = '#0a0d14'; rrect(c, kx - kw, ky - 9, kw * 2, 18, 9); c.fill(); text(c, key, kx, ky + 1, key.length > 1 ? 10 : 12, '#c8cfe4', 'center', FD); }
  if (pips > 0 || bt.id === 'roll') { for (let i = 0; i < P.st.rollCh; i++) { c.fillStyle = i < pips ? '#cfd6e8' : '#2a2f40'; c.beginPath(); c.arc(bt.x + (i - (P.st.rollCh - 1) / 2) * 11, bt.y + r + 8, 3.5, 0, TAU); c.fill(); } }
  c.restore();
}
function drawHUD(c) {
  const P = G.P, R = G.run, rm = G.room, t = G.t, h = P.hero;
  const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, 'rgba(6,8,12,.95)'); g.addColorStop(1, 'rgba(6,8,12,.0)'); c.fillStyle = g; c.fillRect(0, 0, W, 100);
  // Porträt
  c.save(); c.fillStyle = '#161b27'; c.beginPath(); c.arc(54, 50, 34, 0, TAU); c.fill(); c.strokeStyle = EL_COL[h.el]; c.lineWidth = 3; c.stroke(); c.save(); c.beginPath(); c.arc(54, 50, 32, 0, TAU); c.clip(); glow(c, 54, 56, 36, EL_COL[h.el], 0.35); const si = art('sel/' + h.id); if (si) { const dm = artDims(si), sw = dm[0] * 0.78; c.drawImage(si, (dm[0] - sw) / 2, dm[1] * 0.02, sw, sw, 22, 18, 64, 64); } else drawHero(c, h, 54, 58, { face: 0.3, t, s: 1.2, noShadow: true }); c.restore(); c.restore();
  // Leben
  const hx0 = 100, hy = 22, hw = 300, hh = 26, k = clamp(P.hp / P.st.maxHp, 0, 1);
  c.fillStyle = 'rgba(0,0,0,.7)'; rrect(c, hx0 - 2, hy - 2, hw + 4, hh + 4, 9); c.fill(); const gg = c.createLinearGradient(0, hy, 0, hy + hh); gg.addColorStop(0, k < 0.3 ? '#ff7a7a' : '#ff6a7a'); gg.addColorStop(1, k < 0.3 ? '#c02020' : '#c0304a'); c.fillStyle = gg; rrect(c, hx0, hy, Math.max(0, hw * k), hh, 7); c.fill();
  if (P.shield > 0) { c.fillStyle = 'rgba(159,208,255,.85)'; rrect(c, hx0, hy, Math.min(hw, hw * P.shield / P.st.maxHp), 7, 3); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; rrect(c, hx0 + 3, hy + 2, Math.max(0, hw * k - 6), 6, 3); c.fill();
  text(c, Math.ceil(P.hp) + ' / ' + P.st.maxHp, hx0 + hw / 2, hy + hh / 2 + 1, 17, '#fff', 'center', FD, 'rgba(0,0,0,.8)');
  const uy = 56; if (h.id === 'Nero') { const uk = (P.souls || 0) / 15; c.fillStyle = 'rgba(0,0,0,.7)'; rrect(c, hx0 - 2, uy - 2, hw * 0.62 + 4, 14, 6); c.fill(); c.fillStyle = '#a56bff'; rrect(c, hx0, uy, hw * 0.62 * uk, 10, 5); c.fill(); text(c, 'Seelen ' + Math.floor(P.souls || 0) + ' / 15', hx0 + hw * 0.31, uy + 5.5, 11, '#fff', 'center', FD, 'rgba(0,0,0,.8)'); }
  else if (h.id === 'Jelly') { const je = G.run.jel; text(c, 'Element: ' + (je || 'noch keins'), hx0 + hw * 0.31, uy + 5.5, 13, je ? EL_COL[je] : '#9aa3bd', 'center', FD, 'rgba(0,0,0,.8)'); }
  else if (G.quallenBuff || G.allies.length) { const nq = G.allies.filter(a => a.kind === 'qualle').length, nm = G.allies.some(a => a.kind === 'muddy'); text(c, (nq ? 'Quallen ' + nq : '') + (nq && nm ? '  ' : '') + (nm ? 'Muddy da' : ''), hx0 + hw * 0.31, uy + 5.5, 13, '#9fd0ff', 'center', FD, 'rgba(0,0,0,.8)'); }
  text(c, h.name + '  ' + R.stats.kills + ' Kills', hx0 + hw * 0.62 + 12, uy + 5, 13, '#9aa3bd', 'left', FB);
  // Mitte
  const cx = 640;
  if (G.boss && !G.boss.dead) {
    const e = G.boss, f = clamp(e.hp / e.maxHp, 0, 1), bw = 420, bx = cx - bw / 2;
    text(c, e.bossB.n, cx, 24, 22, e.bossB.col2, 'center', FD, 'rgba(0,0,0,.85)');
    c.fillStyle = 'rgba(0,0,0,.75)'; rrect(c, bx - 3, 40, bw + 6, 20, 8); c.fill(); const bg = c.createLinearGradient(0, 42, 0, 58); bg.addColorStop(0, e.bossB.col2); bg.addColorStop(1, e.bossB.col); c.fillStyle = bg; rrect(c, bx, 43, bw * f, 14, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; const ths = e.bossB.phases === 3 ? [0.33, 0.66] : [0.5]; for (const th of ths) c.fillRect(bx + bw * th - 1, 41, 2, 18);
    if (e.inv > 0) text(c, 'unverwundbar', cx, 74, 13, '#c8cfe4', 'center', FB);
    else text(c, 'Phase ' + e.phase + ' von ' + e.bossB.phases, cx, 74, 13, '#c8cfe4', 'center', FB);
  } else {
    const bio = BIOMES[rm.biome], tn = { start: 'Eingang', combat: 'Kampf', elite: 'Elite-Kampf', shop: 'Händler', forge: 'Schmiede', altar: 'Altar', event: 'Schrein', rest: 'Rastplatz', boss: 'Boss' }[rm.type], F = G.floor;
    text(c, bio.n, cx, 22, 22, bio.acc, 'center', FD, 'rgba(0,0,0,.85)'); text(c, 'Etage ' + (rm.biome + 1) + '/4  |  ' + tn + (R.heat ? '  |  Hitze ' + R.heat : ''), cx, 44, 14, '#c8cfe4', 'center', FB);
    if (F) text(c, F.rooms.filter(r => r.visited).length + ' von ' + F.rooms.length + ' Räumen erkundet', cx, 63, 12, '#8a93ad', 'center', FB);
    if (!G.cleared && (rm.type === 'combat' || rm.type === 'elite')) { const n = G.enemies.filter(e => !e.dead).length + G.spawnQ.length; text(c, G.wave.list.length ? 'Noch eine Welle' : (n ? n + ' Gegner' : ''), cx, 84, 13, '#ff9a8a', 'center', FB); }
  }
  // Rechts: Gold, Tränke, Karten
  icon(c, 'gold', 1096, 26, 22, '#ffd24a', 2.4); text(c, String(R.gold), 1112, 27, 22, '#ffd24a', 'left', FD, 'rgba(0,0,0,.85)');
  icon(c, 'trank', 1196, 26, 20, '#6dff9a', 2.4); text(c, R.pot + '/' + P.st.potMax, 1210, 27, 16, '#bff5d0', 'left', FD, 'rgba(0,0,0,.85)');
  const ids = R.order, n = Math.min(ids.length, 11), sz = 30, gap = 4, x0 = 1260 - n * (sz + gap);
  for (let i = 0; i < n; i++) { const id = ids[i], cd = CARDS[id], x = x0 + i * (sz + gap), y = 46; c.fillStyle = '#161b27'; rrect(c, x, y, sz, sz, 6); c.fill(); c.strokeStyle = EL_COL[cd.el]; c.lineWidth = R.cards[id] === 3 ? 3 : 2; c.stroke(); icon(c, cd.ic, x + sz / 2, y + sz / 2 - 1, 19, EL_COL[cd.el], 2); for (let j = 0; j < R.cards[id]; j++) { c.fillStyle = '#ffd24a'; c.fillRect(x + 4 + j * 7, y + sz - 5, 5, 3); } }
  if (ids.length > 11) text(c, '+' + (ids.length - 11), x0 - 8, 62, 13, '#9aa3bd', 'right', FB);
  let sx = 1260; const S = P.st.set; for (const el of EL_RING.concat('Neutral')) { if (S[el] >= 2) { const lab = el + ' ' + S[el] + (S[el] >= 4 ? ' MAX' : ''); c.font = '800 12px ' + FB; const w = c.measureText(lab).width + 14; sx -= w + 4; c.fillStyle = rgba(EL_COL[el], 0.2); rrect(c, sx, 82, w, 16, 8); c.fill(); c.strokeStyle = EL_COL[el]; c.lineWidth = 1.5; c.stroke(); text(c, lab, sx + w / 2, 90.5, 12, EL_COL[el], 'center', FB); } }
  // Buttons
  const bts = layoutButtons(); G.btns = bts;
  if (!G.touch) { c.fillStyle = 'rgba(8,10,16,.8)'; rrect(c, 440, 700, 396, 60, 12); c.fill(); c.strokeStyle = '#2a3145'; c.lineWidth = 1.5; c.stroke(); }
  for (const bt of bts) drawBtn(c, bt, t);
  if (G.npc && !G.modal && !G.npc.done && rm.type === 'shop') text(c, 'Zum Händler gehen, um erneut zu handeln', CX, 690, 14, '#c8cfe4', 'center', FB, 'rgba(0,0,0,.8)');
}
function drawBanner(c) {
  const b = G.banner; if (!b) return; const k = b.t, a = Math.min(1, k * 2, (3 - k) * 3 + 0.0); const al = clamp(Math.min(k / 0.6, 1), 0, 1);
  c.save(); c.globalAlpha = al; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 270, W, 110); text(c, b.title, CX, 312, 46, b.col || '#fff', 'center', FD, 'rgba(0,0,0,.9)'); text(c, b.sub, CX, 353, 20, '#d4daf0', 'center', FB); c.restore();
}
function drawTouch(c) {
  if (!G.touch) return; const T = G.tstate; if (!T) return;
  for (const s of [T.move, T.aim]) if (s && s.on) { c.save(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(s.ox, s.oy, 70, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(s.cx, s.cy, 32, 0, TAU); c.fill(); c.restore(); }
}
function drawMenuBg(c) {
  const t = performance.now() / 1000; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0e16'); g.addColorStop(1, '#1b1426'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = (i * 197 + t * (10 + i % 7)) % W, y = H - ((i * 83 + t * (14 + i % 5) * 3) % H), cl = i % 3 ? '#ff7a33' : '#a56bff'; c.fillStyle = rgba(cl, 0.15 + (i % 5) * 0.06); c.beginPath(); c.arc(x, y, 1.5 + i % 3, 0, TAU); c.fill(); }
}
function render() {
  const c = CV.x; if (!c) return; const cw = CV.c.width, ch = CV.c.height;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#07090e'; c.fillRect(0, 0, cw, ch);
  const k = cw / W; c.setTransform(k, 0, 0, k, 0, 0);
  if (!G.run || !G.room || !G.P || G.mode === 'menu') { drawMenuBg(c); return; }
  c.save(); const s = G.cam.sh; if (s > 0) c.translate(rr2(-s, s), rr2(-s, s));
  c.save(); camApply(c); drawScene(c); c.restore(); drawDark(c); c.restore();
  drawIndicators(c); drawHUD(c); drawMinimap(c, G.t); drawBanner(c); drawTouch(c);
  if (G.mapOpen) drawBigMap(c, G.t);
  if (G.fade.a > 0) { c.fillStyle = 'rgba(0,0,0,' + clamp(G.fade.a, 0, 1) + ')'; c.fillRect(0, 0, W, H); }
  if (G.mode === 'dead' || G.mode === 'won') { c.fillStyle = 'rgba(80,0,0,.25)'; c.fillRect(0, 0, W, H); }
}
function rr2(a, b) { return a + Math.random() * (b - a); }
