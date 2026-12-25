'use strict';
/* ============================================================
   Oberfläche: Menüs, Modale, Eingabe, Audio, Hauptschleife
   ============================================================ */
const $ = id => document.getElementById(id);
function h(tag, attrs) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  for (let i = 2; i < arguments.length; i++) { const kids = [].concat(arguments[i]).flat(Infinity); for (const kid of kids) { if (kid == null || kid === false) continue; e.append(kid.nodeType ? kid : document.createTextNode(String(kid))); } }
  return e;
}
function svg(id, size, col, lw) { const s = h('span', { class: 'ic', style: 'width:' + size + 'px;height:' + size + 'px' }); s.innerHTML = '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="' + (col || 'currentColor') + '" stroke-width="' + (lw || 2) + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + (IC[id] || '') + '"/></svg>'; return s; }
const ROM = ['I', 'II', 'III'];
function cardDesc(id, t) { const c = CARDS[id]; return c.d(c.v[t - 1], c.w ? c.w[t - 1] : undefined); }
function elChip(el) { return h('span', { class: 'chip', style: '--ec:' + EL_COL[el] }, el); }
function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

/* ---------- Einstellungen & Speicher ---------- */
function loadStore() {
  try { const s = JSON.parse(localStorage.getItem('sv_settings') || 'null'); if (s) Object.assign(G.settings, s); } catch (e) { }
  try { const m = JSON.parse(localStorage.getItem('sv_meta') || 'null'); if (m) loadMeta(m); } catch (e) { }
}
G.settings.music = 1;
G.saveMeta = () => { try { localStorage.setItem('sv_meta', JSON.stringify(G.meta)); } catch (e) { } };
function saveSettings() { try { localStorage.setItem('sv_settings', JSON.stringify(G.settings)); } catch (e) { } }

/* ---------- Audio ---------- */
const AUD = { ctx: null, master: null, last: {}, nb: null, musicG: null, osc: [] };
function audioInit() {
  if (AUD.ctx) { if (AUD.ctx.state === 'suspended') AUD.ctx.resume(); return; }
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AUD.ctx = new A(); AUD.master = AUD.ctx.createGain(); AUD.master.gain.value = G.settings.vol; AUD.master.connect(AUD.ctx.destination);
    const n = AUD.ctx.sampleRate * 1; AUD.nb = AUD.ctx.createBuffer(1, n, AUD.ctx.sampleRate); const d = AUD.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AUD.musicG = AUD.ctx.createGain(); AUD.musicG.gain.value = 0; const lp = AUD.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; AUD.musicG.connect(lp); lp.connect(AUD.master);
    [1, 1.5, 2.002, 3.01].forEach((m, i) => { const o = AUD.ctx.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = 55 * m; const g = AUD.ctx.createGain(); g.gain.value = [0.5, 0.22, 0.18, 0.08][i]; const l = AUD.ctx.createOscillator(), lg = AUD.ctx.createGain(); l.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.12; l.connect(lg); lg.connect(g.gain); l.start(); o.connect(g); g.connect(AUD.musicG); o.start(); AUD.osc.push(o); });
    setMusic(G.room ? G.room.biome : -1);
  } catch (e) { AUD.ctx = null; }
}
const ROOTS = [49, 55, 61.7, 46.2, 41.2];
function setMusic(biome) {
  if (!AUD.ctx) return; const root = biome < 0 ? ROOTS[4] : ROOTS[biome] || 55, t = AUD.ctx.currentTime;
  AUD.osc.forEach((o, i) => o.frequency.setTargetAtTime(root * [1, 1.5, 2.002, 3.01][i], t, 1.5));
  AUD.musicG.gain.setTargetAtTime(G.settings.music ? 0.16 : 0, t, 0.8);
}
function tone(f, dur, type, vol, f2, delay) {
  const a = AUD.ctx, t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(AUD.master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq, type, delay) {
  const a = AUD.ctx, t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = AUD.nb; f.type = type || 'lowpass'; f.frequency.value = freq || 1000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(AUD.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const SFX_GAP = { hit: 0.035, crit: 0.05, kill: 0.04, swing: 0.06, shoot: 0.05, zap: 0.05, eshoot: 0.08, gold: 0.05, boom: 0.06, cast: 0.1 };
G.sfx = function (n) {
  if (!AUD.ctx || G.settings.vol <= 0) return; const now = AUD.ctx.currentTime, gap = SFX_GAP[n] || 0.03; if (AUD.last[n] && now - AUD.last[n] < gap) return; AUD.last[n] = now;
  try {
    switch (n) {
      case 'hit': noise(0.05, 0.22, 1800, 'highpass'); tone(240, 0.06, 'sine', 0.18, 120); break;
      case 'crit': tone(900, 0.09, 'square', 0.12, 1400); noise(0.07, 0.2, 2200, 'highpass'); break;
      case 'kill': tone(340, 0.14, 'triangle', 0.2, 100); noise(0.1, 0.18, 900); break;
      case 'swing': noise(0.1, 0.12, 1000, 'bandpass'); break;
      case 'shoot': tone(720, 0.09, 'sine', 0.12, 300); break;
      case 'zap': tone(1300, 0.1, 'sawtooth', 0.07, 220); break;
      case 'skill': tone(300, 0.2, 'triangle', 0.2, 900); noise(0.15, 0.1, 2000, 'highpass'); break;
      case 'boom': noise(0.35, 0.3, 500); tone(100, 0.3, 'sine', 0.3, 40); break;
      case 'slam': noise(0.45, 0.4, 350); tone(80, 0.4, 'sine', 0.4, 30); break;
      case 'roll': noise(0.16, 0.14, 700, 'bandpass'); break;
      case 'hurt': tone(220, 0.22, 'sawtooth', 0.22, 70); noise(0.12, 0.2, 700); break;
      case 'block': tone(900, 0.06, 'square', 0.1, 1200); noise(0.06, 0.12, 3000, 'highpass'); break;
      case 'gold': tone(1250, 0.06, 'sine', 0.1); tone(1700, 0.08, 'sine', 0.1, 0, 0.05); break;
      case 'potion': [500, 650, 820].forEach((f, i) => tone(f, 0.12, 'sine', 0.14, 0, i * 0.07)); break;
      case 'card': [600, 900, 1200, 1500].forEach((f, i) => tone(f, 0.14, 'triangle', 0.12, 0, i * 0.05)); break;
      case 'reward': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.16, 0, i * 0.08)); break;
      case 'clear': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.24, 'triangle', 0.15, 0, i * 0.1)); break;
      case 'door': tone(150, 0.4, 'sine', 0.2, 320); break;
      case 'wave': tone(140, 0.3, 'sawtooth', 0.12, 90); break;
      case 'boss': tone(62, 0.9, 'sawtooth', 0.28, 48); noise(0.6, 0.18, 300); break;
      case 'bossdie': noise(0.9, 0.4, 600); tone(220, 0.9, 'sawtooth', 0.3, 30); break;
      case 'death': tone(300, 1.1, 'sawtooth', 0.28, 40); break;
      case 'revive': [330, 440, 554, 660, 880].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, 0, i * 0.07)); break;
      case 'perfect': tone(1100, 0.08, 'sine', 0.14, 1700); tone(1700, 0.12, 'sine', 0.1, 2200, 0.05); break;
      case 'no': tone(170, 0.12, 'square', 0.1, 120); break;
      case 'cast': tone(480, 0.18, 'sine', 0.1, 760); break;
      case 'eshoot': tone(440, 0.07, 'triangle', 0.07, 250); break;
      case 'horn': tone(220, 0.45, 'sawtooth', 0.14, 260); tone(330, 0.45, 'sawtooth', 0.1, 390); break;
    }
  } catch (e) { }
};

