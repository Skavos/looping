import { Track } from './track.js';
import { GRAVITY } from './bikes.js';

export const WORLDS = [
  { id: 'canyon', name: 'Canyon' },
  { id: 'dschungel', name: 'Dschungel' },
  { id: 'antarktis', name: 'Antarktis' },
  { id: 'hoehle', name: 'Höhle' },
  { id: 'all', name: 'Weltall', gravity: 0.6 },
  { id: 'zimmer', name: 'Kinderzimmer' },
  { id: 'kueche', name: 'Küche' },
  { id: 'nacht', name: 'Licht aus' },
];

const T = h => new Track(h);

// Eight worlds, five tracks each. Heights are metres in toy scale, one bike is about two long.
export const LEVELS = [
  { world: 0, name: 'Anrollen', build: () => T(4).straight(10).waves(3, 9, 1).slope(2.4, 20).straight(5)
      .kick(12, 7).gap(3.5, -1).straight(10).waves(2, 9, 0.9).slope(-3, 20).straight(7).slope(2, 16).straight(5)
      .kick(12, 7).gap(4, -1).straight(9).waves(2, 10, 1.3).straight(3).finish() },
  { world: 0, name: 'Erster Looping', build: () => T(5).straight(12).slope(-2.4, 25).straight(5).loop(2.7).straight(9)
      .waves(3, 6, 0.9).slope(3, 28).straight(3).slope(-3, 28).straight(4).loop(3).straight(8)
      .kick(22, 7).gap(7, 0).straight(9).loop(3.4).straight(8).finish() },
  { world: 0, name: 'Serpentinen', build: () => T(4).straight(9).slope(2.6, 24).straight(3).slope(-2, 24).straight(3).slope(3.6, 32).straight(4).slope(-3.4, 32).straight(4)
      .kick(22, 7).gap(7, 0.4).straight(8).waves(2, 9, 2).straight(3).loop(3.2).straight(7).slope(3, 34).straight(2.5).to(-26, 6).straight(3).to(0, 7).straight(7).finish() },
  { world: 0, name: 'Weitsprung', build: () => T(7).straight(10).slope(-4, 32, 6).straight(3).kick(30, 7).gap(10, 0.5).straight(4).slope(-1.6, 24)
      .straight(6).boost(3).kick(26, 8).gap(16, -0.6, -14).straight(3).to(0, 8).straight(8).waves(2, 7, 1).straight(5)
      .kick(28, 7).gap(9, 0.6).straight(7).boost(3).kick(32, 9).gap(21, -1, -18).straight(4).to(0, 8).straight(6).finish() },
  { world: 0, name: 'Doppelt', build: () => T(8).straight(9).slope(-4.5, 34, 6).straight(3).loop(2.8).straight(8).loop(3.3).straight(7)
      .kick(28, 7).gap(8, 0.6).straight(8).slope(3, 30).straight(3).to(-30, 5).straight(5).to(0, 7).straight(3).loop(3).straight(9).loop(2.4).straight(6)
      .kick(24, 7).gap(7, 0).straight(8).finish() },
  { world: 1, name: 'Lichtung', build: () => T(4).straight(9).waves(3, 10, 1.8).straight(4).slope(2.4, 22, 8).straight(4).waves(2, 12, 2.6).straight(3)
      .kick(20, 8).gap(6, -0.4).straight(8).slope(-2, 18, 8).waves(3, 7, 1.1).straight(5).finish() },
  { world: 1, name: 'Wurzelpfad', build: () => T(5).straight(9).waves(6, 3.6, 0.45).straight(4).slope(2.6, 30, 6).straight(3).to(-24, 7).straight(3).to(0, 8).straight(3).waves(4, 4.4, 0.8).straight(4)
      .kick(24, 7).gap(7.5, 0).straight(8).waves(2, 9, 2.2).slope(2, 26).straight(6).finish() },
  { world: 1, name: 'Flusssprung', build: () => T(4).straight(11).kick(20, 7).gap(7, 0).straight(9).kick(24, 7).gap(8.5, 0.2).straight(9).slope(3, 30, 6).straight(4).to(-30, 7).straight(4).to(22, 8).straight(0.4)
      .gap(9.5, 0, -10).straight(3).to(0, 8).straight(8).kick(26, 7).gap(9, 0).straight(8).finish() },
  { world: 1, name: 'Steilhang', build: () => T(4).straight(11).slope(4.6, 44, 6).straight(4).slope(3.6, 50, 5).straight(5).to(-42, 6).straight(5).to(0, 8).straight(3).slope(4, 46, 6).straight(5)
      .kick(14, 8).gap(8, -3, -22).straight(4).to(0, 8).straight(5).waves(2, 8, 1.8).straight(4).finish() },
  { world: 1, name: 'Wasserfall', build: () => T(12).straight(9).to(-40, 7).straight(6).to(24, 9).straight(0.5).gap(13, 1, -14).straight(3).to(0, 8).straight(6).slope(4, 42, 6).straight(3).to(-48, 6).straight(5).to(0, 7).straight(3)
      .loop(3.8).straight(8).kick(30, 7).gap(10, 0.4, -10).straight(3).to(0, 8).waves(2, 9, 2.2).straight(5).finish() },
  { world: 2, name: 'Eisschollen', build: () => T(5).straight(11).gap(2.6, -0.3).straight(6).gap(2.8, -0.3).straight(6).gap(3, 0).straight(8).waves(2, 9, 1.6).straight(3).kick(20, 7).gap(6.5, 0).straight(7).gap(3, -0.4).straight(5).gap(3.2, -0.4).straight(8).finish() },
  { world: 2, name: 'Gletscher', build: () => T(12).straight(9).to(-26, 8).straight(7).to(0, 9).straight(5).to(-30, 8).straight(5).to(16, 9).straight(1).gap(9, -0.4, -12).straight(3).to(0, 8).straight(7).waves(3, 8, 1.4).straight(3).slope(2.4, 26).straight(6).finish() },
  { world: 2, name: 'Eisbogen', build: () => T(8).straight(9).slope(-4, 32, 7).straight(3).loop(3.8).straight(9).waves(2, 10, 2.4).straight(4).loop(3).straight(8).kick(26, 7).gap(9, 0.3).straight(8).finish() },
  { world: 2, name: 'Schneewehen', build: () => T(4).straight(10).waves(5, 6, 1.3).straight(3).kick(24, 7).gap(8, 0.2).straight(6).waves(4, 7.5, 1.7).straight(5).boost(4).kick(28, 8).gap(16.5, 0, -14).straight(3).to(0, 8).straight(7).finish() },
  { world: 2, name: 'Packeis', build: () => T(5).straight(10).slope(3, 38, 5).straight(3).gap(3.4, -1).straight(5).gap(3.6, -1).straight(8).kick(28, 7).gap(10, 0.8).straight(8).loop(3.4).straight(8).kick(18, 7, 0.2).gap(6, 0.4).straight(5).kick(18, 7, 0.2).gap(6, 0.4).straight(8).slope(-3, 34).straight(3).loop(2.6).straight(7).finish() },
  { world: 3, name: 'Einstieg', build: () => T(10).straight(9).slope(-3, 28, 7).straight(4).slope(-3, 32, 7).straight(4).waves(2, 8, 1.4).straight(3).kick(20, 7).gap(7, -0.4).straight(8).loop(3).straight(8).finish() },
  { world: 3, name: 'Tropfstein', build: () => T(5).straight(10).waves(3, 5, 0.9).straight(4).slope(2.6, 36, 5).straight(3).slope(-3, 38, 6).straight(4).kick(24, 7).gap(8.5, 0).straight(7).waves(5, 3, 0.4).straight(4).slope(2, 30).straight(3).gap(3.4, -1).straight(7).finish() },
  { world: 3, name: 'Lorenbahn', build: () => T(12).straight(8).to(-38, 7).straight(5).to(0, 7).straight(3).to(28, 7).straight(2).to(-34, 7).straight(5).to(0, 7).straight(3).loop(3.6).straight(8).to(26, 7).straight(2).to(-30, 7).straight(4).to(0, 7).straight(4).kick(24, 7).gap(8, 0).straight(8).finish() },
  { world: 3, name: 'Lavasee', build: () => T(6).straight(11).kick(24, 7).gap(9, 0.4).straight(8).kick(26, 7).gap(10, 0.4).straight(8).boost(3).kick(30, 8).gap(20, 0.6, -16).straight(3).to(0, 8).straight(8).kick(22, 7).gap(7, 0.6).straight(4).gap(3.4, -1).straight(8).finish() },
  { world: 3, name: 'Kristallgrotte', build: () => T(10).straight(8).slope(-5, 38, 7).straight(3).loop(4).straight(8).slope(3.4, 44, 5).straight(4).to(-40, 6).straight(4).to(0, 7).straight(3).loop(3).straight(8).kick(28, 7).gap(10, 0.6).straight(8).seesaw(6).straight(6).loop(2.6).straight(7).finish() },
  { world: 4, name: 'Mondspaziergang', build: () => T(4).straight(11).waves(2, 11, 1.4).straight(10).kick(18, 8).gap(11, 0.4).straight(9).kick(20, 8).gap(13, 0.4).straight(9).slope(3, 30, 6).straight(4).slope(-3, 26, 7).straight(6).finish() },
  { world: 4, name: 'Schwerelos', build: () => T(6).straight(11).kick(28, 8).gap(20, 1, -12).straight(4).to(0, 9).straight(9).loop(4.6).straight(9).kick(32, 8).gap(22, 1.4, -14).straight(4).to(0, 9).straight(8).finish() },
  { world: 4, name: 'Asteroiden', build: () => T(6).straight(11).kick(14, 8, 0.2).gap(9, 0.6).straight(6).kick(14, 8, 0.2).gap(9, 0.6).straight(6).kick(16, 8, 0.2).gap(8, 0.4).straight(6).gap(5, -1.6).straight(6).gap(5, -1.6).straight(9)
      .kick(24, 8).gap(16, 1, -8).straight(4).to(0, 9).straight(8).finish() },
  { world: 4, name: 'Umlaufbahn', build: () => T(8).straight(9).slope(-4, 30, 7).boost(3).loop(6).straight(15).loop(4.6).straight(9).kick(30, 8).gap(21, 1, -14).straight(4).to(0, 9).straight(6).loop(3.6).straight(8).finish() },
  { world: 4, name: 'Raketenstart', build: () => T(5).straight(9).boost(3).to(70, 8).straight(6).to(0, 5).straight(6).to(-50, 6).straight(6).to(0, 8).boost(3).kick(38, 9).gap(38, 1, -24).straight(6).to(0, 9).straight(8)
      .loop(5).straight(8).finish() },
  { world: 5, name: 'Bauklötze', build: () => T(3.5).straight(10).bricks(1, 3).straight(6).slope(2.5, 25).straight(4).bricks(2, 3).straight(6)
      .kick(24, 7).gap(6, -0.5).straight(9).bricks(1, 5).slope(-2.5, 20).straight(3).waves(2, 8, 1.4).bricks(2, 3).straight(9)
      .kick(24, 7).gap(6.5, 0).straight(8).loop(3).straight(7).bricks(4, 2).straight(6).bricks(1, 6, 0.6).straight(3).finish() },
  { world: 5, name: 'Kugelbahn', build: () => T(12).straight(9).to(-30, 6).straight(4).to(0, 6).straight(3).to(-30, 6).straight(4).to(0, 6).straight(3).loop(3).straight(8).to(-26, 6).straight(5).to(0, 6).straight(3)
      .loop(2.6).straight(7).kick(20, 7).gap(6, -0.4).straight(8).bricks(2, 4).straight(4).finish() },
  { world: 5, name: 'Regalbretter', build: () => T(6).straight(10).gap(3, -0.6).straight(5).gap(3.2, -0.8).straight(7).slope(3, 34, 5).straight(4).gap(3.4, -1).straight(5).gap(3.6, -1).straight(7).kick(22, 7).gap(7, 1).straight(7)
      .seesaw(6).straight(6).gap(3.4, -1).straight(5).gap(3.6, -1.2).straight(8).finish() },
  { world: 5, name: 'Turmbau', build: () => T(4).straight(11).bricks(1, 6).straight(7).slope(3, 36, 5).straight(3).slope(3, 40, 5).straight(5).kick(16, 7).gap(6, -1.6).straight(8).bricks(2, 4).straight(8)
      .loop(3.2).straight(8).bricks(3, 3).straight(6).finish() },
  { world: 5, name: 'Kreisel', build: () => T(9).straight(8).slope(-4.6, 36, 6).straight(3).loop(3.4).straight(8).slope(2.6, 34).straight(3).slope(-3, 36).straight(3).loop(3).straight(8).kick(26, 7).gap(8.5, 0.4).straight(6)
      .boost(3).loop(4.4).straight(9).loop(2.6).straight(7).finish() },
  { world: 6, name: 'Wippe', build: () => T(4).straight(11).seesaw(7).straight(8).waves(2, 6, 1.2).straight(4).seesaw(6).straight(6)
      .kick(24, 7).gap(6, 0).straight(7).slope(2.6, 30).straight(4).seesaw(8).straight(6).slope(-2.6, 26).straight(4)
      .seesaw(5).straight(3).seesaw(5).straight(7).kick(24, 7).gap(7, 0.2).straight(8).finish() },
  { world: 6, name: 'Treppe', build: () => T(3).straight(10).slope(1.6, 35, 3).straight(3).slope(1.6, 38, 3).straight(3).slope(1.8, 42, 3).straight(4)
      .kick(12, 8).gap(5, -2).straight(6).gap(3.2, -1.2).straight(6).slope(3.4, 45, 4).straight(4).to(-38, 4).straight(4).to(0, 6).straight(6).loop(2.8).straight(8)
      .slope(2.2, 48, 3).straight(2.5).slope(2.2, 50, 3).straight(4).gap(3.4, -1.3).straight(4).gap(3.6, -1.4).straight(4).gap(3.8, -1.5).straight(8).finish() },
  { world: 6, name: 'Waschbrett', build: () => T(5).straight(9).waves(9, 2.6, 0.32).straight(4).slope(2.8, 32).straight(2).kick(20, 6).gap(6, 0.2).straight(5)
      .waves(6, 3.2, 0.45).straight(3).boost(3).loop(3.8).straight(7).waves(5, 4.4, 1.1).straight(5)
      .kick(26, 7).gap(8, 0).straight(5).waves(8, 2.2, 0.3).straight(3).slope(-3, 40, 5).straight(3).loop(2.8).straight(6).finish() },
  { world: 6, name: 'Schanze', build: () => T(11).straight(8).slope(-6.5, 40, 7).straight(2).kick(40, 8).gap(10, 1.6).straight(9)
      .to(-36, 6).straight(5).to(30, 8).straight(0.4).gap(11, 0.8, -18).straight(4).to(0, 9).straight(7).bricks(2, 4)
      .slope(3, 26, 5).straight(3).to(-30, 6).straight(5).to(0, 7).straight(4).kick(24, 7).gap(8, -0.6).straight(8).finish() },
  { world: 6, name: 'Dreierlooping', build: () => T(9).straight(8).slope(-5.6, 36, 6).straight(3).loop(3.6).straight(9).loop(3).straight(8.5).loop(2.5).straight(6)
      .slope(2, 25).kick(26, 6).gap(6.5, 0).straight(6).seesaw(7).straight(6).slope(3, 34).straight(3).slope(-4, 38, 6).straight(3).loop(4).straight(9)
      .kick(28, 7).gap(9, 0).straight(8).finish() },
  { world: 7, name: 'Nachtflug', build: () => T(8).straight(10).slope(-4, 30, 6).boost(3).kick(34, 9).gap(15, 0.6, -20).straight(4).to(0, 8).straight(8)
      .boost(3).kick(30, 8).gap(17, 0.4, -16).straight(3).to(0, 8).straight(7).loop(3.2).straight(6)
      .boost(3).kick(36, 9).gap(18, 0, -24).straight(5).to(0, 9).straight(7).finish() },
  { world: 7, name: 'Inseln', build: () => T(5).straight(10).kick(16, 7).gap(5, 0.4).straight(5).kick(18, 7, 0.2).gap(5.5, 0.5).straight(4.5).kick(18, 7, 0.2).gap(5.5, 0.4).straight(4.5)
      .kick(20, 7, 0.2).gap(6, 0.5).straight(4).gap(3.4, -1.6).straight(5).gap(3.4, -1.4).straight(8).loop(2.7).straight(6)
      .kick(22, 7).gap(7, 0.5).straight(3.4).gap(4, -1).straight(3.4).gap(4, -1).straight(3.4).gap(4, -1).straight(7).kick(24, 7).gap(7, 0).straight(7).finish() },
  { world: 7, name: 'Steilwand', build: () => T(4).straight(8).boost(3).to(62, 6).straight(3.4).to(0, 4).straight(4).to(-55, 4).straight(4).to(0, 6).straight(3).boost(3)
      .to(66, 6).straight(5).to(0, 4).straight(5).kick(10, 8).gap(8, -4.5, -28).straight(4).to(0, 8).straight(7)
      .boost(3).to(74, 6).straight(5).to(0, 4).straight(4).to(-62, 4).straight(6).to(0, 7).straight(3).loop(4).straight(7).finish() },
  { world: 7, name: 'Achterbahn', build: () => T(11).straight(8).to(-48, 6).straight(5).to(0, 8).straight(3).loop(4.2).straight(9).to(30, 7).straight(3).to(-30, 7).straight(3).to(0, 7)
      .straight(3).loop(3).straight(7).kick(30, 7).gap(10, 0.6, -14).straight(3).to(0, 8).waves(3, 7, 1.6).loop(2.6).straight(8)
      .slope(4, 48, 5).straight(3).to(-50, 5).straight(4).to(0, 7).straight(3).loop(3.6).straight(10).loop(2.4).straight(7).finish() },
  { world: 7, name: 'Finale', build: () => T(10).straight(8).slope(-5, 38, 7).boost(3).loop(4).straight(7).kick(34, 8).gap(11, 0.6, -14).straight(3).to(0, 8).straight(5).seesaw(7).straight(5)
      .bricks(2, 5).slope(3, 45, 4).straight(3).kick(20, 6).gap(5, -1).straight(7).gap(3.2, -1.2).straight(7).boost(3).loop(3.4).straight(7)
      .boost(3).kick(32, 8).gap(20, 0, -18).straight(4).to(0, 8).straight(6).bricks(3, 4).slope(-3, 40, 5).straight(3).loop(2.6).straight(9).loop(3.4).straight(7).finish() },
];

