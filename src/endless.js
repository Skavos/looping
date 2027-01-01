// The endless track. It is composed while riding: free ground made of overlapping waves, jumps, drops, pits and dark stretches.
// Every number is drawn fresh, passages come back changed, and what lies ahead is built far outside the picture.
import { Track } from './track.js';
import { WORLDS, gravityOf } from './levels.js';
import { GRAVITY } from './bikes.js';
import { FINDS } from './rare.js';
import { STEEP, HOME, reach, setPace, under } from './steep.js';
import { SKILL, HEARTS as ROADS, CLIMBS } from './skill.js';
import { PASS, HARDWAY } from './pass.js';
import { WILD } from './wild.js';
import { INVENT, hand } from './invent.js';
import { GRAND } from './grand.js';

const HEARTS = [...ROADS, ...Object.keys(HARDWAY)];

export const dice = seed => {
  const next = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { next, of: (a, b) => a + (b - a) * next(), int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: list => list[Math.floor(next() * list.length)], yes: (p = 0.5) => next() < p };
};
const ease = s => s * s * s * (s * (s * 6 - 15) + 10), TAU = Math.PI * 2;

// lays free ground; steeper than allowed is flattened, so whatever the dice say can be ridden
function ground(t, len, rise, steep = 1.05) {
  const edge = Math.min(0.2, 4 / len), f = s => rise(s) * ease(Math.min(1, Math.min(s, 1 - s) / edge)); let max = 0;
  for (let i = 0, n = Math.ceil(len * 3); i < n; i++) max = Math.max(max, Math.abs(f((i + 1) / n) - f(i / n)) * n / len);
  return { f, k: Math.min(1, steep / Math.max(0.01, max)) };
}
function land(t, len, dy, rise, steep) { const { f, k } = ground(t, len, rise, steep); return t.land(len, s => dy * ease(s) + f(s) * k); }

// A long flat piece is dull: after a landing the ground dips, swells or swings instead. What needs a level floor says so (still).
function roll(t, len) {
  const flat = Track.prototype.straight; if (len < 5.5 || t.calm || Math.abs(t.a) > 0.02) return flat.call(t, len);
  const D = t.dice, L = len - 0.6, k = D.int(0, 5), two = L > 15 ? 2 : 1, h = Math.min(3, L / two * D.of(0.12, 0.19)), n = Math.max(1, Math.round(L / D.of(5, 7.5))), low = L / n * D.of(0.12, 0.18), dy = D.yes(0.6) ? L * D.of(-0.16, 0) : 0, hump = q => Math.sin(Math.PI * q) ** 2;
  land(t, L, dy, [s => -h * hump(s * two), s => -h * hump(s ** 0.62), s => -h * hump(s ** 1.5), s => -h * Math.sin(TAU * s) * 0.8, s => low * hump(s * n), s => (s < 0.55 ? -h * hump(s / 0.55) : h * 0.6 * hump((s - 0.55) / 0.45))][k], 0.62); return flat.call(t, 0.6);
}

// Straight ground is dull to ride: what is left of it, flat or on a slope, gets little hills and hollows, and the further out the higher they are. The run-up to a jump, the place where one comes down and all that lies under something else stay as they are.
function hills(t, D, v) {
  if (t.ways.length || t.pegs.length || t.roofs.length || t.blocks.length) return;
  const head = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  for (const s of t.strips) for (let i = 1; i < s.length; i++) {
    const a = head(s[i - 1], s[i]); if (a > 0.7 || a < -0.85 || s[i].loop >= 0 || s[i].ice) continue; let j = i + 1; while (j < s.length && s[j].loop < 0 && !s[j].ice && Math.abs(head(s[j - 1], s[j]) - a) < 0.025) j++;
    const x0 = s[i - 1].x + 4, x1 = s[j - 1].x - (j === s.length || head(s[j - 1], s[Math.min(s.length - 1, j + 12)]) > a + 0.03 ? 9 : 4), len = x1 - x0, k = a > 0.3 ? 0.35 : a < -0.2 ? 0.75 : 1; // steep uphill they stay low: one must be able to start again there
    if (len > 6) { const n = Math.max(1, Math.round(len / D.of(6.5, 11))), w = len / n, all = Array.from({ length: n }, () => (D.yes(0.65) ? 1 : -0.8) * w * D.of(0.05 + v * 0.02, 0.09 + v * 0.07) * k); for (let q = i; q < j; q++) { const u = (s[q].x - x0) / w; if (u > 0 && u < n) s[q].y += all[Math.floor(u)] * Math.sin(Math.PI * u) ** 2; } }
    i = j - 1;
  }
}

// down an edge, between soft round bumpers. The field is loose enough that nothing gets stuck, and the last metres are free to come upright again.
function fall(D, deep, wide, field) {
  const pegs = []; for (let y = 0.5; y < deep - 3.4; y += 1.5) pegs.push([wide + D.of(-0.1, 0.1), -y, 0.72]); // a column of bumpers stops whoever flies too far
  if (field) for (let y = 3.2, odd = D.int(0, 1); y < deep - 5.2; y += D.of(2.9, 3.4), odd ^= 1) for (let x = 1.2 + odd * D.of(1.6, 2.2); x < wide - 3.2; x += D.of(3.9, 4.8)) if (D.yes(0.85)) pegs.push([x + D.of(-0.4, 0.4), -y + D.of(-0.35, 0.35), D.of(0.45, 0.85)]);
  const out = D.of(-16, -8), long = wide + D.of(4, 8); return t => { const { x, y } = t; for (const [u, v, r] of pegs) t.peg(u, v, r); t.gap(-6, 2.6 - deep, -72).to(out, 5).straight(long).to(0, 10); t.lift = [x - 1, x + wide, y, y - deep]; };
}