/* ---------- Canvas-Größe ---------- */
function resize() {
  const st = $('stage'), cw = st.clientWidth, ch = st.clientHeight; if (!cw || !ch) return;
  const s = Math.min(cw / W, ch / H), dpr = Math.min(window.devicePixelRatio || 1, G.touch ? 1.5 : 2), c = CV.c;
  c.style.width = Math.floor(W * s) + 'px'; c.style.height = Math.floor(H * s) + 'px'; c.width = Math.floor(W * s * dpr); c.height = Math.floor(H * s * dpr); CV.sc = s; CV.dpr = dpr;
}

/* ---------- Eingabe ---------- */
const KEYS_DOWN = {}; const TS = { move: null, aim: null, ids: {} }; G.tstate = TS;
/* ---------- Tastenbelegung (nur PC) ---------- */
// Jede Aktion hat zwei Tasten (Standard und Zweitbelegung). Eigene Belegungen liegen in G.settings.keys.
const KEY_ACTS = [
  ['up', 'Hoch', ['w', 'arrowup']], ['down', 'Runter', ['s', 'arrowdown']], ['left', 'Links', ['a', 'arrowleft']], ['right', 'Rechts', ['d', 'arrowright']],
  ['roll', 'Rollen (unverwundbar)', [' ', 'shift']],
  ['sp0', 'Sonderkarte 1', ['q', '1']], ['sp1', 'Heldenkraft', ['e', '2']], ['sp2', 'Sonderkarte 2', ['f', '3']],
  ['pot', 'Heiltrank', ['r', '']], ['map', 'Etagenkarte', ['m', '']], ['pause', 'Pause und Deck', ['tab', 'p']]
];
const KEY_NO = ['f5', 'f11', 'f12', 'meta', 'os', 'contextmenu', 'dead', 'unidentified', 'altgraph', 'capslock', 'numlock'];
let KEYLOOK = null, KEYCAP = null;
function keyTokens(id) { const a = KEY_ACTS.find(x => x[0] === id), o = G.settings.keys && G.settings.keys[id]; return o && o.length === 2 ? o : a[2]; }
function keyRebuild() { KEYLOOK = {}; for (const a of KEY_ACTS) for (const t of keyTokens(a[0])) if (t && !KEYLOOK[t]) KEYLOOK[t] = a[0]; }
function keyAct(k) { if (!KEYLOOK) keyRebuild(); return KEYLOOK[k] || null; }
function keyHeld(id) { return keyTokens(id).some(t => t && KEYS_DOWN[t]); }
function keyShort(t) { return t === ' ' ? '␣' : t === 'shift' ? '⇧' : t === 'arrowup' ? '↑' : t === 'arrowdown' ? '↓' : t === 'arrowleft' ? '←' : t === 'arrowright' ? '→' : t === 'enter' ? '↵' : t === 'control' ? 'Strg' : t === 'tab' ? 'Tab' : t === 'backspace' ? '⌫' : t.length > 5 ? t.slice(0, 4).toUpperCase() : t.toUpperCase(); }
function keyLong(t) { const M = { ' ': 'Leertaste', shift: 'Shift', arrowup: 'Pfeil hoch', arrowdown: 'Pfeil runter', arrowleft: 'Pfeil links', arrowright: 'Pfeil rechts', control: 'Strg', alt: 'Alt', tab: 'Tab', enter: 'Eingabe', backspace: 'Rücktaste', insert: 'Einfg', home: 'Pos1', end: 'Ende', pageup: 'Bild hoch', pagedown: 'Bild runter' }; return M[t] || (t.length > 1 ? t[0].toUpperCase() + t.slice(1) : t.toUpperCase()); }
function keyLabel(id) { const t = keyTokens(id).find(x => x); return t ? keyShort(t) : '-'; }
// Neue Taste zuweisen. Ist sie schon belegt, wird sie dort entfernt (jede Aktion behält mindestens eine Taste).
function keySet(id, slot, tok) {
  const K = G.settings.keys = G.settings.keys || {}, own = keyTokens(id).slice(); let moved = null;
  for (const a of KEY_ACTS) {
    if (a[0] === id) continue; const cur = keyTokens(a[0]).slice(); let ch = false; for (let i = 0; i < 2; i++) if (cur[i] === tok) { cur[i] = ''; ch = true; }
    if (!ch) continue; if (!cur[0] && !cur[1]) return 'Die Taste gehört zu „' + a[1] + '“, das sonst keine Taste mehr hätte. Belege zuerst dort eine andere.';
    K[a[0]] = cur; moved = a[1];
  }
  const other = own[1 - slot]; if (other === tok) own[1 - slot] = '';
  own[slot] = tok; K[id] = own; keyRebuild(); saveSettings();
  return moved ? keyLong(tok) + ' war bei „' + moved + '“ belegt und ist jetzt hier.' : keyLong(tok) + ' ist jetzt belegt.';
}
function keyClear(id, slot) {
  const cur = keyTokens(id).slice(); if (!cur[slot]) return 'Der Platz ist schon leer.'; if (!cur[1 - slot]) return 'Mindestens eine Taste muss bleiben.';
  cur[slot] = ''; (G.settings.keys = G.settings.keys || {})[id] = cur; keyRebuild(); saveSettings(); return 'Taste entfernt.';
}
function keyCapture(k) {
  const cap = KEYCAP; if (!cap) return; let m;
  if (k === 'escape') { KEYCAP = null; return cap.done('Abgebrochen.'); }
  if (k === 'backspace' || k === 'delete') { KEYCAP = null; return cap.done(keyClear(cap.id, cap.slot)); }
  if (KEY_NO.includes(k)) return cap.done('Diese Taste lässt sich nicht belegen. Drücke eine andere oder Esc.');
  KEYCAP = null; m = keySet(cap.id, cap.slot, k); cap.done(m);
}
function keysPanel() {
  const box = h('div', { class: 'panel', id: 'keys-panel' }), msg = h('p', { class: 'hint kmsg' }, 'Auf eine Taste klicken und dann die neue drücken. Esc bricht ab, Entf löscht den Platz.');
  const draw = () => {
    const rows = KEY_ACTS.map(a => h('div', { class: 'krow kbind' }, h('span', null, a[1]), h('div', { class: 'kbtns' }, [0, 1].map(i => {
      const tk = keyTokens(a[0])[i], cap = !!KEYCAP && KEYCAP.id === a[0] && KEYCAP.slot === i;
      return h('button', { class: 'btn sm kb' + (cap ? ' cap' : '') + (tk ? '' : ' empty'), onclick: e => { e.currentTarget.blur(); KEYCAP = { id: a[0], slot: i, done: t => { msg.textContent = t; draw(); } }; msg.textContent = 'Drücke jetzt die neue Taste für „' + a[1] + '“.'; draw(); } }, cap ? 'Taste drücken …' : tk ? keyLong(tk) : '–');
    }))));
    box.replaceChildren(h('h3', null, 'Tasten belegen'), msg, ...rows,
      h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: () => { KEYCAP = null; delete G.settings.keys; keyRebuild(); saveSettings(); msg.textContent = 'Standardbelegung ist wieder aktiv.'; draw(); } }, 'Auf Standard zurücksetzen'),
      h('p', { class: 'hint', style: 'margin-top:10px' }, 'Fest: Zielen mit der Maus, Angreifen mit der linken Maustaste, Rollen auch mit Rechtsklick, Karten im Auswahlfenster mit 1 bis 3, Esc schließt oder pausiert.'));
  };
  draw(); return box;
}

