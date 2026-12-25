'use strict';
/* ============================================================
   VERLIES DER ELEMENTE - Daten (Helden, Karten, Gegner, Bosse)
   Alle Zahlen an einem Ort, damit Balancing leicht fällt.
   ============================================================ */
const EL_RING = ['Feuer', 'Eis', 'Luft', 'Erde', 'Blitz', 'Wasser'];
const EL_COL = { Feuer: '#ff7a33', Wasser: '#3d9bff', Eis: '#9fe6ff', Blitz: '#ffdf3d', Erde: '#b98f55', Luft: '#9ff0c8', Neutral: '#c7cde0' };
const EL_DARK = { Feuer: '#4a1a0c', Wasser: '#0e2a52', Eis: '#16384a', Blitz: '#4a3f0a', Erde: '#3b2c16', Luft: '#164a3a', Neutral: '#2a2f40' };
// Jedes Element schlägt das nächste im Ring (Feuer>Eis>Luft>Erde>Blitz>Wasser>Feuer)
function elMult(a, d) {
  if (a === 'Neutral' || d === 'Neutral') return 1;
  if (a === d) return 0.8;
  const i = EL_RING.indexOf(a), j = EL_RING.indexOf(d);
  if ((i + 1) % 6 === j) return 1.3;
  if ((j + 1) % 6 === i) return 0.8;
  return 1;
}
const pc = x => Math.round(x * 100) + '%';
const f1 = x => (Math.round(x * 10) / 10).toString().replace('.', ',');

/* Icons: 24x24, Strichgrafik */
const IC = {
  klinge: 'M20 4l-9 9M20 4h-5M20 4v5M7.5 12.5l4 4M6 18l-2 2M9.5 14.5L6 18',
  herz: 'M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10z',
  stiefel: 'M8 3v11l-3 3v3h13v-3l-5-2.5V3z',
  schild: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z',
  auge: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  tempo: 'M5 6l6 6-6 6M12 6l6 6-6 6',
  hammer: 'M13 5l6 6-3 3-6-6zM11 9L4 16l4 4 7-7',
  kette: 'M9 15l-2 2a3 3 0 0 1-4-4l3-3a3 3 0 0 1 4 0M15 9l2-2a3 3 0 0 1 4 4l-3 3a3 3 0 0 1-4 0M9 15l6-6',
  trank: 'M9 3h6M10 3v5l-5 9a3 3 0 0 0 3 4h8a3 3 0 0 0 3-4l-5-9V3M8 15h8',
  netz: 'M4 4l16 16M20 4L4 20M12 3v18M3 12h18M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
  totenkopf: 'M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 3 5v4h8v-4c1.7-1 3-2.5 3-5a7 7 0 0 0-7-7zM9 10.5a1.5 1.5 0 1 0 .01 0M15 10.5a1.5 1.5 0 1 0 .01 0M10 19v-2M14 19v-2',
  faecher: 'M12 20L4 8a11 11 0 0 1 16 0zM12 20V6M12 20L7.5 8.5M12 20l4.5-11.5',
  horn: 'M4 10v4h3l8 4V6L7 10zM18 9a4 4 0 0 1 0 6',
  wirbel: 'M12 12a2 2 0 1 1 3 1.5 4 4 0 1 1-6.5-4 6 6 0 1 1 8 8',
  eispfeil: 'M3 21L19 5M19 5l-6 1M19 5l-1 6M3 21l2-5M3 21l5-2',
  blitz: 'M13 2L4 14h7l-1 8 9-12h-7z',
  wurzel: 'M12 3v8M12 11c-3 0-5 2-5 5v5M12 11c3 0 5 2 5 5v5M12 11v10',
  flamme: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z',
  tornado: 'M4 5h16M6 9h12M8 13h9M10 17h5M12 21h1',
  eiskristall: 'M12 2v20M3.5 7l17 10M3.5 17l17-10M9 4l3 2 3-2M9 20l3-2 3 2',
  funke: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
  welle: 'M2 9c3-3 5 3 8 0s5 3 8 0 3 0 4-1M2 16c3-3 5 3 8 0s5 3 8 0 3 0 4-1',
  fels: 'M4 18l3-9 5-5 6 4 2 10zM7 9l5 3 6-2M12 12v6',
  flammenspur: 'M4 20c0-5 4-6 5-10 2 2 3 3 3 5 1-1 1-2 1-3 3 3 4 5 3 8M3 21h18',
  ring: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  stoppuhr: 'M12 8v5l3 2M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 2h6',
  karten: 'M7 3h9a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 8l2.5 4-2.5 4-2.5-4z',
  mensch: 'M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 21c0-4 3-7 7-7s7 3 7 7z',
  verfall: 'M12 3C8 9 6 11.5 6 15a6 6 0 0 0 12 0c0-3.5-2-6-6-12zM9.5 16a2.5 2.5 0 0 0 2.5 2.5',
  entladung: 'M13 2L5 13h6l-1 9 4-6M16 8h5M17 13h4M3 7h3',
  gezeiten: 'M3 15c3-4 6-4 9 0s6 4 9 0M3 9c3-4 6-4 9 0s6 4 9 0',
  gold: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9.5 12h5M12 8.5v7',
  essenz: 'M12 2l6 9-6 11-6-11z',
  schmiede: 'M4 8h13l3 3h-3v3H8v4H5v-6a3 3 0 0 1-1-4z',
  altar: 'M5 20h14M7 20V11h10v9M9 11V7l3-3 3 3v4',
  schrein: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  haendler: 'M4 8h16l-1.5 11h-13zM8 8a4 4 0 0 1 8 0',
  rast: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9zM4 21h16',
  elite: 'M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 3 5v4h8v-4c1.7-1 3-2.5 3-5a7 7 0 0 0-7-7z',
  boss: 'M3 18l2-11 5 5 2-7 2 7 5-5 2 11z',
  kampf: 'M20 4l-9 9M20 4h-5M20 4v5M4 4l9 9M4 4h5M4 4v5',
  heilen: 'M12 5v14M5 12h14',
  gebe: 'M8 12h8M12 8v8M4 4h16v16H4z'
};