// D: dice, G: how much further things fly than on earth, v: 0 at the start, 1 after a while. Each returns a builder, all numbers already fixed.
// fast: needs a good run-up. still: the flat pieces in it stay flat.
export const KINDS = {
  // ---- free ground ----
  huckel: { make(D, G, v) { const n = D.int(5, 8 + v * 3), w = D.of(4.4, 6.4), h = w * D.of(0.1, 0.14), dy = D.pick([0, 0, 1, -1]) * D.of(2, 5), grow = D.pick([0, 0.7, -0.7]), len = n * w, bend = D.of(-0.25, 0.25); return t => land(t, len, dy, s => h * (1 + grow * (s * 2 - 1)) * (1 - Math.cos(TAU * n * (s + bend * s * (1 - s)))) / 2, 0.75); } },
  huegel: { make(D, G) { const n = D.int(2, 5), w = D.of(8, 14) * Math.sqrt(G), h = w * D.of(0.16, 0.32), dy = D.of(-6, 5), odd = D.of(0, 0.5), p = D.of(0, 6), len = n * w; return t => land(t, len, dy, s => h * (1 - Math.cos(TAU * n * s)) / 2 * (1 - odd * (1 + Math.sin(p + n * 2.4 * s)) / 2)); } },
  wildes: { make(D) { const len = D.of(34, 60), a = [D.of(1.2, 2.6), D.of(0.5, 1.3), D.of(0.1, 0.34)], w = [D.of(15, 24), D.of(8, 11), D.of(5, 7)], p = [D.of(0, 6), D.of(0, 6), D.of(0, 6)], dy = D.of(-5, 5); return t => land(t, len, dy, s => a.reduce((y, q, i) => y + q * Math.sin(p[i] + s * len / w[i] * TAU), 0), 0.95); } },
  berg: { up: 1, down: 1, make(D) { const h = D.of(6, 13), len = h * D.of(3.9, 6), top = D.of(0.35, 0.65), bumps = D.yes(0.5) ? D.of(0.35, 0.55) : 0, n = Math.round(len / 6), dy = D.of(-3, 3); return t => land(t, len, dy, s => { const q = s < top ? s / top : (1 - s) / (1 - top); return h * ease(q) + bumps * (1 - Math.cos(TAU * n * s)) / 2; }, 1.2); } },
  anstieg: { up: 2, make(D) { const dy = D.of(7, 16), len = dy * D.of(2, 3), n = D.int(2, 5), h = D.of(0.4, 1.3); return t => land(t, len, dy, s => h * Math.sin(TAU * n * s), 0.45); } },
  abfahrt: { down: 2, make(D) { const dy = D.of(9, 20), len = dy * D.of(1.7, 3), n = D.int(3, 7), h = D.of(0.4, 1.5); return t => land(t, len, -dy, s => h * Math.sin(TAU * n * s), 0.75).straight(4); } },
  zacken: { make(D, G, v) { const n = D.int(3, 5), a = D.of(26, 40 + v * 6), r = D.of(3.6, 6), tilt = D.of(-5, 5); return t => { for (let i = 0; i < n; i++) t.to(a + tilt - i, r).to(-a + tilt + i, r); t.to(0, 7).straight(3); }; } },
  mulde: { make(D) { const n = D.int(1, 3), a = D.of(34, 52), r = D.of(6, 8), l = D.of(1, 4), d = D.of(-1.4, 0.6); return t => { for (let i = 0; i < n; i++) t.to(-a, r).straight(l).to(0, r).to(a, r).straight(Math.max(0.4, l + d)).to(0, 6).straight(5); t.straight(3); }; } },
  treppe: { up: 1, make(D, G, v) { const n = D.int(3, 5), h = D.of(1.6, 3), a = D.of(34, 46 + v * 6), l = D.of(2.6, 4.4), g = D.of(-0.15, 0.2); return t => { for (let i = 0; i < n; i++) t.slope(h * (1 + g * i), a, 3).straight(l); t.straight(3); }; } },
  // ---- down ----
  stufen: { down: 1, make(D, G) { const n = D.int(3, 4), dx = D.of(2.6, 3.3) * Math.sqrt(G), h = D.of(0.8, 1.3), g = D.of(0, 0.2), l = reach(0, G, h * 1.4) - dx + D.of(5, 7); return t => { for (let i = 0; i < n; i++) t.gap(dx, -h * (1 + g * i)).straight(l); t.straight(6); }; } },
  abgrund: { down: 2, make(D, G) { const d = D.of(4, 8), a = D.of(36, 46), up = D.of(0, 9), l = D.of(11, 18); return t => t.kick(up, 9).gap(0.8, -d, -a).straight(l).to(0, 10).straight(14); } }, // over the edge: the landing shows only in the air, but it is always there
  steilhang: { down: 2, make(D) { const a = D.of(56, 78), l = D.of(4, 13), r = D.of(6, 8), lip = D.yes(0.4) ? D.of(6, 14) : 0; return t => { if (lip) t.to(lip, 8); t.to(-a, r).straight(l).to(0, 10).straight(9); }; } },
  wendel: { down: 1, make(D) { const n = D.int(2, 3), a = D.of(30, 40), l = D.of(3, 6), b = D.of(12, 24), g = D.of(-3, 3); return t => { for (let i = 0; i < n; i++) t.to(-a + g * i, 5).straight(l).to(b, 5).straight(1); t.to(0, 7).straight(4); }; } }, // down in bends, each one throws a little
  kaskade: { down: 2, make(D, G) { const n = D.int(2, 3), q = Math.sqrt(G), all = Array.from({ length: n }, () => [D.of(26, 36), D.of(2, 4), D.of(6, 12), D.of(2.7, 3.6) * q, D.of(1.4, 2.4), D.of(24, 30)]); return t => { t.straight(3); for (const [a, l, up, dx, d, b] of all) t.to(-a, 7).straight(l).to(up, 7).gap(dx, -d, -b).straight(4); t.to(0, 9).straight(12 * G); }; } }, // each landing is the slope into the next jump
  achterbahn: { down: 1, make(D, G) { const n = D.int(2, 3), a = D.of(48, 68), l = D.of(3, 7), r = D.of(6.5, 8.5), s = D.of(0.62, 0.8), b = D.of(26, 36); return t => { t.straight(3); for (let i = 0; i < n; i++) t.to(-a * s ** i, r).straight(l * s ** i).to(b * s ** i, r).straight(l * 0.8 * s ** i); t.to(0, 9).straight(5 * G); }; } }, // one deep plunge, and its swing carries over the next crests
  // ---- shapes one remembers ----
  woge: { make(D, G) { const n = D.int(3, 5), w = D.of(4, 5.5), g = D.of(1.25, 1.42), k = D.of(0.13, 0.19), turn = D.yes(0.3), all = Array.from({ length: n }, (_, i) => w * g ** (turn ? n - 1 - i : i) * Math.pow(G, 0.4)); return t => { t.straight(2); for (const q of all) land(t, q, 0, s => q * k * (1 - Math.cos(TAU * s)) / 2, 0.8); t.straight(6 * G); }; } }, // waves that swell, or die away
  schalen: { make(D, G) { const n = D.int(2, 4), a = D.of(32, 42), r = D.of(5.5, 7.5), g = D.of(-0.06, 0.08), edge = D.of(1, 1.6); return t => { t.straight(3).to(-a, 4); for (let i = 0; i < n; i++) t.to(a, r * (1 + g * i)).to(i < n - 1 ? -a : 0, i < n - 1 ? edge : 5); t.straight(6 * G); }; } }, // bowl after bowl, with narrow rims between them
  kuppel: { make(D, G) { const n = D.int(1, 2), a = D.of(36, 50), l = D.of(0.4, 2.4), r = D.of(8, 13), s = D.of(0.65, 0.9); return t => { t.straight(4); for (let i = 0; i < n; i++) t.to(a * s ** i, 6).straight(l).to(-a * s ** i, r * s ** i).straight(l).to(0, 7).straight(3); t.straight(4 * G); }; } }, // a great round back: whoever is fast leaves it at the top
  flossen: { make(D, G, v) { const n = D.int(3, 5), all = Array.from({ length: n }, () => [D.of(9, 17), D.of(4, 6.5) * Math.sqrt(G), D.of(0.9, 1.5 + v * 0.5)]); return t => { t.straight(3); for (const [a, l, h] of all) t.to(a, 6).straight(l).gap(0.35, -h, 0).straight(1.5); t.straight(7 * G); }; } }, // fins: slowly up, suddenly down
  // ---- jumps ----
  sprung: { make(D, G) { const a = D.of(16, 26), dx = D.of(4.2, 6) * Math.pow(G, 0.8), dy = D.of(-1.4, 0), land2 = D.of(-16, 0), r = D.of(6, 8); return t => t.kick(a, r).gap(dx, dy, land2).straight(4).to(0, 9).straight(13 * G); } },
  inseln: { still: 1, make(D, G, v) { const n = D.int(2, 3), a = D.of(9, 13 + v * 2), dx = D.of(3.4, 4.6) * G, dy = D.of(-0.8, 0), l = reach(a, G, -dy) - dx + D.of(6, 8); return t => { for (let i = 0; i < n; i++) t.kick(a, 8, 0.2).gap(dx, dy).straight(l); t.straight(4); }; } }, // flat and long: also the fastest comes down on the next one
  loecher: { make(D, G, v) { const n = D.int(2, 3), r = Math.pow(G, 0.6), holes = Array.from({ length: n }, () => [D.of(1.9, 2.5 + v * 0.4) * r, -D.of(0.25, 0.45), D.of(8, 13) * r, D.pick([0, 0, 0.5, -0.5]) * D.of(0.6, 1.4)]); return t => { t.straight(4); for (const [dx, dy, l, h] of holes) t.gap(dx, dy).straight(3).land(l, s => h * Math.sin(Math.PI * s) ** 2).straight(3); t.straight(8 * G); }; } }, // the line has crumbled away: roll over it fast or drop through
  doppel: { make(D, G, v) { const n = D.int(1, 2), r = Math.pow(G, 0.8), hops = Array.from({ length: n }, () => { const a = D.of(11, 17), dx = D.of(3, 3.8 + v * 0.4) * r, dy = D.of(-0.8, -0.2); return [a, dx, dy, reach(a, G, -dy) - dx + D.of(9, 12)]; }); return t => { for (const [a, dx, dy, l] of hops) t.kick(a, 8).gap(dx, dy, -a * 0.7).straight(1.2).to(0, 8).straight(l); t.straight(5 * G); }; } }, // up one hill, down the next, nothing between
  anlauf: { still: 1, make(D, G, v) { const a = D.of(24, 32), dx = D.of(6, 7.2 + v) * Math.pow(G, 0.8), dy = D.of(-0.8, 0.2), l = D.of(12, 16) * Math.sqrt(G); return t => t.straight(l).kick(a, 8).gap(dx, dy, -18).straight(6).to(0, 10).straight(13 * G); } }, // no turbo: only a good run-up carries over it
  bruch: { down: 1, make(D, G) { const len = D.of(18, 28), h = D.of(0.8, 1.6), n = D.int(1, 2), all = Array.from({ length: D.int(1, 2) }, () => { const d = D.of(1.2, 2.6); return [D.of(5.6, 7.4) * Math.sqrt(d * G / 5.3) + 0.3, d, reach(0, G, d) - 4 + D.of(3, 6)]; }); return t => { land(t, len, 0, s => h * Math.sin(Math.PI * n * s) ** 2, 0.6); t.straight(6); for (const [dx, d, l] of all) t.gap(dx, -d, -14).straight(4).to(0, 9).straight(l); }; } }, // the ground simply ends
  weitsprung: { big: 1, down: 1, make(D, G, v) { const h = D.of(4, 6), a = D.of(27, 34), dx = D.of(7.6, 9 + (a - 27) * 0.2 + Math.min(1, v) * 1.5) * Math.pow(G, 0.8), dy = D.of(-3, -0.4); const k = D.of(30, 40); return t => { const { x, y } = t; t.dive(h, k); under(t, x, y, 0, G).straight(3).kick(a, 9).gap(dx, dy, -26).straight(10).to(0, 11).straight(14 * G); }; } },
  schanze: { down: 1, big: 1, make(D, G) { const h = D.of(5, 9), a = D.of(30, 40), b = D.of(28, 38), dx = D.of(5.5, 8) * Math.sqrt(G); return t => { const { x, y } = t; t.slope(-h, a, 9); under(t, x, y, 0, G).straight(5).kick(b, 8).gap(dx, 0, -20).straight(6).to(0, 10).straight(13 * G); }; } }, // the run-up is long enough also for those who flew over the slope
  wellenloch: { make(D, G) { const n = D.int(2, 3), w = D.of(7, 10), h = D.of(0.6, 1.1), dx = D.of(2, 2.6) * Math.sqrt(G); return t => { for (let i = 0; i < n; i++) t.waves(1, w, h).straight(8 * G).gap(dx, -0.5).straight(5); t.straight(9); }; } },
  // ---- loops and walls ----
  looping: { make(D, G) { const r = D.of(2.6, 3.6) * Math.sqrt(G); return t => { t.straight(4).loop(r).straight(r + 6); }; } }, // very rare: going round is only full gas
  senke: { make(D, G, v) { const a = D.of(34, 42 + v * 6), r = D.of(5.5, 7.5), l = D.of(1, 3.5), dx = D.of(4.4, 6.4 + v * 1.4) * Math.pow(G, 0.8), dy = D.of(-0.6, 0.4); return t => t.straight(3).pit(a, r, l, dx, dy).straight(6 * G); } },
  schlucht: { big: 1, make(D, G, v) { const a = D.of(42, 50), r = D.of(7, 8.5), l = D.of(3, 5), low = D.of(7, 11) * Math.sqrt(G), up = D.of(24, 30), dx = D.of(5, 7 + v) * Math.pow(G, 0.8); return t => { const y = t.straight(4).y - 2; t.to(-a, r).straight(l).to(0, 9).straight(low).to(up, 9).straight(Math.max(0.4, (y - t.y) / Math.sin(up / 57.3))).gap(dx, -0.4, -up * 0.6).straight(4).to(0, 9).straight(12 * G); }; } }, // deep down, over the floor and out again, two metres lower
  kuppe: { make(D, G, v) { const n = D.int(1, 2), a = D.of(38, 48 + v * 10), l = D.of(2, 4.5), s = D.of(0.75, 1); return t => { t.straight(4); for (let i = 0; i < n; i++) t.crest(a * s ** i, l * s ** i).straight(5); t.straight(5 * G); }; } },
  steine: { make(D, G, v) { const n = D.int(2, 3), q = Math.pow(G, 0.6), l = D.of(3.6, 4.8) * q, dx = D.of(2.2, 2.6 + v * 0.3) * q, dy = -D.of(0.3, 0.5); return t => t.straight(5).stones(n, l, dx, dy).straight(8 * G); } }, // short pieces of line, one hop each
  wand: { up: 2, make(D, G, v) { const a = D.of(46, 56 + v * 6), l = D.of(2.5, 5), top = D.of(4, 5); return t => t.straight(5).to(a, 6).straight(l).to(0, top).straight(15 * G); } },
  // ---- falling, turning back, and what one must not touch ----
  sturz: { still: 1, from: 2, down: 3, make(D, G, v) { const f = fall(D, D.of(10, 12 + v * 6), D.of(11, 15), true), l = D.of(5, 8); return t => { t.straight(l); f(t); t.straight(14 * G); }; } }, // no right way and no wrong one: just fall through
  prellwand: { still: 1, from: 1, down: 2, make(D, G) { const f = fall(D, D.of(6, 8.5), D.of(5.5, 7.5), false), l = D.of(5, 8); return t => { t.straight(l); f(t); t.straight(12 * G); }; } }, // against the bumpers and down
  kehre: { still: 1, from: 2, down: 2, make(D, G) { const a = D.of(12, 17), dx = D.of(4, 4.8) * G, p = D.of(4, 7), up = D.of(74, 84), r = D.of(3.8, 4.6), d = D.of(5.2, 6), out = D.of(-14, -7); return t => { t.straight(4).kick(a, 7, 0.2); const { x, y } = t; t.gap(dx, -0.2).straight(p).to(up, r).straight(1); const end = t.x; t.gap(x - 6.5 - end, y - d + 2.8 - t.y, -72).to(out, 5).straight(end - x + 10).to(0, 9).straight(16 * G); t.ways.push({ x0: x - 2, x1: end + 4 }); }; } }, // up the wall, roll back through the hole and on underneath
  // ---- only in the torn world ----
  splitter: { only: 'riss', make(D) { const all = Array.from({ length: D.int(8, 14) }, () => [D.of(0.35, 0.75), D.of(-0.3, 0.16), D.of(-8, 8), D.of(2.6, 5)]); return t => { t.straight(3); for (const [dx, dy, a, l] of all) t.gap(dx, dy, a).straight(l); t.gap(0.5, -0.2, 0).straight(8); }; } }, // the line in shards
  knick: { only: 'riss', make(D) { const all = Array.from({ length: D.int(5, 9) }, (_, i) => [(i % 2 ? -1 : 1) * D.of(10, 24), D.of(2.5, 5)]); return t => { t.straight(3); for (const [a, l] of all) t.to(a, 1.6).straight(l); t.to(0, 4).straight(6); }; } }, // no bend is round any more
  // ---- only where it is calm ----
  weite: { only: 'ruhe', make(D, G) { const len = D.of(70, 100), h = D.of(2.2, 3.8), w = D.of(26, 40) * Math.sqrt(G), dy = D.of(-4, 4), p = D.of(0, 6); return t => land(t, len, dy, s => h * Math.sin(p + s * len / w * TAU), 0.5); } },
  // ---- only where it is cold: what counts is the speed you bring along ----
  eis: { from: 3, home: 2, make(D, G) { const parts = Array.from({ length: D.int(1, 2) }, () => { const down = D.of(0.5, 3), len = D.of(20, 32), h = D.of(0.4, 1.2), n = D.int(1, 3); return t => land(t, len, -down, s => h * Math.sin(TAU * n * s), 0.4); }), jump = D.yes(0.6) ? [D.of(16, 22), D.of(4, 6) * G] : null; return t => { t.straight(2).ice(q => { q.straight(3); for (const p of parts) p(q); }); if (jump) t.straight(2).kick(jump[0], 8).gap(jump[1], -0.6).straight(4); t.straight(8 * G); }; } },
  // ---- things on the way ----
  kloetze: { make(D) { const n = D.int(1, 2), h = D.int(2, 4), l = D.of(9, 14); return t => { t.straight(3); for (let i = 0; i < n; i++) t.straight(3).bricks(1, h).straight(l); }; } },
  // ---- two ways: fast riders fly to the high road, who brakes drops to the low road under it ----
  gabel: { still: 1, down: 1, make(D, G, v) {
    const s = Math.sqrt(G), a = D.of(20, 26), dx = D.of(5, 6.2) * s, len = D.of(26, 44) * s, up = D.int(0, 2), low = D.int(0, 3), n = D.int(2, 3), h = D.of(0.5, 1.4), deep = D.of(3.5, 4), dy = D.of(-0.5, 0), hole = D.of(4, 5) * G, w = D.of(5, 6.5), m = D.int(2, 4);
    return t => t.kick(a, 7).way(q => { q.gap(dx, dy); // the high road: a sprint, islands or soft hills
      if (up === 0) q.straight(len); else if (up === 1) for (let i = 0; i < n; i++) { if (i) q.kick(18, 7, 0.2).gap(hole, -0.4); q.straight(len / n - 3); } else q.straight(5).land(len - 8, x => h * Math.sin(Math.PI * m * x) ** 2).straight(3); })
      .gap(0.4, -1, -88).straight(deep - 3.3).to(-28, 3).straight(1).to(0, 7).straight(2).way(q => low === 3 && q.darks.push({ x0: q.x - 1, x1: q.x + len })).land(len + dx - 2, x => low === 1 ? -h * Math.sin(Math.PI * m * x) ** 2 : low === 2 ? 0.3 * (1 - Math.cos(TAU * Math.round(len / w) * x)) : -0.7 * h * Math.sin(Math.PI * (m - 1) * x) ** 2).to(-26, 8).straight(5).to(0, 9).straight(15 * s);
  } },
  // ---- you do not see what comes ----
  hoehle: { make(D, G, v) { if (G > 1.4) return null; const parts = Array.from({ length: D.int(2, 3) }, () => KINDS[D.pick(['huckel', 'wildes', 'mulde', 'mulde', 'treppe', 'anstieg', 'abfahrt', 'schalen'])].make(D, G, v * 0.4)), high = (D.of(5.9, 6.7) - Math.min(1, v) * 0.4) * (0.4 + 0.6 * G), spikes = D.of(0.3, 0.75) / G, seed = D.int(1, 9999), night = D.yes(0.2 + v * 0.3), all = q => { q.straight(3); for (const p of parts) p(q); }; return t => t.cave(night ? q => q.dark(all) : all, high, spikes, seed).straight(4); } },
  dunkel: { make(D, G, v) { const parts = Array.from({ length: D.int(2, 3) }, () => KINDS[D.pick(['huckel', 'huegel', 'wildes', 'zacken', 'mulde', 'treppe', 'steilhang', 'abfahrt'])].make(D, G, v * 0.5)); return t => t.dark(q => { q.straight(2); for (const p of parts) p(q); }); } },
};
Object.assign(KINDS, STEEP, SKILL, PASS, HARDWAY, WILD, INVENT, GRAND);
for (const k of ['sprung', 'inseln', 'loecher', 'doppel', 'anlauf', 'bruch', 'weitsprung', 'schanze', 'wellenloch', 'steine', 'stufen', 'wand', 'anstieg', 'kehre', 'looping', 'gabel', 'eis', 'senke', 'schlucht']) KINDS[k].fast = 1;
const FREE = Object.keys(WILD), ALL = Object.keys(KINDS).filter(k => !HEARTS.includes(k) && !KINDS[k].ever), BIG = [...ALL.filter(k => KINDS[k].big), 'flugschau', 'freiflug', 'gebirge', 'gebirge', 'talfahrt', 'achterbahn', 'kaskade', 'achterbahn', 'klippe', 'riesentreppe', 'skisprung', 'megarampe', 'gipfel', 'zelt', 'brecher', 'spitzberg', 'spitzberg', 'riesensturz', 'riesensturz', 'riesensturz'], SMALL = ALL.filter(k => !KINDS[k].big), RARE = ['looping'], FIRST = ['klippe', 'zelt', 'brecher', 'riesentreppe', 'tiere', 'haufen', 'daecher', 'obst', 'seile', 'megarampe', 'achterbahn', 'woge', 'schalen', 'kuppel', 'kaskade', 'wildes', 'sprung', 'senke', 'kuppe', 'abgrund', 'gabel', 'treppe', 'huckel', 'abfahrt', 'zacken', 'dunkel', 'steilhang', 'loecher', 'doppel'];
export const EDITION = 10; // raise it whenever the same number lays another track than before: the ghosts of the old one then stay away
const BASE = 24; // where it begins. There is no lowest place: the track may lead down for ever
const HOLES = ['kaskade', 'senke', 'schlucht', 'steine', 'anlauf', 'loecher', 'doppel', 'bruch', 'sprung', 'inseln', 'wellenloch', 'stufen', 'weitsprung'], OPEN = [700, 190], SELDOM = [0.12, 0.45]; // so many metres at most without a hole in the ground, and how often one comes up by chance: seldom, the ground is there to be ridden. A ghost ([1]) can only fall, it meets them more often
const OFTEN = { looping: 0.15, riesenbahn: 1.2, riesenkugeln: 1.2, riesensturz: 1.2, rueckwaerts: 1.6, spitzberg: 1.4, bergfahrt: 1, gebirge: 4, freihand: 5, grat: 3.4, saege: 3, felsen: 3, wildnis: 1, talfahrt: 1.4, kamin: 0.7, laternen: 1.2, stege: 1, bordsteine: 0.6, flugschau: 1, freiflug: 0.6, eis: 2, klippe: 1.2, skisprung: 1, wasserfall: 1.4, riesentreppe: 1.6, stollen: 1.6, grube: 1.4, gipfel: 1.6, zelt: 1.4, brecher: 1.6, puls: 1.2, megarampe: 1.6, seile: 1.6, obst: 1.2, haufen: 1.2, daecher: 1.6, krater: 1.2, tiere: 1.6, formen: 1.4, kaskade: 2, achterbahn: 2.2, woge: 1.6, schalen: 1.8, kuppel: 1.8, flossen: 1.4, sturz: 2.6, kehre: 2, prellwand: 1.8, kloetze: 0.8, senke: 1.8, kuppe: 1.6, steine: 1.2, huckel: 1.6, huegel: 1.6, wildes: 1.6, berg: 2, abgrund: 2.2, dunkel: 2.2, hoehle: 2.6, gabel: 4, sprung: 1.4, zacken: 1.4, rhythmus: 2.2, treppauf: 1.6, aufstieg: 1.6, mauer: 1.4, welle: 1.6 }, HARD = ['weitsprung', 'kaskade', 'hoehle', 'anlauf', 'schanze', 'senke', 'kamin', 'sturz', 'laternen', 'stege'];
export const LISTS = ['strips', 'loops', 'blocks', 'seesaws', 'darks', 'roofs', 'ways', 'stars', 'tips', 'pegs', 'finds', 'lines', 'hearts'];
const FLOW = ['huckel', 'huegel', 'wildes', 'zacken', 'mulde', 'abfahrt', 'woge', 'schalen', 'achterbahn', 'kaskade', 'steilhang', 'berg', 'kuppel', 'treppe', 'wand', 'anstieg', 'wendel', 'flossen', 'senke', 'kuppe', 'seile', 'krater', 'haufen', 'obst', 'zelt', 'gipfel', 'riesentreppe', 'daecher', 'brecher', 'puls', 'formen', 'wasserfall', 'rhythmus', 'rhythmus', 'welle', 'aufstieg', 'laternen', ...FREE, ...FREE, ...FREE]; // what follows right behind another shape
const TIGHT = ['kaskade', 'senke', 'doppel', 'steine']; // and what follows there far outside: no time to rest between two landings
const BOLD = [...Object.keys(STEEP), 'achterbahn', 'schalen', 'kuppel', 'woge', 'kaskade', 'flossen', 'senke', 'kehre', 'gabel', 'steilhang', 'kuppe', 'sturz', 'berg', 'mulde', 'zacken', 'kamin', 'laternen', 'stege', 'flugschau', 'gabel', 'eis', ...FREE, ...FREE, ...FREE]; // shapes that make a line worth looking at: one of the two themes is always such a one
const TREAT = [...Object.keys(STEEP), 'gabel', 'kehre', 'sturz', 'prellwand', 'hoehle', 'dunkel', 'dunkel', 'steilhang', 'wendel', 'kloetze', 'kuppe', 'gabel', 'gabel', 'hoehle', 'kehre', 'sturz', 'kamin', 'laternen', 'stege', 'bordsteine', 'eis', ...FREE, ...FREE, ...FREE]; // what would otherwise hardly ever come: now and then it takes the place of a surprise
const ODD = ['rueckwaerts', 'rueckwaerts', 'rueckwaerts', 'hoehle', 'dunkel', 'gabel', 'kehre', 'sturz', 'prellwand', 'kloetze', 'grube', 'stollen', 'krater', 'steilhang', 'kamin', 'gabel', 'laternen', 'stege', 'bordsteine', 'eis']; // caves, darkness, two ways, falls, things that give way: every third part or so has one
// How hard the stretches of one part are, one after the other: an easy one to find the rhythm, a hard one, a breath, and the hardest at the end
const WAVE = [0.55, 1.1, 0.6, 1.25, 0.8, 1.2];
const LASTS = [1800, 2800], TORN_FROM = 9, RIFT_LONG = 330; // so many metres before one painting gives way to the next, for the first vehicle: longer than its piece of music. Beyond so many parts it ends in the torn world
const UPS = ['hinauf', 'bergfahrt', 'bergfahrt', 'bergfahrt', ...CLIMBS, 'wildnis', 'wildnis', 'wildnis'], DOWNS = ['hinab', 'riesensturz', 'riesensturz', 'talfahrt', 'talfahrt', 'talfahrt', 'flugschau', 'skisprung', 'klippe', 'steilhang', 'riesentreppe', 'megarampe', 'wasserfall', 'achterbahn', 'abfahrt', 'abgrund', 'stollen']; // whole ways up and down
const TOUR = [[0.6, 1, 0.3, -0.6, -1, 0], [1, 0.2, 0.7, -0.7, -1, 0], [0.4, 1, -0.4, -1, -0.3, 0], [0.9, 1, 0, -1, -0.9, 0]]; // how high the parts end, one after the other: far up, far down, and after six of them (about two kilometres) back where it began
const MINE = { free: 'neu', big: 'neu', up: 'hinauf', down: 'hinab', heart: 'hochweg', odd: 'stollengang' }, SELF = { free: 0.95, big: 0.7, up: 0.75, down: 0.75, heart: 0.5, odd: 0.12 }; // how often the game thinks one up by itself instead of taking one of the finished shapes: those are to stay something special
const LIGHT = 0.62, CALM = ['weite', 'huegel', 'berg', 'woge', 'kuppel', 'abfahrt'], TORN = ['splitter', 'knick'];
const pen = (x, y) => { const t = new Track(y); t.finds = []; t.strips = []; t.lines = []; t.cur = null; t.x = x; t.y = y; return t; };
export const lay = (t, kind, make, seed) => { t.dice = dice(seed); t.calm = KINDS[kind].still; t.straight = len => roll(t, len); make(t); delete t.straight; return t; }; // the same number lays the same ground