function vpos(e) { const r = CV.c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
function resetInput() { const I = G.input; I.fire = false; I.roll = false; I.skill = [false, false, false]; I.pot = false; I.mx = I.my = 0; for (const k in KEYS_DOWN) delete KEYS_DOWN[k]; if (TS.move) TS.move.on = false; if (TS.aim) TS.aim.on = false; TS.ids = {}; }
function playing() { return G.run && G.mode === 'play' && !G.modal && !G.paused && !G.mapOpen; }
function btnAct(id) {
  const I = G.input; if (!playing() && id !== 'pause') return;
  if (id === 'roll') I.roll = true; else if (id === 'pot') I.pot = true; else if (id === 'pause') pauseGame(); else if (id.startsWith('skill')) I.skill[+id.slice(5)] = true;
}
function setupInput() {
  const I = G.input, cv = CV.c;
  window.addEventListener('keydown', e => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; audioInit(); const k = e.key.toLowerCase();
    if (KEYCAP) { e.preventDefault(); if (!e.repeat) keyCapture(k); return; }
    const act = keyAct(k);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k) || (act && k.length > 1)) e.preventDefault();
    if (e.repeat) { KEYS_DOWN[k] = true; return; } KEYS_DOWN[k] = true;
    if (k === 'escape' || act === 'pause') { if (G.mapOpen) { G.mapOpen = false; return; } if (G.modal && G.modal.kind === 'pause') resumeGame(); else if (G.modal && (G.modal.swap || G.modal.sswap)) { if (G.modal.kind === 'special' || G.modal.sswap) specialSwapCancel(); else cardSwapCancel(); } else if (playing()) pauseGame(); return; }
    if (act === 'map' && G.run && G.mode === 'play' && !G.modal && !G.paused) { G.mapOpen = !G.mapOpen; return; }
    if (G.modal) { if (G.modal.kind === 'cards' && !G.modal.swap && '123'.includes(k) && k) cardPick(+k - 1); else if (G.modal.kind === 'special' && !G.modal.swap && '123'.includes(k) && k) specialPick(+k - 1); else if (G.modal.kind === 'event' && G.modal.res === null && '123'.includes(k) && k) eventChoose(+k - 1); return; }
    if (!playing()) return;
    if (act === 'roll') I.roll = true; else if (act === 'sp0') I.skill[0] = true; else if (act === 'sp1') I.skill[1] = true; else if (act === 'sp2') I.skill[2] = true; else if (act === 'pot') I.pot = true;
  });
  window.addEventListener('keyup', e => { delete KEYS_DOWN[e.key.toLowerCase()]; });
  window.addEventListener('blur', () => { resetInput(); if (playing()) pauseGame(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { resetInput(); if (playing()) pauseGame(); } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const p = vpos(e); I.sx = p.x; I.sy = p.y; });
  cv.addEventListener('pointerdown', e => {
    audioInit();
    if (e.pointerType === 'touch') { if (!G.touch) { G.touch = true; resize(); } touchDown(e); return; }
    const p = vpos(e); I.sx = p.x; I.sy = p.y; try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    if (G.mapOpen) { G.mapOpen = false; return; }
    if (!playing()) return; if (e.button === 0) I.fire = true; else if (e.button === 2) I.roll = true;
  });
  cv.addEventListener('pointerup', e => { if (e.pointerType === 'touch') { touchUp(e); return; } if (e.button === 0) I.fire = false; });
  cv.addEventListener('pointercancel', e => { if (e.pointerType === 'touch') touchUp(e); else I.fire = false; });
  cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch') touchMove(e); });
}
function touchDown(e) {
  const p = vpos(e); e.preventDefault(); try { CV.c.setPointerCapture(e.pointerId); } catch (x) { }
  for (const b of (G.btns || [])) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 14) { TS.ids[e.pointerId] = { kind: 'btn' }; btnAct(b.id); return; }
  if (!playing()) return;
  const left = p.x < W * 0.5, key = left ? 'move' : 'aim'; if (TS[key] && TS[key].on) return;
  TS[key] = { on: true, id: e.pointerId, ox: p.x, oy: p.y, cx: p.x, cy: p.y }; TS.ids[e.pointerId] = { kind: key };
}
function touchMove(e) { const o = TS.ids[e.pointerId]; if (!o || o.kind === 'btn') return; const s = TS[o.kind]; if (!s || !s.on) return; const p = vpos(e); let dx = p.x - s.ox, dy = p.y - s.oy; const d = Math.hypot(dx, dy); if (d > 70) { dx *= 70 / d; dy *= 70 / d; } s.cx = s.ox + dx; s.cy = s.oy + dy; }
function touchUp(e) { const o = TS.ids[e.pointerId]; if (!o) return; delete TS.ids[e.pointerId]; if (o.kind !== 'btn' && TS[o.kind]) TS[o.kind].on = false; }
function inputTick() {
  const I = G.input; if (!G.run || !G.P) return;
  if (G.touch) {
    const m = TS.move, a = TS.aim; I.mx = m && m.on ? (m.cx - m.ox) / 70 : 0; I.my = m && m.on ? (m.cy - m.oy) / 70 : 0;
    if (a && a.on && Math.hypot(a.cx - a.ox, a.cy - a.oy) > 14) { const dx = a.cx - a.ox, dy = a.cy - a.oy, d = Math.hypot(dx, dy); I.tx = G.P.x + dx / d * 260; I.ty = G.P.y + dy / d * 260; I.fire = playing(); }
    else { const e = nearestEnemy(G.P.x, G.P.y, 520); if (e) { I.tx = e.x; I.ty = e.y; I.fire = playing(); } else I.fire = false; }
    return;
  }
  let mx = 0, my = 0; if (keyHeld('left')) mx -= 1; if (keyHeld('right')) mx += 1; if (keyHeld('up')) my -= 1; if (keyHeld('down')) my += 1; I.mx = mx; I.my = my;
}