/* Waffen/Hauptangriffe. kind: melee | proj | ground | shadow. steps = Kombo-Schritte (m Schaden, r Reichweite, a Bogen) */
const WPN = {
  sword: { rate: 2.3, range: 98, arc: 2.2, mult: 1.0, kind: 'melee' },
  bow: { rate: 2.1, spd: 860, mult: 1.0, kind: 'proj', pierce: 1, life: 0.75, r: 6, vis: 'arrow' },
  hammer: { rate: 1.15, range: 112, arc: 1.8, mult: 2.35, kind: 'melee', kb: 300 },
  dagger: { rate: 2.6, range: 72, arc: 1.9, mult: 0.62, kind: 'melee', dbl: 0.12 },
  crescent: { rate: 1.55, spd: 640, mult: 1.0, kind: 'proj', pierce: 99, life: 0.8, r: 11, vis: 'ice' },
  ground: { rate: 2.0, mult: 1.9, kind: 'ground', r: 58, rng: 500 },
  shadow: { rate: 1.0, mult: 1.0, kind: 'shadow' },
  slime: { rate: 2.2, range: 78, arc: 2.4, mult: 1.05, kind: 'melee' },
  axe: { rate: 2.1, range: 100, arc: 2.0, mult: 1.0, kind: 'melee', steps: [{ m: 1 }, { m: 1 }, { m: 1.55, r: 1.14, a: 9, rage: 1, cd: 1.5 }] },
  spear: { rate: 2.0, range: 124, arc: 0.62, mult: 1.12, kind: 'melee', kb: 460 },
  stab: { rate: 3.4, range: 80, arc: 1.1, mult: 0.78, kind: 'melee' },
  blade: { rate: 2.5, range: 100, arc: 2.1, mult: 1.0, kind: 'melee', shock3: true },
  fist: { rate: 2.3, range: 84, arc: 2.3, mult: 1.0, kind: 'melee', steps: [{ m: 1 }, { m: 1 }, { m: 1.6, r: 1.25, a: 0.6, quake: 1, cd: 1.35 }] },
  cards: { rate: 2.7, spd: 880, mult: 0.8, kind: 'proj', life: 0.6, r: 7, vis: 'card', fan: true },
  cutlass: { rate: 2.2, range: 96, arc: 2.1, mult: 1.0, kind: 'melee', steps: [{ m: 1 }, { m: 1 }, { m: 1.3, r: 1.45, a: 0.28 }] },
  wball: { rate: 1.9, spd: 620, mult: 1.05, kind: 'proj', life: 0.8, r: 9, vis: 'orb' }
};