export class Endless {
  constructor(seed = Math.floor(Math.random() * 2 ** 31), from = 0, x = 0, ghost = false, pace = 15, head = 0, turns = null) { // a new number every time; from: begin as far on as this many parts, x: go on here, ghost: for one that can only fall, pace: how fast the vehicle is, the landings are as long as it needs, head: how many parts further on it feels from the start, for whoever came far lately, turns: where the music led into the next painting when it was ridden before (kept)
    this.endless = this.grows = true; this.seed = seed; this.ghost = ghost; this.pace = pace; this.head = head; this.D = dice(seed); this.start = { x: 3, y: BASE }; this.end = { x: Infinity, y: 0 }; this.version = 0; this.known = turns; this.cuts = turns ? turns.at.filter(q => q < turns.to) : []; this.byEar = this.wish = false;
    this.chunks = []; this.recent = []; this.used = {}; this.order = []; this.plan = []; this.stage = from - 1; this.x = this.hole = this.nth = 0; this.y = this.base = BASE; this.made = ['start'];
    this.enter(); this.gravity = this.g; this.first = this.world;
    const t = pen(0, BASE); t.straight(16); this.close(t, 3); this.here = this.chunks[0]; if (x > 16) this.goOn(x); else this.grow(150);
  }
  get level() { return Math.min(1, Math.max(0, this.stage + 0.9 + this.head) / 4 * WAVE[this.nth % WAVE.length]); } // higher, wider, tighter: full after about a kilometre and a half
  get wild() { return Math.min(3, Math.max(0, this.stage + 0.5 + this.head) / 5); } // how rough the free ground is: that goes on growing for five kilometres
  get late() { return Math.min(1, Math.max(0, this.stage - 1 + this.head) / 9); }            // denser, darker, bigger: grows up to three and a half kilometres
  rarer(list) { let best = null; for (let i = 0; i < 5; i++) { const k = this.D.pick(list); if (!best || (this.used[k] || 0) < (this.used[best] || 0)) best = k; } return best; } // of five, the one that came least often
  goOn(x) { // the same number builds the same track: up to x once more, then on from there
    while (this.x <= x) { this.grow(this.x + 1); if (this.chunks.length > 3) this.chunks.shift(); }
    this.here = this.chunks.find(c => x < c.x1); this.grow(x + 150); this.fresh(); this.again(); this.first = this.here.world;
  }
  great() { if (!this.greats?.length) { this.greats = []; const all = Object.keys(GRAND).filter(k => k !== this.lastly); while (all.length) this.greats.push(...all.splice(this.D.int(0, all.length - 1), 1)); } return this.lastly = this.greats.pop(); } // every second part has one of the great passages, all of them in turn
  hall() { // the next painting, never one that was there lately. A fast vehicle stays for as many minutes as a slow one
    const D = this.D; if (this.order.length < 2) { const more = WORLDS.map((_, i) => i).filter(i => i !== this.world && !this.order.includes(i)); for (let i = more.length - 1; i > 0; i--) { const k = D.int(0, i); [more[i], more[k]] = [more[k], more[i]]; } this.order.unshift(...more); }
    this.world = this.order.pop(); this.room = { x: this.x, long: D.of(...LASTS) * this.pace / 15 };
  }
  // With music a painting ends together with its piece: whoever plays it says when that is near, and the next frame comes as soon as there is new ground. Without music, after so many metres. Where it was is remembered, so that the same track can be laid once more.
  get before() { return this.known && this.x < this.known.to; } // this ground was laid once already
  get cut() { return this.before ? this.cuts.includes(this.x) : this.wish; }
  get over() { if (!this.room || this.mode === 'riss') return true; if (this.known && this.before) return this.cut; return this.wish || this.x > this.room.x + this.room.long * (this.byEar ? 1.8 : 1); }
  get turning() { return this.gates.some(q => q.x > this.at && (q.world !== this.here.world || q.mode === 'riss')); } // the next painting is hanging there already
  get turns() { return { at: this.cuts, to: this.x }; }
  hear(left, speed) { // left: seconds until the piece is over, null: nobody knows; speed: how fast the rider gets on
    this.byEar = left != null; if (this.wish || !this.byEar || this.mode === 'riss' || this.turning) return; const torn = this.stage + 1 >= TORN_FROM ? RIFT_LONG : 0; this.wish = left < (this.x - this.at + torn) / Math.max(this.pace * 0.6, speed) + 3;
  }
  enter() { // a new part, about 350 m with a mix of its own: two themes that come back, surprises between them, something big at the end. A painting has several of them
    const D = this.D, over = this.over, s = ++this.stage; if (over) { if (this.room && !this.before) this.cuts.push(this.x); this.wish = false; } const torn = this.room && over && s >= TORN_FROM && this.mode !== 'riss', stays = this.room && !over; if (over && !torn) this.hall();
    this.nth = 0; this.since = this.x; if (!this.tour || s % 6 === 0) { const far = s < 1 ? D.of(16, 28) : D.yes(0.6) ? D.of(55, 95) : D.of(22, 45), side = s < 1 || D.yes() ? far : -far; this.tour = D.pick(TOUR).map(k => k * side); } this.base = BASE + this.tour[s % 6] + D.of(-6, 6); this.mode = torn ? 'riss' : s % 5 === 3 ? 'ruhe' : s > 3 && stays && gravityOf(this.world) === GRAVITY && D.yes(0.16) ? 'leicht' : ''; // now and then a calm part or one where everything weighs less, and far outside a torn one
    this.g = this.mode === 'riss' ? Math.min(7.4, gravityOf(this.world)) : this.mode === 'leicht' ? GRAVITY * LIGHT : gravityOf(this.world);
    if (this.mode && this.mode !== 'leicht') { const [a, b, c] = this.mode === 'riss' ? [D.pick(TORN), D.pick(TORN), null] : [D.pick(['weite', 'bergland']), D.pick(CALM), D.pick(CALM)]; this.plan = [a, c, b, this.mode === 'riss' ? a : null]; this.hand = { size: D.of(1.2, 2.2), steep: D.of(0.3, 0.45), sharp: 0, edge: 0, leap: 0, long: 0.4, up: 0.6 }; return; }
    const far = D.yes(this.late * 0.8), pool = (this.stage ? SMALL : FIRST).filter(k => !RARE.includes(k) && this.fits(k)), bold = BOLD.filter(k => this.fits(k)), own = HOME[stays && D.yes(0.6) ? D.int(0, HOME.length - 1) : this.world], a = this.D.pick(own), o = own.find(k => k !== a), b = this.world === 2 && D.yes(0.6) ? 'eis' : far ? this.rarer(HARD.filter(k => this.fits(k))) : this.rarer(D.pick([bold, pool.filter(k => k !== a), TREAT.filter(k => this.fits(k))])), any = null; // what belongs to the painting: both of its shapes, one of them first; later on also what belongs to others, or it would be the same again and again
    const c = D.yes(s % 2 ? 0.85 : 1) ? 'heart' : far || D.yes(0.5) ? any : o; // most parts have a hard road with one more life at its end; far outside more and more of the rest comes from the hard ones
    const r = D.next(), e = far && D.yes(0.35) ? b : r < 0.45 ? a : r < 0.6 ? any : this.rarer(ODD.filter(k => this.fits(k))); // often a surprise in its place
    this.hand = hand(D); this.plan = this.stage ? D.yes(0.85) ? D.pick([['free', 'odd', c, 'free'], ['free', c, 'free', 'big'], ['odd', 'free', 'big', c], ['free', 'up', 'free', 'down'], ['free', 'free', 'free', 'big'], ['free', 'big', c, 'free'], ['big', 'free', 'odd', 'free'], ['free', a, 'free', 'big']]) : D.pick([[c, e, 'up', 'big'], ['up', c, e, 'big'], [c, 'up', 'big', e], [e, c, 'up', 'big'], ['up', 'big', c, b], [b, 'up', c, 'big'], ['up', 'peak', 'big', c], [c, 'up', 'peak', 'big'], [e, 'up', c, 'big']]) : D.pick([[a, 'up', 'big', c], [a, c, 'up', 'big'], [b, 'up', 'big', c]]); if (c && this.stage) { this.plan = this.plan.filter(k => k !== c); this.plan.splice(D.int(0, 2), 0, c); } if (s > 1 && s % 2 === 0) this.plan.splice(1, 0, this.great()); if (this.stage) for (const p of [this.late * 0.9, this.late * 0.6 - 0.1]) { const i = this.plan.lastIndexOf('free'); if (i >= 0 && D.yes(p)) this.plan[i] = 'hard'; } // lively from the first metres on, and first up, then deep down; far outside the hard passages come closer and closer together
  }
  grow(x) {
    while (this.x < x) {
      const t = pen(this.x, this.y); let gate = null; if (this.cut) this.plan = []; else if (this.plan.length > 1 && this.x - this.since > 185) this.plan = [...this.plan.slice(0, -1).filter(k => k === 'heart' || GRAND[k]), ...this.plan.slice(-1)]; // it grows long: only what must not be missing
      if (!this.plan.length) { const { world, mode, g } = this; this.enter(); if (this.world !== world || this.g !== g || (this.mode === 'riss') !== (mode === 'riss')) { gate = { x: t.x + 2, y: t.y, world: this.world, mode: this.mode, same: this.world === world && mode === 'leicht' }; t.straight(4); } } // a frame only where something else begins
      const D0 = Math.round(t.x * 10), special = this.mode && this.mode !== 'leicht'; const off = this.base - t.y, last = this.recent[this.recent.length - 1]; if (!special && this.plan.length && this.x - this.since < 240) { if (['up', 'peak'].includes(this.plan[0])) { if (off < -14) this.plan[0] = 'down'; } else if (off > 22 && !UPS.includes(last)) this.plan.unshift('up'); else if (off < -22 && !DOWNS.includes(last)) this.plan.unshift('down'); } // too far below or above: there first
      const next = this.plan.shift(), hard = this.D.yes(this.late * 0.6), up = next === 'up' || next === 'peak' || next === 'down', due = t.x + 14 - this.holed(t) > OPEN[+this.ghost] * (1 - this.late * 0.35); if (due && next === 'heart') this.plan.unshift(next); this.part(t, due && this.D.yes(0.6) ? 'sprungneu' : due ? this.rarer(next === 'big' ? ['weitsprung', 'schanze', 'kaskade', 'schlucht', 'inseln'] : HOLES.filter(k => !this.recent.includes(k) && (!hard || HARD.includes(k)))) : next === 'peak' ? 'up' : next || special || !this.stage || !this.D.yes(0.55) ? next : (this.D.yes(0.7) ? 'free' : this.rarer(TREAT.filter(k => this.fits(k)))), false, next === 'peak' ? 15 : 0); if (!up) this.more(t); hills(t, dice(D0 + 7), this.wild); this.hang(t); t.straight(1); this.holed(t); // often one thing runs straight into the next
      this.close(t, gate ? 4 : 2.5, gate); this.nth++;
    }
  }
  hang(t) { // once in a long while something appears in the sky, a little more often the further out
    const D = this.D; if (this.stage < 1 || !D.yes(0.03 + this.late * 0.03)) return; let r = D.next() * FINDS.reduce((a, f) => a + f.often, 0); const f = FINDS.find(f => (r -= f.often) < 0) || FINDS[0], x = this.x + (t.x - this.x) * 0.6;
    if (t.darks.length || t.roofs.length || t.pegs.length || t.stars.length) return; let y = -Infinity; for (const s of t.strips) for (const p of s) if (Math.abs(p.x - x) < 8) y = Math.max(y, p.y); if (y > -Infinity) t.finds.push({ x, y: y + 3.5, id: f.id });
  }
  more(t) {
    const D = this.D, l = this.late; if (this.mode === 'ruhe') return;
    for (const chance of [0.45 + l * 0.45, l * 0.6]) { if (t.x - this.since > 330 || Math.abs(t.y - this.y) > 45 || this.recent[this.recent.length - 1] === 'kloetze' || !D.yes(chance)) return; if (['weitsprung', 'schanze'].includes(this.recent[this.recent.length - 1])) t.straight(7); const x0 = t.x, k = D.yes(0.75) ? 'neu' : this.rarer(D.yes(0.4) ? FREE : D.yes(l * l * 0.4) ? TIGHT : FLOW); if (KINDS[k].fast) t.straight(TIGHT.includes(k) ? 8 : 4); this.part(t, k, true); if (t.x > x0 + 12 && !t.darks.some(d => d.x1 > x0) && D.yes(l * 0.35)) t.darks.push({ x0, x1: t.x }); }
  }
  holed(t) { // where the last real hole was: under the high road of a fork there is still ground
    const s = t.strips; for (let i = 1; i < s.length; i++) { const x = s[i][0].x, x0 = s[i - 1][s[i - 1].length - 1].x; if (x - x0 > 1.7 && !t.ways.some(q => x > q.x0 - 1 && x < q.x1)) this.hole = Math.max(this.hole, x); }
    return this.hole;
  }
  lead(t, kind, D) { // the run-up: never the same. Whatever needs speed gets it level or downhill; uphill only leads to a plunge or to something slow
    const { fast, down } = KINDS[kind], k = UPS.includes(kind) ? 0 : D.int(0, 7), hole = HOLES.includes(kind); // a climb begins in a hollow, not at the foot of a slope: what goes up shall really gain height
    if (!fast && k > (down ? 4 : 6)) { const up = D.of(2, 6); t.straight(3).slope(up, D.of(20, 34), 8).straight(D.of(2, 4)); return; }
    const dive = (h, a) => { const x = t.straight(3).x; t.slope(-h, a, 8); const rest = x + reach(0, GRAVITY / (this.g || GRAVITY), h) + 5 - t.x; t.straight(hole ? Math.max(4, rest) : fast ? 4 : 1); }; // fast bikes fly over the whole slope: they come down well before the edge, not on it
    if (k > 3) dive(D.of(2.5, 7), D.of(28, 52)); else if (k > 1) dive(D.of(1.5, 3), 20);
    else if (fast) t.straight(3).land(D.of(12, 15), s => -0.8 * Math.sin(Math.PI * s) ** 2).straight(hole ? 6 : 3); // no hump here: a bike in the air gains no speed
    else if (k) t.straight(3).land(D.of(9, 13), s => (k % 2 ? -1.7 : 1.1) * Math.sin(Math.PI * s) ** 2).straight(0.5); else t.straight(3).land(D.of(11, 15), s => -1.2 * Math.sin(TAU * s) * Math.sin(Math.PI * s)).straight(1);
  }
  part(t, want, loose, extra = 0) { // extra: this much higher than usual
    setPace(this.pace);
    const D = this.D, G = GRAVITY / this.g, v = this.level, off = this.base - t.y, H = want === 'down' || KINDS[want]?.down > 5 ? Math.max(14, Math.min(60, D.of(5, 13) - off)) : Math.max(9, Math.min(46, off + D.of(5, 13) + extra)); // a climb brings back what was lost on the way down, and a little more, and the other way round
    for (let i = 0; i < (loose ? 5 : 40); i++) {
      if (loose && !KINDS[want]?.ever && this.recent.includes(want)) return; const own = D.yes(SELF[want || 'free'] || 0) && this.mode !== 'riss'; let k = own ? MINE[want || 'free'] : want === 'big' ? this.rarer(BIG) : want === 'up' ? this.rarer(UPS) : want === 'down' ? this.rarer(DOWNS) : want === 'heart' ? this.rarer(HEARTS) : want === 'free' ? this.rarer(FREE) : want === 'hard' ? this.rarer(HARD.filter(q => this.fits(q))) : want === 'odd' ? this.rarer(ODD.filter(q => this.fits(q))) : want; if (!k || (i > 6 && !loose) || !loose && !KINDS[k].ever && this.recent.slice(-3).includes(k)) k = want === 'heart' ? this.D.pick(HEARTS) : want === 'down' ? this.D.pick(DOWNS) : this.any(t.y - this.base);
      const make = KINDS[k].make(D, G, FREE.includes(k) ? this.wild : KINDS[k].ever ? (this.mode === 'ruhe' ? 0 : this.wild * WAVE[this.nth % WAVE.length]) : v, H, this.hand, want === 'big', this.ghost ? 2 : undefined), seed = D.int(1, 1e9); if (!make) continue;
      if (!loose && (!KINDS[k].ever || k === 'hochweg')) this.lead(t, k, dice(seed + 1)); lay(t, k, make, seed); this.used[k] = (this.used[k] || 0) + (KINDS[k].seldom || 1); this.recent.push(k); if (this.recent.length > 5) this.recent.shift(); this.made.push(k); return;
    }
    if (!loose) { this.made.push('gerade'); t.straight(12); }
  }
  fits(k) { const { only: o, from = 0, home } = KINDS[k]; return (from <= this.stage || home === this.world) && (o === undefined || o === this.mode); }
  any(y) { // no repeats close together; y: how much higher it is than the track should be on average: far below it rather goes up again
    const pool = (this.mode === 'ruhe' ? CALM : this.stage ? ALL : FIRST).filter(k => !this.recent.includes(k) && this.fits(k)), w = pool.map(k => { const q = KINDS[k]; return 1 / (1 + (this.used[k] || 0) * 0.8) * (OFTEN[k] || (q.big ? 0.5 + this.late : 1)) * (HOLES.includes(k) ? SELDOM[+this.ghost] : 1) * (HARD.includes(k) ? 0.4 + this.level * 0.5 + this.late * 1.8 : 1 - this.late * 0.3) * (1 + (y < 0 ? (q.up || 0) * 2 : 1.2 * (q.up ? 1 : 0)) + (y > 0 ? (q.down || 0) * (y > 15 ? 0.6 : 0.2) : 0)); });
    let r = this.D.next() * w.reduce((a, b) => a + b, 0); return pool[w.findIndex(q => (r -= q) < 0)] || pool[0];
  }
  close(t, at, gate = null) { // what was just built becomes one stretch
    const c = { x0: this.x, x1: t.x, gate, g: this.g, world: this.world, room: this.room, stage: this.stage, mode: this.mode, kind: this.made.join('+') }; this.made = []; for (const k of LISTS) c[k] = t[k];
    const p = c.strips[0].reduce((a, q) => Math.abs(q.x - this.x - at) < Math.abs(a.x - this.x - at) ? q : a); c.start = { x: p.x, y: p.y };
    c.before = { x: c.x0 - 0.2, y: this.y }; c.after = { x: t.x + 0.2, y: t.y }; this.x = t.x; this.y = t.y;
    c.low = Math.min(...c.strips.map(s => s.reduce((m, q) => Math.min(m, q.y), Infinity))); this.chunks.push(c); this.fresh();
  }
  fresh() { for (const k of LISTS) this[k] = this.chunks.flatMap(c => c[k]); this.gates = this.chunks.map(c => c.gate).filter(Boolean); this.version++; }
  advance(x, y) { // the rider is at x: build ahead, forget what is far behind; true if anything changed
    this.at = x; const v = this.version; if (this.x < x + 130) this.grow(x + 130);
    for (const c of this.chunks) if (x > c.start.x && x < c.x1 && y > c.start.y - 0.5 && c.x0 > this.here.x0) this.here = c;
    if (this.chunks.indexOf(this.here) > 1) { while (this.chunks.indexOf(this.here) > 1) this.chunks.shift(); this.fresh(); }
    return v !== this.version;
  }
  ahead(x) { return this.gates.find(q => q.x > x)?.world ?? this.order[this.order.length - 1]; } // the world behind the next gate
  again() { this.start = this.here.start; this.gravity = this.here.g; } // the next try begins at the last stretch
}