/* ---------- Bildschirme ---------- */
function show(id) { KEYCAP = null; for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; $('modal').hidden = !G.modal; }
function portrait(hero, size) {
  const c = document.createElement('canvas'); c.width = c.height = size * 2; c.style.width = c.style.height = size + 'px'; const x = c.getContext('2d'); x.scale(2, 2);
  const si = art('sel/' + hero.id); if (si) { x.drawImage(si, 0, 0, size, size); return c; }
  const g = x.createRadialGradient(size / 2, size * 0.55, 4, size / 2, size * 0.55, size * 0.6); g.addColorStop(0, rgba(EL_COL[hero.el], 0.55)); g.addColorStop(1, rgba(EL_COL[hero.el], 0)); x.fillStyle = g; x.fillRect(0, 0, size, size);
  const hs = art('heroes/' + hero.id); if (hs) { artDraw(x, hs, size / 2, size * 0.99, size * 0.92, false); return c; }
  drawHero(x, hero, size / 2, size * 0.62, { face: 0.35, t: 0.4, s: size / 48, noShadow: false }); return c;
}
function hubScreen() {
  G.mode = 'menu'; G.run = null; G.modal = null; G.paused = false; if (G.sfxMusic !== -1) setMusic(-1);
  const M = G.meta, root = $('hub'); root.replaceChildren(
    h('div', { class: 'hub-in' },
      h('h1', { class: 'logo' }, 'Showdown Verlies'),
      h('div', { class: 'ring' }, EL_RING.map(e => h('i', { style: 'background:' + EL_COL[e] }))),
      h('p', { class: 'tag' }, 'Sechzehn Helden, 28 Sonderkarten, ein Elementenring und ein Dungeon, der jedes Mal anders aussieht.'),
      h('div', { class: 'menu' },
        h('button', { class: 'btn primary big', onclick: () => { audioInit(); heroScreen(); } }, 'Neuer Run'),
        h('button', { class: 'btn big', onclick: () => { audioInit(); forgeScreen(); } }, 'Seelenschmiede', h('span', { class: 'ess' }, svg('essenz', 18, '#c9a0ff'), M.essence)),
        h('button', { class: 'btn big', onclick: () => helpScreen() }, 'Steuerung und Optionen')),
      h('div', { class: 'stats' },
        [['Runs', M.runs], ['Siege', M.wins], ['Beste Raumzahl', M.bestRooms], ['Besiegte Gegner', M.kills], ['Höchste Hitze', M.heat]].map(a => h('div', null, h('b', null, a[1]), h('span', null, a[0])))))
  ); show('hub');
}
let SEL = { hero: 'Varo', heat: 0 };
function statBar(label, v, max, col, txt) { return h('div', { class: 'sbar' }, h('span', null, label), h('div', { class: 'sb' }, h('i', { style: 'width:' + Math.min(100, v / max * 100) + '%;background:' + col })), h('b', null, txt)); }
function heroScreen() {
  const M = G.meta, root = $('heroes'); const hero = HERO[SEL.hero]; SEL.heat = Math.min(SEL.heat, M.heat);
  const lv = M.lv, w = WPN[hero.wpn], dps = hero.atk * (1 + lv.kraft * 0.03) * w.mult * w.rate * (w.fan ? 2 : (w.n || 1)) * (w.steps ? 1.15 : 1);
  const grid = h('div', { class: 'hgrid' }, HEROES.map(x => { const p = portrait(x, 84), b = h('button', { class: 'htile' + (x.id === SEL.hero ? ' on' : ''), style: '--ec:' + EL_COL[x.el], onclick: () => { SEL.hero = x.id; heroScreen(); } }, p, h('b', null, x.name), h('span', null, x.cls)); const wn = M.heroWins[x.id]; if (wn) b.append(h('i', { class: 'win', title: 'Siege' }, '★' + wn)); return b; }));
  const heatBtns = [0, 1, 2, 3, 4].map(n => h('button', { class: 'heat' + (n === SEL.heat ? ' on' : ''), disabled: n > M.heat, onclick: () => { SEL.heat = n; heroScreen(); } }, n === 0 ? 'Normal' : 'Hitze ' + n));
  const detail = h('div', { class: 'hdetail panel', style: '--ec:' + EL_COL[hero.el] },
    h('div', { class: 'hhead' }, portrait(hero, 110), h('div', null, h('h2', null, hero.name), h('div', { class: 'sub' }, hero.cls, ' ', elChip(hero.el)), h('p', { class: 'lore' }, hero.lore))),
    h('div', { class: 'sbars' },
      statBar('Leben', hero.hp + lv.vit * 6, 175, '#ff6a7a', hero.hp + lv.vit * 6), statBar('Schaden', hero.atk * (1 + lv.kraft * 0.03), 15, '#ffb347', f1(hero.atk * (1 + lv.kraft * 0.03))),
      statBar('Tempo', hero.spd * (1 + lv.eile * 0.015), 275, '#9ff0c8', Math.round(hero.spd * (1 + lv.eile * 0.015))), statBar('Rüstung', hero.arm, 18, '#9fe6ff', hero.arm), statBar('Schaden/s', dps, 50, '#ffdf3d', '≈' + Math.round(dps))),
    h('div', { class: 'pass' }, h('b', null, hero.passive.n), ' ', hero.passive.d),
    h('div', { class: 'skl' },
      h('div', { class: 'sk' }, svg('klinge', 26, EL_COL[hero.el]), h('div', null, h('b', null, hero.main.n), h('span', { class: 'cd' }, 'Hauptangriff, linke Maustaste'), h('p', null, hero.main.d)), h('kbd', null, 'LMB')),
      h('div', { class: 'sk' }, svg(SPECIALS[hero.sp].ic, 26, EL_COL[SPECIALS[hero.sp].el]), h('div', null, h('b', null, SPECIALS[hero.sp].n), h('span', { class: 'cd' }, 'Hero-Sonderkarte, Abklingzeit ' + SPECIALS[hero.sp].cd + ' s'), h('p', null, spText(hero.sp, 1))), h('kbd', null, keyLabel('sp1'))),
      h('div', { class: 'sk' }, svg('funke', 26, '#c9a0ff'), h('div', null, h('b', null, 'Zwei freie Sonderkarten'), h('span', { class: 'cd' }, keyLabel('sp0') + ' und ' + keyLabel('sp2') + ', du findest sie im Verlies'), h('p', null, 'Zu Beginn wählst du eine. Elite, Boss, Händler und Kampfbelohnungen bringen mehr.')), h('kbd', null, 'Q F')))
  );
  root.replaceChildren(h('div', { class: 'scr-in' },
    h('div', { class: 'topbar' }, h('button', { class: 'btn', onclick: hubScreen }, 'Zurück'), h('h2', null, 'Held wählen')),
    h('div', { class: 'hsplit' }, grid, detail),
    h('div', { class: 'startbar' }, h('div', { class: 'heats' }, h('span', null, 'Schwierigkeit'), heatBtns, h('small', null, SEL.heat ? 'Gegner +' + SEL.heat * 12 + '% Leben, +' + SEL.heat * 8 + '% Schaden, mehr Gegner. Essenz +' + SEL.heat * 15 + '%.' : (M.heat ? '' : 'Höhere Hitze wird nach dem ersten Sieg freigeschaltet.')) ),
      h('button', { class: 'btn primary big', onclick: () => beginRun() }, 'Run starten'))
  )); show('heroes');
}
function beginRun() { audioInit(); resetInput(); show('none'); startRun(SEL.hero, SEL.heat); }
function forgeScreen() {
  const M = G.meta, root = $('forge');
  root.replaceChildren(h('div', { class: 'scr-in' },
    h('div', { class: 'topbar' }, h('button', { class: 'btn', onclick: hubScreen }, 'Zurück'), h('h2', null, 'Seelenschmiede'), h('div', { class: 'ess big' }, svg('essenz', 22, '#c9a0ff'), M.essence, h('small', null, 'Essenz'))),
    h('p', { class: 'hint' }, 'Essenz bekommst du am Ende jedes Runs. Die Verbesserungen gelten dauerhaft für alle Helden.'),
    h('div', { class: 'mgrid' }, META.map(m => { const l = M.lv[m.id], max = l >= m.max, c = max ? 0 : m.cost(l), ok = !max && M.essence >= c; return h('div', { class: 'mrow panel' }, h('div', null, h('b', null, m.n), h('p', null, m.d), h('div', { class: 'pips' }, Array.from({ length: m.max }, (_, i) => h('i', { class: i < l ? 'on' : '' })))), h('button', { class: 'btn' + (ok ? ' primary' : ''), disabled: !ok, onclick: () => { if (metaBuy(m.id)) { G.sfx('card'); forgeScreen(); } } }, max ? 'Maximal' : [svg('essenz', 16, 'currentColor'), c])); }))
  )); show('forge');
}
function helpScreen() {
  const S = G.settings, root = $('help');
  const row = (a, b) => h('div', { class: 'krow' }, h('span', null, a), h('b', null, b));
  root.replaceChildren(h('div', { class: 'scr-in narrow' },
    h('div', { class: 'topbar' }, h('button', { class: 'btn', onclick: hubScreen }, 'Zurück'), h('h2', null, 'Steuerung und Optionen')),
    h('div', { class: 'two' },
      G.touch ? h('div', { class: 'panel' }, h('h3', null, 'Steuerung am Handy'), row('Bewegen', 'Linker Daumen wischen'), row('Zielen und Angreifen', 'Rechter Daumen wischen'), row('Ohne Zielen', 'Das Spiel schießt auf den nächsten Gegner'), row('Fähigkeiten', 'Runde Knöpfe unten rechts'), row('Pause, Deck ansehen', 'Knopf oben rechts')) : keysPanel(),
      h('div', { class: 'panel' }, h('h3', null, 'Optionen'),
        h('label', { class: 'opt' }, 'Lautstärke', h('input', { type: 'range', id: 'o-vol', min: 0, max: 1, step: 0.05, value: S.vol, oninput: e => { S.vol = +e.target.value; if (AUD.master) AUD.master.gain.value = S.vol; saveSettings(); } })),
        h('label', { class: 'opt' }, 'Musik', h('input', { type: 'checkbox', id: 'o-mus', checked: !!S.music, onchange: e => { S.music = e.target.checked ? 1 : 0; setMusic(G.room ? G.room.biome : -1); saveSettings(); } })),
        h('label', { class: 'opt' }, 'Bildschirmwackeln', h('select', { id: 'o-shake', onchange: e => { S.shake = +e.target.value; saveSettings(); } }, [[1, 'Normal'], [0.5, 'Schwach'], [0, 'Aus']].map(o => h('option', { value: o[0], selected: S.shake === o[0] }, o[1])))),
        h('label', { class: 'opt' }, 'Kamera', h('select', { id: 'o-cam', onchange: e => { S.cam = e.target.value; saveSettings(); } }, [['near', 'Nah'], ['norm', 'Normal'], ['far', 'Weit']].map(o => h('option', { value: o[0], selected: (S.cam || 'norm') === o[0] }, o[1])))),
        h('label', { class: 'opt' }, 'Schadenszahlen', h('input', { type: 'checkbox', id: 'o-num', checked: !!S.numbers, onchange: e => { S.numbers = e.target.checked ? 1 : 0; saveSettings(); } })),
        h('button', { class: 'btn sm', style: 'margin-top:12px', onclick: artScreen }, 'Grafik-Check und Grafik-Brief'),
        h('h3', { style: 'margin-top:14px' }, 'Elementenring'), h('p', { class: 'hint' }, 'Feuer schlägt Eis, Eis schlägt Luft, Luft schlägt Erde, Erde schlägt Blitz, Blitz schlägt Wasser, Wasser schlägt Feuer. Der Angreifer macht dann 30% mehr Schaden, gegen das Gegenstück 20% weniger. Gleiches Element macht ebenfalls 20% weniger.'),
        h('h3', { style: 'margin-top:14px' }, 'Reaktionen'), h('p', { class: 'hint' }, 'Nass + Blitz: Überladung. Nass + Eis: Gefroren. Gefroren + Feuer: Schmelzen. Gefroren + Erde: Splitter. Nass + Erde: Schlamm. Brennend + Luft: Feuersturm. Nass + Feuer: Dampf.'))
    )
  )); show('help');
}