/* Helden: Werte, Hauptangriff (LMB), Hero-Special (E), Passiv. Q und F sind freie Sonderkarten-Slots. */
const HEROES = [
  { id: 'Sylra', name: 'Sylra', cls: 'Fernkämpferin', el: 'Luft', hp: 105, atk: 15, spd: 240, arm: 5, wpn: 'bow', sp: 'luftstoss',
    main: { n: 'Pfeil', d: 'Schneller Pfeil, durchbohrt einen Gegner.' },
    lore: 'Windläuferin der Grotte. Rollt, zielt, trifft.',
    passive: { n: 'Rückenwind', d: 'Nach einer Rolle: 1,5 s lang +60% Pfeilschaden.' },
    look: { skin: '#f4e1d2', body: '#4fae8a', acc: '#eafff5', hair: '#bff5e0', hat: 'long', weapon: 'bow', w: 0.95 } },
  { id: 'Kael', name: 'Kael', cls: 'Krieger', el: 'Feuer', hp: 150, atk: 14, spd: 230, arm: 8, wpn: 'sword', sp: 'wutentbrannt',
    main: { n: 'Flammenklinge', d: 'Breiter Schwerthieb, entzündet Gegner.' },
    lore: 'Glühender Klingenträger. Je schlimmer es steht, desto härter schlägt er zu.',
    passive: { n: 'Berserkerglut', d: 'Bis zu +30% Schaden, je weniger Leben du hast.' },
    look: { skin: '#f0c4a0', body: '#c0392b', acc: '#ffb347', hair: '#ff7a33', hat: 'spiky', weapon: 'sword', w: 1 } },
  { id: 'Brom', name: 'Brom', cls: 'Tank', el: 'Erde', hp: 175, atk: 15, spd: 205, arm: 18, wpn: 'hammer', sp: 'erdbeben',
    main: { n: 'Hammerschlag', d: 'Langsamer, schwerer Schlag mit Rückstoß.' },
    lore: 'Schmiedezwerg mit schwerem Hammer. Langsam, aber unaufhaltsam.',
    passive: { n: 'Zwergenhaut', d: 'Erleidet 12% weniger Schaden.' },
    look: { skin: '#e8b890', body: '#7a3b22', acc: '#ff9a4a', hair: '#c96a2a', hat: 'horns', weapon: 'hammer', w: 1.18 } },
  { id: 'Nyx', name: 'Nyx', cls: 'Assassine', el: 'Blitz', hp: 132, atk: 16, spd: 275, arm: 8, wpn: 'dagger', sp: 'schockdart',
    main: { n: 'Doppelstich', d: 'Zwei schnelle Stiche hintereinander.' },
    lore: 'Schattenläuferin. Zerbrechlich, aber tödlich schnell.',
    passive: { n: 'Henkersblick', d: '+40% Schaden gegen Gegner unter 40% Leben.' },
    look: { skin: '#e9cdb4', body: '#3a2a5e', acc: '#ffdf3d', hair: '#1c1330', hat: 'hood', weapon: 'dagger', w: 0.92 } },
  { id: 'Nova', name: 'Nova', cls: 'Frostmagierin', el: 'Eis', hp: 105, atk: 13, spd: 240, arm: 3, wpn: 'crescent', sp: 'blizzard',
    main: { n: 'Eissichel', d: 'Eisbogen, durchbohrt alles und verlangsamt um 40%.' },
    lore: 'Hüterin der Frostkluft. Friert den Raum ein, bevor er sich bewegt.',
    passive: { n: 'Frostspur', d: 'Jeder Eistreffer verlangsamt Gegner stark.' },
    look: { skin: '#f2e0d0', body: '#5aa7c8', acc: '#eafaff', hair: '#bfeaff', hat: 'wizard', weapon: 'snow', w: 0.95 } },
  { id: 'Root', name: 'Root', cls: 'Druide', el: 'Erde', hp: 130, atk: 13, spd: 225, arm: 6, wpn: 'ground', sp: 'waldstrafe',
    main: { n: 'Wurzelschlag', d: 'Schlägt am Zielort ein. Weiter weg = längere Verzögerung.' },
    lore: 'Uralter Waldgeist. Lässt die Erde für sich kämpfen.',
    passive: { n: 'Wurzelkraft', d: 'Regeneriert 3,5 Leben pro Sekunde.' },
    look: { skin: '#b9a06a', body: '#4d6b2a', acc: '#a8d65a', hair: '#6b8a3a', hat: 'spiky2', weapon: 'snow', w: 1.05 } },
  { id: 'Nero', name: 'Nero', cls: 'Schattenmagier', el: 'Neutral', hp: 105, atk: 11, spd: 235, arm: 3, wpn: 'shadow', sp: 'verfall',
    main: { n: 'Schattenschuss', d: 'Wird mit jeder Seele stärker, schneller und flinker.' },
    lore: 'Sammelt Seelen. Gefallene Gegner und gefundene Karten nähren ihn.',
    passive: { n: 'Seelenhunger', d: 'Bis zu 15 Seelen: mehr Schaden, Tempo und Geschossgeschwindigkeit.' },
    look: { skin: '#cfc4dc', body: '#2a1f3f', acc: '#a56bff', hair: '#150f22', hat: 'hood', weapon: 'orb', w: 0.98 } },
  { id: 'Jelly', name: 'Jelly', cls: 'Gallertwesen', el: 'Neutral', hp: 125, atk: 12, spd: 255, arm: 5, wpn: 'slime', sp: 'entladung',
    main: { n: 'Gallertschlag', d: 'Klatscht Gegner im Nahkampf. Nimmt dein Element an.' },
    lore: 'Formlos und neugierig. Wird, was es zuerst findet.',
    passive: { n: 'Gallertform', d: 'Das erste Kartenelement wird dein Element, +8% Effekt pro Karte davon. Zäher Körper: +35 Leben und etwas Regeneration.' },
    look: { skin: '#7fd6e8', body: '#3da7d9', acc: '#d6f6ff', hair: '#5cc3e6', hat: 'default', weapon: 'fist', w: 0.95 } },
  { id: 'Mael', name: 'Mael', cls: 'Berserker', el: 'Feuer', hp: 165, atk: 14, spd: 225, arm: 10, wpn: 'axe', sp: 'axtbeben',
    main: { n: 'Axtkombo', d: 'Links, rechts, dann ein Wirbel, der Raserei gibt.' },
    lore: 'Axtschwinger mit kurzer Zündschnur.',
    passive: { n: 'Raserei', d: 'Der Wirbelhieb gibt 3 s lang +20% Angriffstempo.' },
    look: { skin: '#d9a77a', body: '#9a3b1e', acc: '#ffb347', hair: '#3a1f12', hat: 'horns', weapon: 'axe', w: 1.1 } },
  { id: 'Merana', name: 'Merana', cls: 'Gezeitenmagierin', el: 'Wasser', hp: 108, atk: 12, spd: 245, arm: 4, wpn: 'wball', sp: 'ruf',
    main: { n: 'Wasserball', d: 'Schießt Wasserbälle. Jeder 5. Treffer ruft eine Qualle.' },
    lore: 'Gezeitenjägerin. Ihre Quallen kämpfen an ihrer Seite.',
    passive: { n: 'Quallenschwarm', d: 'Bis zu 5 Quallen, jede gibt dir +8% Schaden.' },
    look: { skin: '#f3d3b4', body: '#2b6fc8', acc: '#9fd0ff', hair: '#3d9bff', hat: 'hood', weapon: 'snow', w: 0.95 } },
  { id: 'Varo', name: 'Varo', cls: 'Lanzenkämpfer', el: 'Luft', hp: 170, atk: 17, spd: 240, arm: 16, wpn: 'spear', sp: 'tornado',
    main: { n: 'Speerstoß', d: 'Langer, schmaler Stoß mit starkem Rückstoß.' },
    lore: 'Windgestählter Speerkämpfer. Schnell, direkt, gnadenlos.',
    passive: { n: 'Fahrtwind', d: 'Beim Rennen bis zu +40% Lauftempo.' },
    look: { skin: '#f0c9a0', body: '#2f9e8f', acc: '#c9f5e6', hair: '#e8f4f0', hat: 'wings', weapon: 'spear', w: 1 } },
  { id: 'Hedi', name: 'Hedi', cls: 'Schleicherin', el: 'Luft', hp: 105, atk: 14, spd: 280, arm: 3, wpn: 'stab', sp: 'wind',
    main: { n: 'Stich', d: 'Sehr schneller, kurzer Stich.' },
    lore: 'Huscht wie ein Luftzug durch jeden Raum.',
    passive: { n: 'Schattenhaut', d: 'Nach einem Krit: 1,2 s unverwundbar.' },
    look: { skin: '#efd2b4', body: '#3f8f6a', acc: '#c9f5e6', hair: '#27402f', hat: 'cap', weapon: 'dagger', w: 0.9 } },
  { id: 'Raika', name: 'Raika', cls: 'Sturmklinge', el: 'Blitz', hp: 150, atk: 15, spd: 245, arm: 9, wpn: 'blade', sp: 'blitzleiter',
    main: { n: 'Sturmklinge', d: 'Der 3. Treffer in Folge betäubt 0,75 s.' },
    lore: 'Kämpft, als wäre jeder Schlag ein Gewitter.',
    passive: { n: 'Sturmkante', d: 'Drei Treffer in Folge lösen eine Schockwelle aus.' },
    look: { skin: '#e8c6a0', body: '#c8a415', acc: '#fff39a', hair: '#2a2a3a', hat: 'spiky', weapon: 'sword', w: 1 } },
  { id: 'Koro', name: 'Koro', cls: 'Faustkämpfer', el: 'Erde', hp: 150, atk: 14, spd: 220, arm: 14, wpn: 'fist', sp: 'muddy',
    main: { n: 'Faustkombo', d: 'Zwei Hiebe, dann ein Schmetterschlag mit kurzem Stun.' },
    lore: 'Steinfaust aus der Wurzelgrotte. Hat einen Golem namens Muddy.',
    passive: { n: 'Steinbruch', d: 'Unter 50% Leben: schneller, Felsbrocken fliegen, Muddy wird stärker.' },
    look: { skin: '#d9a77a', body: '#6b5a3a', acc: '#9bbf5a', hair: '#4a3a24', hat: 'spiky2', weapon: 'fist', w: 1.1 } },
  { id: 'Dealer', name: 'Dealer', cls: 'Glücksspieler', el: 'Neutral', hp: 100, atk: 11, spd: 250, arm: 3, wpn: 'cards', sp: 'allin',
    main: { n: 'Kartenfächer', d: 'Wirft 2 Karten, mit mindestens einer belegten Sonderkarte 3.' },
    lore: 'Kartenhai. Spielt mit Wahrscheinlichkeiten.',
    passive: { n: 'Quick Draw', d: '+15% Angriffstempo, Sonderkarten laden 10% schneller.' },
    look: { skin: '#efcfae', body: '#6b2fa0', acc: '#ffd24a', hair: '#1c1330', hat: 'top', weapon: 'cards', w: 1 } },
  { id: 'Kenta', name: 'Kenta', cls: 'Seebär', el: 'Wasser', hp: 140, atk: 15, spd: 215, arm: 10, wpn: 'cutlass', sp: 'kiel',
    main: { n: 'Säbelkombo', d: 'Zwei Bögen, dann ein langer Stich.' },
    lore: 'Hafenbrecher mit Anker an der Kette.',
    passive: { n: 'Seefest', d: 'Immun gegen Verlangsamung, +6 Max-Leben pro Karte.' },
    look: { skin: '#e2b48c', body: '#264a8c', acc: '#f2f2f2', hair: '#2a2a2a', hat: 'cap', weapon: 'anchor', w: 1.08 } }
];
const HERO = {}; HEROES.forEach(h => HERO[h.id] = h);