const cache = new Map();
export const gravityOf = world => GRAVITY * (WORLDS[world].gravity || 1);
export function trackOf(i) {
  if (!cache.has(i)) { const t = LEVELS[i].build(); t.gravity = gravityOf(LEVELS[i].world); cache.set(i, t); }
  return cache.get(i);
}
LEVELS.forEach((l, i) => { l.id = WORLDS[l.world].id + (i % 5 + 1); });

// ---- own tracks: a list of bricks, each [kind, size 0..2] ----
export const PIECES = [
  ['g', 'Gerade', (t, n) => t.straight([4, 8, 14][n])],
  ['h', 'Hoch', (t, n) => t.slope([1.6, 3, 5][n], [24, 34, 46][n], 5).straight(1)],
  ['r', 'Runter', (t, n) => t.slope(-[1.6, 3, 5][n], [24, 34, 46][n], 5).straight(1)],
  ['w', 'Hügel', (t, n) => t.waves(2, [6, 8, 10][n], [0.9, 1.5, 2.4][n])],
  ['b', 'Waschbrett', (t, n) => t.waves([4, 7, 10][n], 2.6, 0.34)],
  ['s', 'Sprung', (t, n) => t.straight(2).kick([18, 26, 32][n], 7).gap([5, 8, 11][n], 0, [0, -8, -14][n]).straight(3).to(0, 8).straight(3)],
  ['l', 'Looping', (t, n) => t.straight(3).loop([2.4, 3, 4][n]).straight([5, 5.5, 6.5][n])],
  ['t', 'Turbo', (t, n) => t.boost([2, 3, 5][n]).straight(1)],
  ['k', 'Klötze', (t, n) => t.bricks([1, 2, 3][n], [3, 3, 5][n])],
  ['p', 'Wippe', (t, n) => t.straight(1).seesaw([5, 7, 9][n]).straight(3)],
  ['x', 'Lücke', (t, n) => t.gap([2, 3.2, 4.4][n], [-0.4, -0.9, -1.4][n]).straight(3)],
];
const pieceMap = new Map(PIECES.map(p => [p[0], p]));

// A track must stay above the floor, so the start height follows from its lowest point.
export function buildOwn(pieces, world = 0) {
  const make = h => {
    const t = new Track(h), marks = [];
    t.straight(5);
    for (const [k, n] of pieces) { const x0 = t.x, y0 = t.y; pieceMap.get(k)[2](t, n); marks.push({ x0, y0, x1: t.x, y1: t.y }); }
    t.finish(); t.marks = marks; t.gravity = gravityOf(world);
    return t;
  };
  const probe = make(0);
  return make(Math.max(3, 2.6 - probe.low));
}
export const encode = m => `LOOP1-${m.world}-${m.pieces.map(([k, n]) => k + n).join('')}-${m.par ? Math.round(m.par * 10) : 0}`;
export function decode(text) {
  const m = /LOOP1-([0-7])-((?:[a-z][0-2]){1,120})-(\d{1,4})/.exec(text || '');
  if (!m) return null;
  const pieces = m[2].match(/../g).map(s => [s[0], +s[1]]);
  if (!pieces.every(([k]) => pieceMap.has(k))) return null;
  return { world: +m[1], pieces, par: +m[3] / 10 || 0 };
}
export const guessPar = track => Math.round((track.end.x / 11.8 + 1.2) * 10) / 10;