function artThumb(im) { const c = document.createElement('canvas'), d = artDims(im), k = 96 / Math.max(d[0], d[1]); c.width = Math.round(d[0] * k * 2); c.height = Math.round(d[1] * k * 2); c.style.width = c.width / 2 + 'px'; c.style.height = c.height / 2 + 'px'; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
function artScreen() {
  const root = $('artchk'), L = artList(), found = L.filter(it => ART.img[it.key]).length, need = L.filter(it => !it.opt).length;
  const kinds = []; for (const it of L) if (kinds.indexOf(it.kind) < 0) kinds.push(it.kind);
  const ta = h('textarea', { class: 'abrief', readonly: true, hidden: true, id: 'a-brief' }); ta.value = artBrief();
  const copy = () => { const done = ok => { b1.textContent = ok ? 'Kopiert' : 'Brief unten markieren und kopieren'; if (!ok) { ta.hidden = false; ta.focus(); ta.select(); } setTimeout(() => { b1.textContent = 'Grafik-Brief kopieren'; }, 2600); }; try { navigator.clipboard.writeText(ta.value).then(() => done(true), () => done(false)); } catch (e) { done(false); } };
  const b1 = h('button', { class: 'btn primary sm', onclick: copy }, 'Grafik-Brief kopieren');
  root.replaceChildren(h('div', { class: 'scr-in' },
    h('div', { class: 'topbar' }, h('button', { class: 'btn', onclick: () => { history.replaceState && location.hash === '#grafik' && history.replaceState(null, '', location.pathname + location.search); helpScreen(); } }, 'Zurück'), h('h2', null, 'Grafik-Check')),
    h('div', { class: 'panel' }, h('p', { class: 'hint' }, 'Das Spiel sucht seine Bilder im Ordner ', h('b', null, 'assets/'), ' neben der Seite, zum Beispiel ', h('b', null, 'assets/heroes/Varo.webp'), '. Gefunden: ', h('b', null, found), ' von ', L.length, ' möglichen Bildern. Alles, was fehlt, zeichnet das Spiel selbst. Pinke Hintergründe (#FF00FF) werden automatisch freigestellt.'),
      h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-top:10px' }, b1, h('button', { class: 'btn sm', onclick: () => { ta.hidden = !ta.hidden; } }, 'Brief anzeigen'), h('button', { class: 'btn sm', onclick: e => { e.currentTarget.textContent = 'Suche läuft …'; e.currentTarget.disabled = true; artRescan(); setTimeout(artRefreshUI, 2500); } }, 'Neu suchen')), ta),
    ART.tainted ? h('div', { class: 'warn' }, 'Die Seite wurde direkt als Datei geöffnet. Der Browser sperrt dann das Auslesen der Bilder, deshalb wird Pink nur grob über einen Filter entfernt. Für saubere Kanten bitte transparente Bilder verwenden oder die Seite über http:// öffnen (zum Beispiel GitHub Pages).') : null,
    kinds.map(k => { const items = L.filter(it => it.kind === k), n = items.filter(it => ART.img[it.key]).length;
      return h('div', { class: 'panel' }, h('h3', null, k + ' ', h('span', { class: 'hint' }, n + ' von ' + items.length)),
        h('div', { class: 'agrid' }, items.map(it => { const u = artURL(it.key), ok = !!ART.img[it.key];
          return h('div', { class: 'atile' + (ok ? ' ok' : '') + (it.opt ? ' opt' : '') }, h('div', { class: 'athumb' + (ok ? '' : ' miss') }, ok && u ? h('img', { src: u, alt: it.label }) : ok ? artThumb(ART.img[it.key]) : 'fehlt'), h('b', null, it.label), h('code', null, it.key + '.' + it.exts[0]), h('span', { class: 'astat ' + (ok ? 'ok' : 'no') }, ok ? 'gefunden' : it.opt ? 'optional' : 'fehlt'));
        })));
    })));
  show('artchk');
}
function artRefreshUI() { const v = document.querySelector('.screen:not([hidden])'); if (!v || G.run) return; if (v.id === 'hub') hubScreen(); else if (v.id === 'heroes') heroScreen(); else if (v.id === 'artchk') { const y = v.scrollTop; artScreen(); v.scrollTop = y; } }

/* ---------- Modale ---------- */
function spCardEl(id, lv, o) {
  o = o || {}; const c = SPECIALS[id], col = EL_COL[c.el], R = G.run, own = R && [0, 2].map(i => R.sp[i]).find(x => x && x.id === id), nl = own ? Math.min(2, Math.max(own.lv + 1, lv)) : lv;
  const b = h(o.onclick ? 'button' : 'div', { class: 'card sp' + (o.small ? ' small' : '') + (o.sold ? ' sold' : ''), style: '--ec:' + col, onclick: o.onclick, disabled: o.disabled || null },
    h('div', { class: 'ctop' }, artURL('specials/' + id) ? h('img', { class: 'cimg', src: artURL('specials/' + id), alt: '' }) : svg(c.ic, 40, col, 1.8), h('span', { class: 'etag' }, c.el)),
    h('div', { class: 'cname' }, c.n, ' ', h('span', { class: 'tier t' + nl }, ROM[nl - 1])),
    h('div', { class: 'cdesc' }, spText(id, nl), h('i', { class: 'cdcd' }, 'Abklingzeit ' + c.cd + ' s')));
  if (own && nl > own.lv) b.append(h('div', { class: 'cup' }, 'Aufwertung auf Stufe II')); if (o.foot) b.append(o.foot); return b;
}
function spSlotsBar() {
  const R = G.run; return h('div', { class: 'spbar' }, [0, 1, 2].map(i => { const sl = R.sp[i], d = sl && SPECIALS[sl.id]; return h('div', { class: 'spslot' + (sl ? '' : ' empty') + (i === 1 ? ' hero' : ''), style: '--ec:' + (d ? EL_COL[d.el] : '#5a6378') }, h('kbd', null, keyLabel('sp' + i)), d ? [svg(d.ic, 22, EL_COL[d.el]), h('b', null, d.n, ' ', ROM[sl.lv - 1])] : h('span', null, 'frei')); }));
}
function spSwapRow(sw) {
  const R = G.run; return h('div', { class: 'cgrid small' }, [0, 2].map(i => { const sl = R.sp[i]; return spCardEl(sl.id, sl.lv, { small: true, onclick: () => specialSwap(i), foot: h('kbd', { class: 'ckey' }, keyLabel('sp' + i)) }); }));
}
function cardEl(id, tier, o) {
  o = o || {}; const c = CARDS[id], col = EL_COL[c.el], R = G.run, have = R && R.cards[id] || 0, nt = o.noUp ? tier : (have ? Math.min(3, Math.max(have + 1, tier)) : tier);
  const b = h(o.onclick ? 'button' : 'div', { class: 'card' + (o.small ? ' small' : '') + (o.sold ? ' sold' : ''), style: '--ec:' + col, onclick: o.onclick, disabled: o.disabled || null },
    h('div', { class: 'ctop' }, artURL('cards/' + id) ? h('img', { class: 'cimg' + (o.small ? ' s' : ''), src: artURL('cards/' + id), alt: '' }) : svg(c.ic, o.small ? 24 : 40, col, 1.8), h('span', { class: 'etag' }, c.el)),
    h('div', { class: 'cname' }, c.n, ' ', h('span', { class: 'tier t' + nt }, ROM[nt - 1])),
    h('div', { class: 'cdesc' }, cardDesc(id, nt)));
  if (!o.noUp && have && nt > have) b.append(h('div', { class: 'cup' }, 'Aufwertung ' + ROM[have - 1] + ' auf ' + ROM[nt - 1]));
  if (o.foot) b.append(o.foot); return b;
}
function modalShell(title, sub, body, wide) { return h('div', { class: 'mbox panel' + (wide ? ' wide' : '') }, title ? h('h2', null, title) : null, sub ? h('p', { class: 'msub' }, sub) : null, body); }
function renderModal() {
  const m = G.modal, root = $('modal'); if (!m) { root.hidden = true; root.replaceChildren(); resetInput(); return; }
  root.hidden = false; const R = G.run, P = G.P; let box;
  const goldTag = () => h('div', { class: 'goldtag' }, svg('gold', 20, '#ffd24a'), R.gold);
  if (m.kind === 'cards') {
    if (m.swap) {
      box = modalShell('Kartenplätze voll', 'Wähle die Karte, die du für ' + CARDS[m.swap.id].n + ' ' + ROM[m.swap.tier - 1] + ' abgibst.',
        [h('div', { class: 'cgrid small' }, R.order.map(id => cardEl(id, R.cards[id], { small: true, noUp: true, onclick: () => cardSwap(id) }))), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: cardSwapCancel }, 'Abbrechen'))]);
    } else {
      const fr = m.free + R.rerolls, srcT = { start: 'Wähle deine Startkarte', reward: 'Wähle eine Karte', boss: 'Boss-Beute: Wähle eine Karte', event: 'Wähle eine Karte' }[m.src] || 'Wähle eine Karte';
      box = modalShell(srcT, 'Gleiche Karten werten auf. Kartenplätze: ' + Object.keys(R.cards).length + ' von ' + R.slots + '.',
        [h('div', { class: 'cgrid' }, m.offers.map((o, i) => cardEl(o.id, o.tier, { onclick: () => cardPick(i), foot: h('kbd', { class: 'ckey' }, i + 1) }))),
        h('div', { class: 'brow' }, h('button', { class: 'btn', disabled: fr <= 0 && R.gold < 25, onclick: cardReroll }, 'Neu würfeln ', h('small', null, fr > 0 ? '(' + fr + ' frei)' : '(25 Gold)')), h('button', { class: 'btn', onclick: cardSkip }, 'Überspringen ', h('small', null, '(+30 Gold)')), goldTag())]);
    }
  } else if (m.kind === 'special') {
    if (m.swap) box = modalShell('Beide Slots belegt', 'Welche Sonderkarte gibst du für ' + SPECIALS[m.swap.id].n + ' ab?', [spSwapRow(m.swap), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: specialSwapCancel }, 'Abbrechen'))]);
    else {
      const fr = R.rerolls, srcT = { start: 'Wähle deine erste Sonderkarte', reward: 'Wähle eine Sonderkarte', boss: 'Boss-Beute: Sonderkarte' }[m.src] || 'Wähle eine Sonderkarte';
      box = modalShell(srcT, 'Sonderkarten liegen auf ' + keyLabel('sp0') + ' und ' + keyLabel('sp2') + '. Gleiche Karten werden zu Stufe 2. Dein Hero-Special bleibt fest auf ' + keyLabel('sp1') + '.',
        [spSlotsBar(), h('div', { class: 'cgrid' }, m.offers.map((o, i) => spCardEl(o.id, o.lv, { onclick: () => specialPick(i), foot: h('kbd', { class: 'ckey' }, i + 1) }))),
        h('div', { class: 'brow' }, h('button', { class: 'btn', disabled: fr <= 0 && R.gold < 25, onclick: specialReroll }, 'Neu würfeln ', h('small', null, fr > 0 ? '(' + fr + ' frei)' : '(25 Gold)')), h('button', { class: 'btn', onclick: specialSkip }, 'Überspringen ', h('small', null, '(+30 Gold)')), goldTag())]);
    }
  } else if (m.kind === 'shop') {
    if (m.sswap) {
      box = modalShell('Beide Slots belegt', 'Welche Sonderkarte gibst du für ' + SPECIALS[m.sswap.id].n + ' ab?', [spSwapRow(m.sswap), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: specialSwapCancel }, 'Abbrechen'))]);
    } else if (m.swap) {
      box = modalShell('Kartenplätze voll', 'Welche Karte gibst du für ' + CARDS[m.swap.id].n + ' ' + ROM[m.swap.tier - 1] + ' ab?', [h('div', { class: 'cgrid small' }, R.order.map(id => cardEl(id, R.cards[id], { small: true, noUp: true, onclick: () => cardSwap(id) }))), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: cardSwapCancel }, 'Abbrechen'))]);
    } else {
      const svc = { potion: ['trank', 'Heiltrank', 'Füllt deinen Trankvorrat um 1 auf.'], heal: ['heilen', 'Verbandszeug', 'Heilt 40% deines Lebens.'], maxhp: ['herz', 'Lebenselixier', '+10 Max-Leben, dauerhaft.'], map: ['karten', 'Etagenkarte', 'Zeigt alle Räume dieser Etage mit ihrem Typ.'] };
      box = modalShell('Händler', 'Kaufe, was du brauchst. Du kannst jederzeit wiederkommen, solange du im Raum bist.',
        [h('div', { class: 'cgrid' }, m.stock.filter(s => s.k === 'special').map(s => { const i = m.stock.indexOf(s); return spCardEl(s.id, s.lv, { sold: s.sold, disabled: s.sold, onclick: () => shopBuy(i), foot: h('div', { class: 'price' + (R.gold < s.price ? ' no' : '') }, s.sold ? 'Verkauft' : [svg('gold', 16, '#ffd24a'), s.price]) }); }).concat(m.stock.filter(s => s.k === 'card').map(s => { const i = m.stock.indexOf(s); return cardEl(s.id, s.tier, { sold: s.sold, disabled: s.sold, onclick: () => shopBuy(i), foot: h('div', { class: 'price' + (R.gold < s.price ? ' no' : '') }, s.sold ? 'Verkauft' : [svg('gold', 16, '#ffd24a'), s.price]) }); }))),
        h('div', { class: 'svcs' }, m.stock.filter(s => s.k !== 'card' && s.k !== 'special').map(s => { const i = m.stock.indexOf(s), d = svc[s.k]; return h('button', { class: 'svc', disabled: s.sold || R.gold < s.price, onclick: () => shopBuy(i) }, svg(d[0], 26, '#9fe6ff'), h('div', null, h('b', null, d[1]), h('span', null, d[2])), h('div', { class: 'price' }, s.sold ? 'Gekauft' : [svg('gold', 16, '#ffd24a'), s.price])); })),
        h('div', { class: 'brow' }, goldTag(), h('button', { class: 'btn primary', onclick: closeModal }, 'Weiter'))]);
    }
  } else if (m.kind === 'forge') {
    box = modalShell('Schmiede', 'Werte Karten auf, tausche sie gegen ein anderes Karte desselben Elements oder verkaufe sie.',
      [h('div', { class: 'flist' }, [0, 1, 2].filter(i => R.sp[i]).map(i => { const sl = R.sp[i], d = SPECIALS[sl.id], uc = Math.round(130 * R.mod.shopM); return h('div', { class: 'frow', style: '--ec:' + EL_COL[d.el] }, svg(d.ic, 30, EL_COL[d.el]), h('div', { class: 'fn' }, h('b', null, ['Q ', 'E ', 'F '][i] + d.n, ' ', h('span', { class: 'tier t' + sl.lv }, ROM[sl.lv - 1])), h('span', null, spText(sl.id, sl.lv))), h('div', { class: 'facts' }, sl.lv < 2 ? h('button', { class: 'btn sm' + (R.gold >= uc ? ' primary' : ''), disabled: R.gold < uc, onclick: () => forgeSpecial(i) }, 'Aufwerten ', svg('gold', 14, 'currentColor'), uc) : h('span', { class: 'maxed' }, 'Stufe II'))); }), R.order.length ? R.order.map(id => { const t = R.cards[id], uc = Math.round(UP_COST[t - 1] * R.mod.shopM), st = [30, 60, 100][t - 1]; return h('div', { class: 'frow', style: '--ec:' + EL_COL[CARDS[id].el] }, svg(CARDS[id].ic, 30, EL_COL[CARDS[id].el]), h('div', { class: 'fn' }, h('b', null, CARDS[id].n, ' ', h('span', { class: 'tier t' + t }, ROM[t - 1])), h('span', null, cardDesc(id, t))), h('div', { class: 'facts' }, t < 3 ? h('button', { class: 'btn sm' + (R.gold >= uc ? ' primary' : ''), disabled: R.gold < uc, onclick: () => forgeUp(id) }, 'Aufwerten ', svg('gold', 14, 'currentColor'), uc) : h('span', { class: 'maxed' }, 'Stufe III'), h('button', { class: 'btn sm', disabled: R.gold < 45 || !CARD_IDS.some(x => !R.cards[x] && CARDS[x].el === CARDS[id].el), onclick: () => forgeReroll(id) }, 'Tauschen ', svg('gold', 14, 'currentColor'), 45), h('button', { class: 'btn sm', onclick: () => forgeSell(id) }, 'Verkaufen +' + st))); }) : h('p', { class: 'hint' }, 'Du hast noch keine Karten.')),
      h('div', { class: 'brow' }, goldTag(), h('button', { class: 'btn primary', onclick: closeModal }, 'Fertig'))]);
  } else if (m.kind === 'rest') {
    if (m.pick) {
      const up = R.order.filter(id => R.cards[id] < 3);
      box = modalShell('Karte schmieden', 'Wähle eine Karte oder Sonderkarte, die um eine Stufe besser wird.', [[0, 1, 2].filter(i => R.sp[i] && R.sp[i].lv < 2).map(i => h('button', { class: 'btn sm primary', onclick: () => restSpecial(i) }, ['Q ', 'E ', 'F '][i] + SPECIALS[R.sp[i].id].n + ' auf Stufe II')), up.length ? h('div', { class: 'cgrid small' }, up.map(id => cardEl(id, R.cards[id], { small: true, noUp: true, onclick: () => restForge(id) }))) : h('p', { class: 'hint' }, 'Alle deine Karten haben schon Stufe III.'), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: () => { m.pick = false; renderModal(); } }, 'Zurück'))]);
    } else box = modalShell('Rastplatz', 'Ein ruhiger Moment vor dem Boss. Wähle eine Sache.',
      h('div', { class: 'choices' },
        h('button', { class: 'choice', onclick: restHeal }, svg('heilen', 36, '#6dff9a'), h('b', null, 'Rasten'), h('span', null, 'Heilt 50% deines Lebens und füllt deine Tränke auf.')),
        h('button', { class: 'choice', onclick: () => { m.pick = true; renderModal(); } }, svg('schmiede', 36, '#ff9a4a'), h('b', null, 'Schmieden'), h('span', null, 'Eine Karte deiner Wahl wird um eine Stufe besser.'))));
  } else if (m.kind === 'altar') {
    box = modalShell('Altar', 'Jeder Pakt gibt etwas und nimmt etwas. Du kannst nur einen schließen.',
      [h('div', { class: 'choices' }, m.pacts.map((p, i) => h('button', { class: 'choice pact', onclick: () => altarPick(i) }, svg('altar', 34, '#c9a0ff'), h('b', null, p.n), h('span', { class: 'up' }, p.up), h('span', { class: 'down' }, p.down)))), h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: closeModal }, 'Ablehnen'))]);
  } else if (m.kind === 'event') {
    const ev = EVENTS[m.ev];
    box = modalShell(ev.n, ev.txt, m.res === null ? h('div', { class: 'choices col' }, ev.ch.map((c, i) => { const ok = !c.ok || c.ok(R); return h('button', { class: 'choice row', disabled: !ok, onclick: () => eventChoose(i) }, h('b', null, c.l), h('span', null, c.d)); })) : [h('p', { class: 'result' }, m.res), h('div', { class: 'brow' }, h('button', { class: 'btn primary', onclick: closeModal }, 'Weiter'))]);
  } else if (m.kind === 'pause') {
    box = pauseBox();
  } else if (m.kind === 'end') box = endBox(m.over);
  root.replaceChildren(h('div', { class: 'mwrap' }, box));
}
function pauseBox() {
  const R = G.run, P = G.P, st = P.st, S = G.settings, red = Math.round((1 - 60 / (60 + st.arm)) * 100);
  const stat = (a, b) => h('div', { class: 'krow' }, h('span', null, a), h('b', null, b));
  const sets = EL_RING.concat('Neutral').filter(e => st.set[e] > 0);
  return h('div', { class: 'mbox panel wide' }, h('h2', null, 'Pause'),
    h('div', { class: 'psplit' },
      h('div', null, h('h3', null, P.hero.name), h('div', { class: 'pstats' },
        stat('Leben', Math.ceil(P.hp) + ' / ' + st.maxHp), stat('Schaden', f1(st.atk * st.dmg)), stat('Krit', Math.round(st.crit * 100) + '% / x' + f1(st.critD)), stat('Angriffstempo', 'x' + f1(st.aspd)), stat('Lauftempo', Math.round(st.spd)), stat('Rüstung', st.arm + ' (-' + red + '%)'), stat('Rollen', st.rollCh + ' Ladung' + (st.rollCh > 1 ? 'en' : '')), stat('Sonderkarten-Abklingzeit', '-' + Math.round(st.spCdr * 100) + '%'), stat('Gold', 'x' + f1(st.goldM)), stat('Elementarschaden', '+' + Math.round(st.elAll * 100) + '%')),
        h('h3', null, 'Set-Boni'), h('div', { class: 'sets' }, sets.length ? sets.map(e => h('div', { class: 'setrow', style: '--ec:' + EL_COL[e] }, h('b', null, e + ' ' + st.set[e]), SETS[e].map(b => h('span', { class: st.set[e] >= b[0] ? 'on' : '' }, b[0] + ': ' + b[1])))) : h('p', { class: 'hint' }, 'Sammle Karten gleichen Elements. Der Held zählt als eine Karte seines Elements.')),
        h('h3', null, 'Passiv'), h('p', { class: 'hint' }, h('b', null, P.hero.passive.n), ' ', P.hero.passive.d), h('p', { class: 'hint' }, h('b', null, 'Perfektes Ausweichen'), ' Rolle durch einen Treffer: 3 s lang +15% Schaden, Sonderkarten laden 1 s schneller.'), h('h3', null, 'Sonderkarten'), spSlotsBar()),
      h('div', null, h('h3', null, 'Deck (' + R.order.length + ' / ' + R.slots + ')'), h('div', { class: 'dlist' }, R.order.length ? R.order.map(id => { const t = R.cards[id]; return h('div', { class: 'drow', style: '--ec:' + EL_COL[CARDS[id].el] }, svg(CARDS[id].ic, 24, EL_COL[CARDS[id].el]), h('div', null, h('b', null, CARDS[id].n, ' ', h('span', { class: 'tier t' + t }, ROM[t - 1])), h('span', null, cardDesc(id, t)))); }) : h('p', { class: 'hint' }, 'Noch keine Karten.')),
        h('h3', null, 'Optionen'),
        h('label', { class: 'opt' }, 'Lautstärke', h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: S.vol, oninput: e => { S.vol = +e.target.value; if (AUD.master) AUD.master.gain.value = S.vol; saveSettings(); } })),
        h('label', { class: 'opt' }, 'Musik', h('input', { type: 'checkbox', checked: !!S.music, onchange: e => { S.music = e.target.checked ? 1 : 0; setMusic(G.room.biome); saveSettings(); } })),
        h('label', { class: 'opt' }, 'Schadenszahlen', h('input', { type: 'checkbox', checked: !!S.numbers, onchange: e => { S.numbers = e.target.checked ? 1 : 0; saveSettings(); } })))),
    h('div', { class: 'brow' }, G.confirmQuit ? [h('span', { class: 'warn' }, 'Run wirklich aufgeben? Deine Essenz bekommst du trotzdem.'), h('button', { class: 'btn danger', onclick: () => { G.confirmQuit = false; abandonRun(); } }, 'Ja, aufgeben'), h('button', { class: 'btn', onclick: () => { G.confirmQuit = false; renderModal(); } }, 'Nein')] : [h('button', { class: 'btn', onclick: () => { G.confirmQuit = true; renderModal(); } }, 'Run aufgeben'), h('button', { class: 'btn primary', onclick: resumeGame }, 'Weiter spielen')]));
}
function endBox(o) {
  const s = o.stats, M = G.meta;
  return h('div', { class: 'mbox panel wide end ' + (o.victory ? 'win' : 'lose') }, h('h2', null, o.victory ? 'Sieg! Der Aschenthron ist gefallen' : 'Dein Run ist zu Ende'),
    h('div', { class: 'endhead' }, portrait(o.hero, 96), h('div', null, h('b', null, o.hero.name), h('span', null, o.hero.cls + (o.heat ? ', Hitze ' + o.heat : '')), h('span', { class: 'ess big' }, svg('essenz', 22, '#c9a0ff'), '+' + o.ess + ' Essenz'))),
    h('div', { class: 'egrid' }, [['Räume geschafft', s.rooms], ['Gegner besiegt', s.kills], ['Bosse besiegt', s.bosses], ['Schaden verursacht', Math.round(s.dmg)], ['Schaden erlitten', Math.round(s.taken)], ['Gold gesammelt', s.gold], ['Fähigkeiten genutzt', s.skills], ['Perfekte Ausweicher', s.dodges || 0], ['Spielzeit', fmtTime(s.time)]].map(a => h('div', null, h('b', null, a[1]), h('span', null, a[0])))),
    h('div', { class: 'ecards' }, Object.keys(o.cards).map(id => h('div', { class: 'mini', style: '--ec:' + EL_COL[CARDS[id].el], title: CARDS[id].n + ' ' + ROM[o.cards[id] - 1] }, svg(CARDS[id].ic, 22, EL_COL[CARDS[id].el]), h('i', null, ROM[o.cards[id] - 1])))),
    o.victory && M.heat > o.heat ? h('p', { class: 'unlock' }, 'Hitze ' + M.heat + ' ist freigeschaltet.') : null,
    h('div', { class: 'brow' }, h('button', { class: 'btn', onclick: () => { G.modal = null; G.paused = false; renderModal(); hubScreen(); } }, 'Hauptmenü'), h('button', { class: 'btn', onclick: () => { G.modal = null; G.paused = false; renderModal(); forgeScreen(); } }, 'Seelenschmiede'), h('button', { class: 'btn primary', onclick: () => { G.modal = null; G.paused = false; renderModal(); heroScreen(); } }, 'Neuer Run')));
}

/* ---------- Start ---------- */
G.ev = function (n, a) {
  if (n === 'modal') { if (!a) G.confirmQuit = false; renderModal(); }
  else if (n === 'death') later(1.7, () => endRun(false));
  else if (n === 'room') setMusic(a.biome);
};
function boot() {
  CV.c = $('cv'); CV.x = CV.c.getContext('2d'); G.touch = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || false;
  loadStore(); resize(); setupInput(); window.addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe($('stage'));
  hubScreen(); ART.listeners.push(artRefreshUI); artInit(); if (location.hash === '#grafik') artScreen(); window.addEventListener('hashchange', () => { if (location.hash === '#grafik' && !G.run) artScreen(); });
  let last = performance.now(), acc = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (G.manual) return;
    try {
      inputTick();
      if (G.run && G.mode !== 'menu') { acc += dt; let n = 0; while (acc >= 1 / 60 && n < 6) { step(1 / 60); acc -= 1 / 60; n++; } if (n === 6) acc = 0; }
      render();
    } catch (e) { G.errs++; if (G.errs < 6) console.error(e); }
  }
  requestAnimationFrame(frame);
}
if (typeof document !== 'undefined' && document.getElementById('cv')) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot(); }