/* Karten (Items). v/w = Werte je Stufe 1-3 */
const CARDS = {
  klinge: { n: 'Klinge', el: 'Feuer', ic: 'klinge', v: [.12, .22, .36], d: a => `+${pc(a)} Schaden` },
  herz: { n: 'Herz', el: 'Erde', ic: 'herz', v: [.15, .28, .45], d: a => `+${pc(a)} Max-Leben` },
  stiefel: { n: 'Stiefel', el: 'Luft', ic: 'stiefel', v: [.08, .15, .24], w: [0, .08, .16], d: (a, b) => `+${pc(a)} Lauftempo` + (b ? `, +${pc(b)} Rollweite` : '') },
  schild: { n: 'Schild', el: 'Eis', ic: 'schild', v: [10, 20, 32], d: a => `+${a} Rüstung` },
  auge: { n: 'Auge', el: 'Blitz', ic: 'auge', v: [.08, .15, .24], w: [.10, .20, .35], d: (a, b) => `+${pc(a)} Krit-Chance, +${pc(b)} Krit-Schaden` },
  tempo: { n: 'Tempo', el: 'Luft', ic: 'tempo', v: [.10, .18, .28], d: a => `+${pc(a)} Angriffstempo` },
  hammer: { n: 'Hammer', el: 'Erde', ic: 'hammer', v: [.10, .16, .24], d: a => `${pc(a)} Chance, Gegner 0,7 s zu betäuben` },
  kette: { n: 'Kette', el: 'Blitz', ic: 'kette', v: [1, 2, 3], w: [.4, .5, .6], d: (a, b) => `Treffer springen auf ${a} weiteren Gegner (${pc(b)} Schaden)` },
  trank: { n: 'Trank', el: 'Wasser', ic: 'trank', v: [1, 2, 3], w: [0, .1, .2], d: (a, b) => `+${a} Heiltrank` + (a > 1 ? 'e' : '') + (b ? `, Tränke heilen +${pc(b)}` : '') },
  stoppuhr: { n: 'Stoppuhr', el: 'Neutral', ic: 'stoppuhr', v: [.10, .18, .28], d: a => `-${pc(a)} Abklingzeit der Sonderkarten, Rolle lädt schneller` },
  karten: { n: 'Kartenglück', el: 'Neutral', ic: 'karten', v: [.10, .20, .30], w: [1, 2, 3], d: (a, b) => `+${pc(a)} Gold, +${b} Neuwurf bei Kartenangeboten` },
  ring: { n: 'Ring', el: 'Neutral', ic: 'ring', v: [.9, 1.5, 2.3], d: a => `Rollen löst eine Druckwelle aus (${pc(a)} Schaden)` },
  horn: { n: 'Horn', el: 'Neutral', ic: 'horn', v: [.15, .25, .40], d: a => `Alle 16 s: Kriegsruf, 6 s lang +${pc(a)} Tempo und Schaden` },
  mensch: { n: 'Gefährte', el: 'Neutral', ic: 'mensch', v: [.40, .65, 1.0], w: [1, 1, 2], d: (a, b) => `${b} Geist${b > 1 ? 'er' : ''} schieß${b > 1 ? 'en' : 't'} für ${pc(a)} Schaden` },
  netz: { n: 'Netz', el: 'Neutral', ic: 'netz', v: [.35, .40, .45], w: [1.2, 1.6, 2.0], d: (a, b) => `Treffer verlangsamen um ${pc(a)} (${f1(b)} s)` },
  totenkopf: { n: 'Totenkopf', el: 'Neutral', ic: 'totenkopf', v: [.08, .12, .18], w: [.10, .18, .28], d: (a, b) => `Hinrichtung unter ${pc(a)} Leben, +${pc(b)} Schaden gegen Gegner unter 50%` },
  verfall: { n: 'Verfall', el: 'Neutral', ic: 'verfall', v: [.10, .16, .24], w: [5, 5, 6], d: (a, b) => `Treffer stapeln Verfall (max ${b}): ${pc(a)} Schaden/s je Stapel` },
  flamme: { n: 'Flamme', el: 'Feuer', ic: 'flamme', v: [.35, .55, .85], d: a => `Treffer entzünden (${pc(a)} Schaden/s, 3 s)` },
  flammenspur: { n: 'Flammenspur', el: 'Feuer', ic: 'flammenspur', v: [.5, .8, 1.2], d: a => `Rollen hinterlässt Feuer (${pc(a)} Schaden/s)` },
  welle: { n: 'Welle', el: 'Wasser', ic: 'welle', v: [1.2, 2.0, 3.0], w: [6, 5, 4], d: (a, b) => `Alle ${b} s: Flutwelle (${pc(a)} Schaden, nässt)` },
  gezeiten: { n: 'Gezeiten', el: 'Wasser', ic: 'gezeiten', v: [.02, .03, .045], w: [.10, .20, .30], d: (a, b) => `Kills heilen ${pc(a)} Max-Leben` + (b ? `, Tränke heilen +${pc(b)}` : '') },
  eispfeil: { n: 'Eispfeil', el: 'Eis', ic: 'eispfeil', v: [1.2, 2.0, 3.0], w: [4, 4, 3], d: (a, b) => `Jeder ${b}. Angriff: Eispfeil (${pc(a)} Schaden, durchbohrt)` },
  eiskristall: { n: 'Eiskristall', el: 'Eis', ic: 'eiskristall', v: [2, 3, 4], w: [.5, .75, 1.0], d: (a, b) => `${a} Kristalle kreisen (${pc(b)} Schaden) und blocken Schüsse` },
  blitz: { n: 'Blitz', el: 'Blitz', ic: 'blitz', v: [1.2, 2.0, 3.0], w: [2.8, 2.2, 1.6], d: (a, b) => `Alle ${f1(b)} s: Blitzschlag auf einen Gegner (${pc(a)} Schaden)` },
  funke: { n: 'Funke', el: 'Blitz', ic: 'funke', v: [.25, .45, .75], w: [.15, .25, .35], d: (a, b) => `Reaktionen +${pc(a)} Schaden, Krits betäuben mit ${pc(b)}` },
  entladung: { n: 'Entladung', el: 'Blitz', ic: 'entladung', v: [1.8, 3.0, 4.6], w: [10, 8, 6], d: (a, b) => `Jeder ${b}. Treffer: Entladung (${pc(a)} Schaden, Stun)` },
  fels: { n: 'Fels', el: 'Erde', ic: 'fels', v: [1.8, 3.0, 4.6], w: [6, 5, 4], d: (a, b) => `Alle ${b} s: Felsbrocken (${pc(a)} Schaden, Stun)` },
  wurzel: { n: 'Wurzel', el: 'Erde', ic: 'wurzel', v: [1.2, 1.8, 2.5], w: [0, .6, 1.2], d: (a, b) => `Rollen verwurzelt Gegner ${f1(a)} s` + (b ? `, ${pc(b)} Schaden` : '') },
  faecher: { n: 'Fächer', el: 'Luft', ic: 'faecher', v: [.28, .38, .55], w: [2, 2, 3], d: (a, b) => `Angriffe senden ${b} Windklingen (${pc(a)} Schaden)` },
  tornado: { n: 'Tornado', el: 'Luft', ic: 'tornado', v: [.9, 1.5, 2.3], w: [12, 10, 8], d: (a, b) => `Alle ${b} s: Tornado zieht Gegner an (${pc(a)} Schaden/s)` },
  wirbel: { n: 'Wirbel', el: 'Luft', ic: 'wirbel', v: [1.2, 2.0, 3.0], w: [100, 125, 150], d: (a, b) => `Rollenende: Wirbel zieht Gegner heran (${pc(a)} Schaden)` },
  wald: { n: 'Waldboden', el: 'Erde', ic: 'wurzel', v: [.012, .02, .03], d: a => `Feldkarte: Du regenerierst ${pc(a)} Leben pro Sekunde` },
  schlamm: { n: 'Schlammfeld', el: 'Wasser', ic: 'welle', v: [.15, .22, .3], d: a => `Feldkarte: Alle Gegner sind ${pc(a)} langsamer` },
  lava: { n: 'Lavaboden', el: 'Feuer', ic: 'flammenspur', v: [.3, .45, .65], d: a => `Feldkarte: Alle Gegner erleiden ${pc(a)} Feuerschaden pro Sekunde` }
};
const CARD_IDS = Object.keys(CARDS);

/* ============================================================
   Sonderkarten: Q und F sind freie Slots (12 allgemeine Karten),
   E ist fest die Hero-Karte. v/w = Wert für Stufe 1 und 2.
   ============================================================ */
const SPECIALS = {
  // --- allgemeine Sonderkarten ---
  feuerball: { n: 'Feuerball', el: 'Feuer', ic: 'flamme', cd: 6, gen: 1, v: [4.7, 7.0], w: [90, 110], d: (a, b) => `Feuerball: ${pc(a)} Schaden, Radius ${b}, entzündet` },
  heilquelle: { n: 'Heilquelle', el: 'Wasser', ic: 'herz', cd: 12, gen: 1, v: [0.28, 0.42], w: [0, 0], d: a => `Heilt sofort ${pc(a)} deines Lebens` },
  schildwall: { n: 'Schildwall', el: 'Erde', ic: 'schild', cd: 14, gen: 1, v: [3, 4.5], w: [0.2, 0.2], d: (a, b) => `${f1(a)} s lang nur ${pc(b)} Schaden erleiden` },
  frost: { n: 'Frost', el: 'Eis', ic: 'eiskristall', cd: 10, gen: 1, v: [2.4, 3.6], w: [0, 1.2], d: (a, b) => `Frostwelle (Radius 190): ${pc(a)} Schaden, verlangsamt` + (b ? `, betäubt ${f1(b)} s` : '') },
  druckwelle: { n: 'Druckwelle', el: 'Neutral', ic: 'horn', cd: 9, gen: 1, v: [0.7, 1.0], w: [0, 1], d: (a, b) => `Druckwelle ${b ? 'rundum' : 'nach vorn'}: ${pc(a)} Schaden, wirft Gegner zurück` },
  stromstoss: { n: 'Stromstoß', el: 'Blitz', ic: 'blitz', cd: 9, gen: 1, v: [3.4, 5.1], w: [280, 380], d: (a, b) => `Blitzwelle bis Radius ${b}: ${pc(a)} Schaden` },
  barrikade: { n: 'Barrikade', el: 'Erde', ic: 'fels', cd: 6, gen: 1, v: [3, 5], w: [10, 12], d: (a, b) => `${a} Felssäulen vor dir, halten ${b} s` },
  blutsauger: { n: 'Blutsauger', el: 'Neutral', ic: 'verfall', cd: 18, gen: 1, v: [0.3, 0.45], w: [5, 8], d: (a, b) => `${b} s lang ${pc(a)} Lebensraub auf allen Schaden` },
  goettertempo: { n: 'Göttertempo', el: 'Blitz', ic: 'tempo', cd: 8, gen: 1, v: [2.8, 4.2], w: [1, 2], d: (a, b) => `Blitzsprung nach vorn (${pc(a)} Schaden entlang des Wegs), ${b} Ladung${b > 1 ? 'en' : ''}` },
  rasant: { n: 'Rasant', el: 'Feuer', ic: 'flammenspur', cd: 16, gen: 1, v: [1.2, 1.2], w: [4, 5.5], d: (a, b) => `${f1(b)} s lang +${pc(a)} Angriffstempo` },
  eiskette: { n: 'Eiskette', el: 'Eis', ic: 'kette', cd: 14, gen: 1, v: [4, 6], w: [220, 260], d: (a, b) => `${a} s lang Eisbarriere (Radius ${b}): bremst Gegner, fängt Geschosse ab` },
  strudel: { n: 'Strudel', el: 'Luft', ic: 'wirbel', cd: 12, gen: 1, v: [110, 150], w: [3, 3.5], d: (a, b) => `Strudel am Ziel (Radius ${a}), zieht Gegner ${f1(b)} s lang zusammen` },
  // --- Hero-Sonderkarten (fest auf E) ---
  luftstoss: { n: 'Luftstoß', el: 'Luft', ic: 'wirbel', cd: 12, hero: 'Sylra', v: [1.4, 2.1], w: [900, 1500], d: a => `Starker Windstoß nach vorn: ${pc(a)} Schaden, schleudert Gegner weit weg` },
  wutentbrannt: { n: 'Wutentbrannt', el: 'Feuer', ic: 'flamme', cd: 18, hero: 'Kael', v: [1.75, 2.6], w: [125, 170], d: (a, b) => `5 s lang Flammenring um dich (Radius ${b}): ${pc(a)} Schaden pro Sekunde` },
  erdbeben: { n: 'Erdbeben', el: 'Erde', ic: 'fels', cd: 16, hero: 'Brom', v: [2.8, 4.2], w: [210, 260], d: (a, b) => `Nach 0,5 s bebt die Erde (Radius ${b}): ${pc(a)} Schaden, betäubt 1,5 s` },
  schockdart: { n: 'Schockdart', el: 'Blitz', ic: 'blitz', cd: 10, hero: 'Nyx', v: [1.1, 1.65], w: [2, 3], d: (a, b) => `Dart: ${pc(a)} Schaden, betäubt ${b} s` },
  blizzard: { n: 'Blizzard', el: 'Eis', ic: 'eiskristall', cd: 16, hero: 'Nova', v: [1.0, 1.5], w: [0.8, 1.2], d: (a, b) => `Eissturm über den ganzen Raum: ${pc(a)} Schaden, betäubt ${f1(b)} s, bremst Tempo und Angriff um 40%` },
  waldstrafe: { n: 'Waldstrafe', el: 'Erde', ic: 'wurzel', cd: 14, hero: 'Root', v: [2.2, 3.3], w: [0.3, 0.45], d: (a, b) => `Wurzelwelle: ${pc(a)} Schaden, du heilst ${pc(b)} des Schadens` },
  verfall: { n: 'Verfall', el: 'Neutral', ic: 'verfall', cd: 20, hero: 'Nero', v: [1.6, 2.2], w: [0.45, 0.6], d: (a, b) => `Opfert alle Seelen für einen Schattenlaser (je Seele mehr Schaden und Dauer)` },
  entladung: { n: 'Entladung', el: 'Neutral', ic: 'entladung', cd: 18, hero: 'Jelly', v: [3.0, 4.5], w: [190, 230], d: (a, b) => `Explosion in deinem Element (Radius ${b}): ${pc(a)} Schaden. Danach wählst du ein neues Element` },
  axtbeben: { n: 'Axtbeben', el: 'Feuer', ic: 'hammer', cd: 15, hero: 'Mael', v: [2.6, 3.9], w: [280, 340], d: (a, b) => `Axt in den Boden (Radius ${b}): ${pc(a)} Schaden, zerstört Felssäulen, betäubt 1,5 s` },
  ruf: { n: 'Ruf des Meeres', el: 'Wasser', ic: 'welle', cd: 18, hero: 'Merana', v: [2, 3], w: [0.15, 0.25], d: (a, b) => `Ruft ${a} Quallen. 10 s lang +${pc(b)} Qualle-Schaden` },
  tornado: { n: 'Wachsender Tornado', el: 'Luft', ic: 'tornado', cd: 20, hero: 'Varo', v: [3.2, 4.8], w: [120, 150], d: (a, b) => `Tornado wächst bis Radius ${b}, zieht Gegner mit: ${pc(a)} Schaden, betäubt` },
  wind: { n: 'Eins mit dem Wind', el: 'Luft', ic: 'wirbel', cd: 19, hero: 'Hedi', v: [4, 5.5], w: [3, 3], d: (a, b) => `${f1(a)} s lang unverwundbar, Treffer sind Krits (x${b})` },
  blitzleiter: { n: 'Blitzleiter', el: 'Blitz', ic: 'blitz', cd: 18, hero: 'Raika', v: [3, 4], w: [170, 220], d: (a, b) => `${a} Blitzstäbe bilden ein Feld (Radius ${b}): Gegner -30% Tempo, du +30% Angriffstempo` },
  muddy: { n: 'Muddy', el: 'Erde', ic: 'fels', cd: 25, hero: 'Koro', v: [1, 2], w: [0, 1], d: (a, b) => `Ruft Muddy, den Golem. ${a > 1 ? 'Stärker, betäubt Gegner beim Erscheinen' : 'Kämpft, bis er fällt'}` },
  allin: { n: 'All-In', el: 'Neutral', ic: 'karten', cd: 28, hero: 'Dealer', v: [2, 3], w: [14, 16], d: (a, b) => `${b} s lang ${a} zufällige Karten auf Stufe 2` },
  kiel: { n: 'Kiel holen', el: 'Wasser', ic: 'kette', cd: 20, hero: 'Kenta', v: [2.5, 3.5], w: [1.4, 2.0], d: (a, b) => `Anker packt den nächsten Gegner, zieht ihn heran und hält ihn ${f1(a)} s fest (${pc(b)} Schaden)` }
};
const SPECIAL_IDS = Object.keys(SPECIALS).filter(k => SPECIALS[k].gen);
function spv(id, lv, k) { const s = SPECIALS[id]; return (s[k || 'v'] || [0, 0])[Math.min(lv, 2) - 1]; }
function spText(id, lv) { const s = SPECIALS[id]; return s.d(spv(id, lv), spv(id, lv, 'w')); }

/* Sofortkarten: liegen als Beute herum und wirken beim Aufsammeln */
const INSTANT = [
  { id: 'impuls', n: 'Impuls', ic: 'wirbel', col: '#9ff0c8', d: 'Druckwelle schleudert alle Gegner weg' },
  { id: 'eispfeil', n: 'Eispfeil', ic: 'eispfeil', col: '#9fe6ff', d: 'Ein Ring aus Eispfeilen friert Gegner ein' },
  { id: 'blitzschlag', n: 'Blitzschlag', ic: 'blitz', col: '#ffdf3d', d: 'Fünf Blitze treffen zufällige Gegner' },
  { id: 'heiltrank', n: 'Heiltrank', ic: 'trank', col: '#6dff9a', d: 'Heilt 30% deines Lebens' },
  { id: 'lebenstrank', n: 'Lebenstrank', ic: 'herz', col: '#ff6a8a', d: '+8 Max-Leben für diesen Lauf' },
  { id: 'lebensring', n: 'Lebensring', ic: 'ring', col: '#ffd24a', d: '8 s lang Heilring: 3% Leben pro Sekunde' },
  { id: 'verwurzeln', n: 'Verwurzeln', ic: 'wurzel', col: '#b98f55', d: 'Alle Gegner im Raum 2,5 s verwurzelt' },
  { id: 'ueberhitzung', n: 'Überhitzung', ic: 'flammenspur', col: '#ff7a33', d: '8 s lang +40% Angriffstempo' }
];


/* Set-Boni: Zählt Karten eines Elements (+ der Held selbst zählt als Karte seines Elements) */
const SETS = {
  Feuer: [[2, '+15% Schaden gegen brennende Gegner'], [4, 'Brennende Gegner explodieren beim Tod']],
  Wasser: [[2, '+25% Heilung'], [4, 'Nasse Gegner erleiden +30% Schaden']],
  Eis: [[2, '+10 Rüstung'], [4, 'Verlangsamte Gegner erleiden +25% Schaden']],
  Blitz: [[2, '+12% Angriffstempo'], [4, 'Kettensprünge +1, Krits verkürzen Sonderkarten-Abklingzeiten']],
  Erde: [[2, '+15% Max-Leben'], [4, 'Rollen gibt 1,5 s lang 60 Schild']],
  Luft: [[2, '+10% Lauftempo'], [4, '+1 Rollladung, Rollen erzeugt Windstoß']],
  Neutral: [[2, '+10% Gold'], [4, '+1 Kartenwahl bei Angeboten']]
};

/* Biome */
const BIOMES = [
  { id: 'grotte', n: 'Wurzelgrotte', el: 'Erde', haz: 'thorn', c1: '#1d2a17', c2: '#26371d', wall: '#3b2c16', line: '#2f4423', acc: '#8bbd4e', boss: 'urwurzel',
    pool: [['krabbler', 0, 5], ['dorn', 0, 3], ['spore', 0, 2], ['moos', 1, 2.5], ['ranke', 1, 2]] },
  { id: 'flut', n: 'Flutkeller', el: 'Wasser', haz: 'water', c1: '#0c1f33', c2: '#12304d', wall: '#1d3a5c', line: '#17405f', acc: '#3d9bff', boss: 'gallertkoenig',
    pool: [['tropf', 0, 4], ['qualle', 0, 3], ['funken', 0, 2.5], ['krabbe', 1, 2.5], ['strudel', 1, 2], ['muschel', 2, 1.5]] },
  { id: 'frost', n: 'Frostkluft', el: 'Eis', haz: 'ice', c1: '#10263a', c2: '#193650', wall: '#2c5470', line: '#2a5b7a', acc: '#9fe6ff', boss: 'boreas',
    pool: [['wolf', 0, 4], ['eisschuetze', 0, 2.5], ['windgeist', 0, 2], ['wichtel', 0, 2], ['golem', 1, 2.5], ['hexe', 1, 2.2], ['spiegel', 2, 1.5]] },
  { id: 'glut', n: 'Aschenthron', el: 'Feuer', haz: 'lava', c1: '#1f0f12', c2: '#2c1318', wall: '#4a2420', line: '#5a2a20', acc: '#ff7a33', boss: 'umbra',
    pool: [['imp', 0, 4], ['verfallsschuetze', 0, 2.5], ['schattenklinge', 0, 2.5], ['funken', 0, 1.5], ['lavabrocken', 1, 2.5], ['aschemagier', 1, 2.2], ['windgeist', 1, 1.5], ['golem', 2, 1.2]] }
];
const SCALE = { hp: [1.2, 2.1, 3.1, 4.25], dmg: [1.3, 1.82, 2.45, 3.1], step: 0.08 };

/* Gegner. ai: chase | charge | shoot | caster | bomb | turret | summon | blink */
const EN = {
  krabbler: { n: 'Wurzelkrabbler', el: 'Erde', hp: 22, spd: 112, r: 12, dmg: 8, ai: 'chase', cost: 1, gold: 3, shape: 'bug', wind: .32, rng: 20 },
  moos: { n: 'Moosbrocken', el: 'Erde', hp: 85, spd: 52, r: 20, dmg: 15, ai: 'charge', cost: 3, gold: 8, shape: 'golem', wind: .75, cdash: .5, dspd: 520, mass: .5 },
  dorn: { n: 'Dornenschütze', el: 'Erde', hp: 28, spd: 72, r: 13, dmg: 8, ai: 'shoot', cost: 1.5, gold: 4, shape: 'archer', range: 330, rate: 1.9, bspd: 300, pat: 'single' },
  spore: { n: 'Sporenträger', el: 'Erde', hp: 18, spd: 120, r: 13, dmg: 16, ai: 'bomb', cost: 1, gold: 3, shape: 'bomb', fuse: .8, br: 75 },
  ranke: { n: 'Rankenmagierin', el: 'Erde', hp: 34, spd: 58, r: 14, dmg: 11, ai: 'caster', cost: 2, gold: 5, shape: 'mage', range: 380, rate: 2.6, spell: 'circle', sr: 62, delay: .9, fx: 'root' },
  tropf: { n: 'Tropfling', el: 'Wasser', hp: 30, spd: 92, r: 15, dmg: 9, ai: 'chase', cost: 1.5, gold: 3, shape: 'blob', wind: .35, rng: 22, split: 'tropfklein' },
  tropfklein: { n: 'Tropfen', el: 'Wasser', hp: 11, spd: 120, r: 9, dmg: 6, ai: 'chase', cost: 0, gold: 1, shape: 'blob', wind: .3, rng: 16, noelite: true },
  krabbe: { n: 'Krabbenschläger', el: 'Wasser', hp: 75, spd: 80, r: 19, dmg: 16, ai: 'chase', cost: 2.5, gold: 7, shape: 'crab', wind: .5, rng: 34, mass: .6 },
  qualle: { n: 'Quallenschütze', el: 'Wasser', hp: 34, spd: 60, r: 14, dmg: 8, ai: 'shoot', cost: 2, gold: 5, shape: 'jelly', range: 300, rate: 2.2, bspd: 240, pat: 'fan3', fly: true },
  strudel: { n: 'Strudelgeist', el: 'Wasser', hp: 40, spd: 60, r: 15, dmg: 12, ai: 'caster', cost: 2, gold: 5, shape: 'ghost', range: 360, rate: 2.8, spell: 'circle3', sr: 55, delay: .85, fly: true },
  muschel: { n: 'Muschelwächter', el: 'Wasser', hp: 60, spd: 0, r: 17, dmg: 7, ai: 'turret', cost: 2.5, gold: 6, shape: 'shell', rate: 2.8, bspd: 210, pat: 'ring8', mass: 0 },
  funken: { n: 'Funkenkäfer', el: 'Blitz', hp: 26, spd: 150, r: 11, dmg: 9, ai: 'chase', cost: 1.5, gold: 4, shape: 'bug', wind: .28, rng: 18, zap: true },
  wolf: { n: 'Frostwolf', el: 'Eis', hp: 38, spd: 150, r: 14, dmg: 10, ai: 'chase', cost: 1.5, gold: 4, shape: 'wolf', wind: .3, rng: 22, lunge: true },
  golem: { n: 'Eisgolem', el: 'Eis', hp: 135, spd: 46, r: 23, dmg: 18, ai: 'charge', cost: 3.5, gold: 9, shape: 'golem', wind: .9, cdash: .45, dspd: 480, mass: .3, slam: true },
  hexe: { n: 'Schneehexe', el: 'Eis', hp: 48, spd: 56, r: 14, dmg: 13, ai: 'caster', cost: 2.5, gold: 6, shape: 'mage', range: 400, rate: 3.0, spell: 'lines', delay: .9, fx: 'chill' },
  eisschuetze: { n: 'Eispfeil-Schütze', el: 'Eis', hp: 34, spd: 64, r: 13, dmg: 15, ai: 'shoot', cost: 2, gold: 5, shape: 'archer', range: 430, rate: 3.0, bspd: 760, pat: 'sniper' },
  wichtel: { n: 'Eiswichtel', el: 'Eis', hp: 14, spd: 135, r: 10, dmg: 7, ai: 'chase', cost: 0.6, gold: 1, shape: 'imp', wind: .3, rng: 16 },
  spiegel: { n: 'Kristallspiegel', el: 'Eis', hp: 70, spd: 0, r: 18, dmg: 0, ai: 'summon', cost: 3, gold: 8, shape: 'crystal', kind: 'wichtel', max: 4, rate: 5, mass: 0 },
  windgeist: { n: 'Windgeist', el: 'Luft', hp: 36, spd: 95, r: 13, dmg: 9, ai: 'shoot', cost: 2, gold: 5, shape: 'ghost', range: 320, rate: 2.0, bspd: 330, pat: 'fan3', fly: true, blinkAway: true },
  imp: { n: 'Glutimp', el: 'Feuer', hp: 34, spd: 132, r: 12, dmg: 11, ai: 'chase', cost: 1.5, gold: 4, shape: 'imp', wind: .3, rng: 20, trail: true },
  lavabrocken: { n: 'Lavabrocken', el: 'Feuer', hp: 150, spd: 55, r: 22, dmg: 20, ai: 'charge', cost: 3.5, gold: 10, shape: 'golem', wind: .8, cdash: .5, dspd: 520, mass: .3, trail: true },
  aschemagier: { n: 'Aschemagier', el: 'Feuer', hp: 52, spd: 54, r: 14, dmg: 14, ai: 'caster', cost: 2.5, gold: 6, shape: 'mage', range: 400, rate: 3.2, spell: 'meteor', sr: 60, delay: 1.0 },
  schattenklinge: { n: 'Schattenklinge', el: 'Neutral', hp: 42, spd: 140, r: 13, dmg: 13, ai: 'blink', cost: 2.5, gold: 6, shape: 'ghost', wind: .4, rng: 24 },
  verfallsschuetze: { n: 'Verfallsschütze', el: 'Neutral', hp: 40, spd: 66, r: 13, dmg: 8, ai: 'shoot', cost: 2, gold: 5, shape: 'archer', range: 340, rate: 2.2, bspd: 260, pat: 'fan3', fx: 'decay' },
  nerosch: { n: 'Nero-Schatten', el: 'Neutral', hp: 60, spd: 150, r: 14, dmg: 12, ai: 'blink', cost: 0, gold: 0, shape: 'ghost', wind: .4, rng: 24, noelite: true, summoned: true }
};

/* Elite-Affixe */
const AFFIX = [
  { id: 'schnell', n: 'Rasender', d: 'Bewegt sich 40% schneller' },
  { id: 'regen', n: 'Regenerierender', d: 'Heilt sich langsam' },
  { id: 'schild', n: 'Gepanzerter', d: 'Hat ein Schild' },
  { id: 'explosiv', n: 'Explosiver', d: 'Explodiert beim Tod' },
  { id: 'vampir', n: 'Blutsaugender', d: 'Heilt sich bei Treffern' },
  { id: 'aura', n: 'Elementarer', d: 'Sendet regelmäßig Elementarwellen aus' }
];

/* Bosse */
const BOSSES = {
  urwurzel: { n: 'Urwurzel, das Herz der Grotte', t: 'Wurzelhüter der Grotte', el: 'Erde', hp: 2250, r: 46, spd: 46, dmg: 16, col: '#5a7a2e', col2: '#8bbd4e', phases: 2 },
  gallertkoenig: { n: 'Der Gallertkönig', t: 'Herrscher der Flutkeller', el: 'Wasser', hp: 3200, r: 58, spd: 52, dmg: 16, col: '#3d9bff', col2: '#a8dcff', phases: 2 },
  boreas: { n: 'Boreas, der Froststurm', t: 'Sturmfürst der Frostkluft', el: 'Eis', hp: 3600, r: 36, spd: 80, dmg: 15, col: '#7ccfe8', col2: '#e6fbff', phases: 2, fly: true },
  umbra: { n: 'Umbra, die Schattenkönigin', t: 'Herrin des Aschenthrons', el: 'Neutral', hp: 4700, r: 34, spd: 90, dmg: 16, col: '#3a2a5e', col2: '#a56bff', phases: 3, fly: true }
};

/* Meta-Fortschritt (Seelenschmiede) */
const META = [
  { id: 'vit', n: 'Vitalität', d: '+6 Max-Leben pro Stufe', max: 10, cost: l => 20 + l * 12 },
  { id: 'kraft', n: 'Kraft', d: '+3% Schaden pro Stufe', max: 10, cost: l => 25 + l * 14 },
  { id: 'eile', n: 'Eile', d: '+1,5% Lauftempo pro Stufe', max: 6, cost: l => 20 + l * 12 },
  { id: 'wohl', n: 'Wohlstand', d: '+20 Startgold und +6% Gold pro Stufe', max: 5, cost: l => 30 + l * 18 },
  { id: 'wissen', n: 'Gelehrsamkeit', d: '+1 Neuwurf bei Kartenangeboten pro Stufe', max: 3, cost: l => 60 + l * 50 },
  { id: 'chance', n: 'Zweite Chance', d: 'Wiederbelebung mit 40% Leben pro Stufe (einmal je Run)', max: 2, cost: l => 120 + l * 120 },
  { id: 'taschen', n: 'Taschen', d: '+1 Kartenplatz pro Stufe', max: 2, cost: l => 150 + l * 150 },
  { id: 'traenke', n: 'Apotheke', d: '+1 Starttrank pro Stufe', max: 2, cost: l => 50 + l * 60 }
];

/* Pakte am Altar */
const PACTS = [
  { id: 'blut', n: 'Blutpakt', up: '+35% Schaden', down: '-25% Max-Leben' },
  { id: 'glas', n: 'Glasklinge', up: '+25% Krit-Chance', down: 'Erlittener Schaden +25%' },
  { id: 'hexe', n: 'Hexenhandel', up: 'Zufällige Karte auf Stufe 3', down: 'Gegner haben +15% Leben' },
  { id: 'rausch', n: 'Rausch', up: '+30% Angriffstempo', down: '-12% Lauftempo' },
  { id: 'geiz', n: 'Geizhals', up: '+120 Gold sofort', down: 'Preise +25%' },
  { id: 'opfer', n: 'Dunkles Opfer', up: 'Zufällige Karte +1 Stufe', down: 'Verliere 30% aktuelles Leben' },
  { id: 'elem', n: 'Elementar-Segen', up: '+35% Elementarschaden', down: 'Rüstung -20%' },
  { id: 'stein', n: 'Steinernes Herz', up: '+40% Max-Leben', down: '-15% Schaden' }
];
