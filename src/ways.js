// Fixed tracks that tell what their name says, one idea each: roofs one rides over, a rope that sags, bales of straw. Most jumps come down on a slope, so the swing goes on.
import { Track } from './track.js';
const T = h => new Track(h);
const hill = (t, w, h) => t.land(w, s => h * Math.sin(Math.PI * s) ** 2), sag = (t, w, h) => t.land(w, s => -h * Math.sin(Math.PI * s) ** 1.4); // a round back, and a line that hangs between two posts
const fly = (t, dx, dy, deg, len = 4, r = 8) => t.gap(dx, dy, -deg).straight(len).to(0, r); // over a hole and down on a slope
const arch = (t, up, r, down = up, len = 0) => t.to(up, r).straight(len || 0.2).to(-down, r); // up, over a round top, and pointing down
const drop = (t, h, deg, r = 7) => t.slope(-h, deg, r);

// ---- canyon ----
export const anrollen = () => { // three soft steps down to the river
  const t = T(14).straight(9); hill(t, 16, 1.5); drop(t.straight(2), 3.2, 20, 10); hill(t.straight(3), 18, 2.3); drop(t.straight(2), 3.6, 24, 10); t.straight(5).kick(13, 8);
  fly(t, 5, -1.2, 12, 3, 10).straight(6); hill(t, 20, 3); return drop(t.straight(1), 2.4, 20, 10).straight(6).finish();
};
export const serpentinen = () => { // up to the pass in three pulls, down again in bends
  const t = T(6.5).straight(9).slope(3.4, 28, 7).straight(3).slope(3.8, 33, 7).straight(3).slope(3.6, 38, 7).straight(4); t.to(-38, 6).straight(2);
  for (const [a, b] of [[24, 40], [26, 42], [22, 44]]) t.to(a, 6).to(-b, 5.5).straight(1.4); return fly(t.to(18, 8).straight(0.5), 8, -0.6, 16, 3).straight(9).finish();
};

// ---- jungle ----
export const lichtung = () => { // over the treetops, down into the clearing and up again
  const t = T(7).straight(9); hill(t, 22, 4); t.straight(1).to(-30, 9).straight(2).to(26, 11).to(0, 8).straight(2); hill(t, 18, 3); t.straight(4).kick(18, 9); return hill(fly(t, 7, -0.8, 14, 3, 9).straight(5), 16, 2.2).straight(6).finish();
};
export const wurzelpfad = () => { // roots, none like the other
  const t = T(3).straight(10); for (const [w, h, rest] of [[7, 0.9, 0], [9, 1.6, 2], [6.4, 0.8, 0], [12, 3, 1]]) hill(t, w, h).straight(rest || 0.2); t.straight(6).to(28, 6).straight(1.6); fly(t, 7, 0.4, 20, 3).straight(5); for (const [w, h] of [[8, 1.3], [7, 0.9], [13, 3.4]]) hill(t, w, h).straight(0.4); return t.straight(8).finish();
};
export const flusssprung = () => { // from bank to bank over round islands
  const t = T(6).straight(11).kick(20, 8); for (const [dx, dy, up, down] of [[6, -0.4, 20, 24], [6.6, -0.8, 24, 24], [7.4, -1, 26, 20]]) { t.gap(dx, dy, -14).straight(2).to(0, 8).straight(4.5); arch(t, up, 7, 0, 0.6); t.straight(0.5).to(up * 0.7, 9).straight(0.3); } return hill(fly(t, 9, -2, 22, 5, 9).straight(6), 14, 2).straight(6).finish();
};

// ---- snow ----
export const ersterSchnee = () => { // drifts, and a small ski jump
  const t = T(14).straight(10); hill(t, 13, 1.7); hill(t, 11, 1.2); t.straight(6); drop(t, 4.4, 30, 9).straight(2).kick(14, 10); return hill(fly(t, 9, -3.2, 26, 6, 10).straight(7), 15, 2.2).straight(7).finish();
};
export const eisbahn = () => { // from one side of the ice to the other, like in a trough
  const t = T(22).straight(12), trough = (a, b, l) => t.ice(q => q.to(-a, 8).straight(l).to(b, 11)); trough(34, 30, 3); t.to(0, 7).straight(6); trough(38, 32, 3.4); t.straight(0.6); fly(t, 6.5, -1, 24, 3, 9).straight(5);
  t.ice(q => { hill(q, 14, 2.2); q.straight(3); drop(q, 3, 24, 10).straight(6); }); trough(36, 26, 2); return fly(t.straight(0.4), 7, -0.6, 20, 4, 9).straight(9).finish();
};
export const passhoehe = () => { // all the way up, and all the way down again
  const t = T(8).straight(11).slope(4.2, 34, 7).straight(4).slope(4.6, 40, 7).straight(4).slope(4, 44, 6).straight(7).kick(10, 9); fly(t, 6, -3, 30, 5, 10).straight(4);
  t.ice(q => drop(q, 4.4, 30, 9).straight(4)); t.kick(12, 9); fly(t, 6.5, -3, 30, 5, 10).straight(4); return hill(t, 14, 2.4).straight(7).finish();
};

// ---- cave ----
export const einstieg = () => { // down into the mountain
  const t = T(17.5).straight(10); drop(t, 4, 30, 9).straight(2); t.cave(q => { q.straight(4); drop(q, 4.6, 34, 9).straight(3); hill(q, 14, 2.2); drop(q, 4, 30, 9).straight(3); hill(q, 11, 1.4); q.straight(4); }, 6.6, 0.25, 7); return fly(t.straight(5).kick(18, 8), 7, -1, 18, 3, 9).straight(9).finish();
};
export const tropfstein = () => { // the way winds beneath hanging stones
  const t = T(6).straight(11); t.cave(q => { q.straight(4); hill(q, 12, 1.9); q.straight(2); hill(q, 14, 2.8); q.straight(3).slope(3.4, 32, 7).straight(4); drop(q, 4.4, 36, 8).straight(4); }, 6.2, 0.6, 17); return hill(fly(t.straight(6).kick(22, 8), 8, -0.8, 20, 3, 8).straight(5), 11, 1.5).straight(7).finish();
};
export const quelltopf = () => { // round pots, one after the other, the last one throws you far
  const t = T(17.5).straight(10); t.to(-44, 6).straight(1).to(40, 6.4).to(0, 5).straight(3.6); t.to(-50, 6).straight(1.4).to(46, 6.6).to(0, 5).straight(3.6); t.to(-48, 7).straight(3).to(32, 9).straight(0.6); return fly(t, 14, -1.6, 28, 5, 9).straight(9).finish();
};

// ---- stars, where one falls slowly ----
export const mondspaziergang = () => { // craters: a low wall, and behind it a hollow
  const t = T(12).straight(11), crater = (up, down, l) => { t.to(up, 8).straight(0.4).to(-down, 8).straight(l).to(up * 0.9, 11).to(0, 8).straight(5); }; crater(20, 28, 2); crater(24, 32, 3); t.kick(20, 9); fly(t, 12, -0.8, 18, 5, 10).straight(6); crater(24, 34, 4); return t.straight(6).finish();
};
export const sternschnuppe = () => { // one long fall in three pieces
  const t = T(34).straight(12).kick(12, 9); fly(t, 15, -5, 26, 6, 13).straight(7).kick(14, 9); fly(t, 17, -6, 30, 7, 13).straight(8).kick(16, 9); fly(t, 19, -6, 30, 8, 13).straight(6); return hill(t, 18, 2.6).straight(7).finish();
};

// ---- animals, kitchen, night ----
export const ochsentour = () => { // the patient way up, and then downhill at a gallop
  const t = T(7).straight(10); for (const [h, d] of [[2.6, 34], [2.8, 38], [3, 42], [3, 46]]) t.slope(h, d, 4.5).straight(4.4); t.straight(3).to(-40, 7).straight(4).to(-12, 9).straight(3).to(-42, 7).straight(4).to(16, 9).straight(0.4); return hill(fly(t, 9, -0.6, 20, 4, 9).straight(6), 14, 2.2).straight(6).finish();
};
export const wippe = () => { // seesaws on the way down, each on a step of its own
  const t = T(14).straight(11).seesaw(7).straight(6); drop(t, 3, 30, 7).straight(5).seesaw(6).straight(6); hill(t, 11, 1.8).straight(6).kick(20, 7); fly(t, 6, -1, 20, 3).straight(7).seesaw(8).straight(5); drop(t, 4, 34, 7).straight(4); return fly(t.kick(24, 8), 9, -0.6, 20, 4).straight(9).finish();
};
export const inseln = () => { // small round islands in the moonlight
  const t = T(14.5).straight(11).kick(16, 8); for (const [dx, dy, l] of [[5.4, 0, 3], [5.8, -0.6, 3], [6.2, -1, 4]]) { t.gap(dx, dy, 10).to(-16, 11).to(0, 9).straight(l).to(18, 8).straight(0.2); } fly(t, 8, -2.4, 26, 5, 9).straight(6); hill(t, 12, 2); t.straight(4).kick(18, 8); t.gap(6.4, -0.4, 10).to(-18, 10).to(0, 9).straight(3).to(20, 8).straight(0.2); return fly(t, 8, -1.6, 24, 4, 9).straight(9).finish();
};

// ---- city ----
export const daecher = () => { // from gable to gable
  const t = T(19.5).straight(11).kick(14, 8), house = (dx, dy, deg, len) => t.gap(dx, dy, deg).straight(len).to(-deg, 3.4).straight(len + 1.2).to(2, 6).straight(1.2); house(4.4, -0.6, 22, 2.4); house(4.6, -1, 26, 2.8); t.straight(2.4).to(12, 8); house(5, -1.4, 28, 3); t.straight(3).to(16, 8); fly(t, 9, -3.4, 30, 5, 9).straight(7); t.kick(20, 8); house(6, 0, 20, 3); return fly(t.straight(2).to(12, 8), 6, -2, 24, 4, 9).straight(8).finish();
};
export const hafenkran = () => { // up the crane, out along its arm, down into the hold and up out of it
  const t = T(13).straight(10).slope(4.4, 44, 6).straight(3).slope(4.6, 50, 6).straight(15).kick(8, 9); t.gap(7, -6.4, -40).straight(6).to(0, 10).straight(4); t.to(-44, 7).straight(3).to(40, 8).straight(1.4).to(0, 6).straight(8).kick(26, 7); return fly(t, 9.5, 0.4, 20, 4, 8).straight(10).finish();
};
export const haengebruecke = () => { // three bridges that sag, from pier to pier
  const t = T(18).straight(9), pier = l => t.to(0, 7).straight(l); drop(t, 3, 28, 8).straight(3); pier(2); sag(t, 26, 3.6); pier(5); t.kick(20, 8); fly(t, 7.4, -0.8, 18, 4, 9).straight(3); sag(t, 32, 5.2); pier(5); drop(t, 3.4, 30, 8).straight(4).kick(28, 8); fly(t, 11.5, -1, 26, 5, 9).straight(5); sag(t, 24, 4); pier(4); return fly(t.kick(22, 7), 8, -0.6, 18, 4, 9).straight(8).finish();
};

// ---- fair ----
export const dreisprung = () => { // three jumps, each half as far again
  const t = T(18.5).straight(12).kick(20, 8); fly(t, 6, -0.8, 18, 3, 9).straight(8); drop(t, 3, 28, 8).straight(3).kick(24, 8); fly(t, 10, -0.8, 22, 4, 9).straight(9); drop(t, 4, 32, 8).straight(4).kick(28, 9); return fly(t, 14.5, -2, 28, 7, 10).straight(10).finish();
};
export const hochseil = () => { // a rope over the arena, with a post to stand on now and then
  const t = T(18).straight(9).to(-40, 5).straight(3).to(0, 6).straight(3); sag(t, 20, 3); t.straight(1.6).to(30, 5).to(-34, 5).to(0, 5).straight(2); sag(t, 26, 4.4); t.straight(5).to(-42, 5).straight(4).to(0, 7).straight(3); t.kick(24, 8); fly(t, 9, -0.6, 20, 4).straight(4); sag(t, 18, 2.6); return t.straight(9).finish();
};

// ---- water, wind ----
export const wellental = () => { // every wave is taller than the one before
  const t = T(5).straight(10); for (const [w, h] of [[10, 1.4], [12, 2.3], [15, 3.6], [19, 5.4]]) hill(t, w, h); t.straight(8).kick(20, 9); return hill(fly(t, 9, -0.8, 18, 4, 10).straight(4), 17, 4.2).straight(8).finish();
};
export const fischerboot = () => { // from boat to boat; they roll when one lands on them
  const t = T(13.5).straight(11), boat = (dx, dy, len) => t.gap(dx, dy, -12).straight(2).to(0, 8).straight(2).seesaw(len).straight(3.4); t.kick(18, 8); boat(6, -1, 7); hill(t, 11, 1.8); t.straight(5).kick(20, 8); boat(6.6, -1, 8); t.to(-40, 7).straight(4).to(34, 9).straight(0.8); fly(t, 9, -1, 26, 4, 9).straight(7).bricks(2, 4).straight(6); return hill(t, 14, 2.6).straight(7).finish();
};
export const feldweg = () => { // hedges and ditches across the hills
  const t = T(9.5).straight(10); hill(t, 15, 2.4); t.straight(4).kick(18, 8); fly(t, 6, -0.6, 18, 3, 9).straight(3); hill(t, 13, 2); t.straight(3); drop(t, 3, 28, 8).straight(4).kick(22, 8); fly(t, 9, -0.8, 20, 4, 9).straight(4); hill(t, 18, 3.4); return t.straight(7).finish();
};
export const windstoss = () => { // gusts: up, up, and suddenly down
  const t = T(18.5).straight(11).kick(16, 8); t.gap(5.6, 0.2, 6).to(18, 9).straight(0.4); t.gap(6, 0.2, 4).straight(2).to(20, 9).straight(0.4); fly(t, 7.4, -4.4, 34, 5, 10).straight(6); hill(t, 11, 1.8); t.straight(4).kick(20, 8); t.gap(6.6, 0.2, 5).straight(2).to(22, 9).straight(0.4); return hill(fly(t, 9, -5, 36, 6, 10).straight(6), 14, 2.4).straight(7).finish();
};

// ---- ghosts, straw and snow, planks, beach ----
export const friedhof = () => { // graves in the dark, close together, and a big one
  const t = T(4).straight(12); hill(t, 12, 1.8); t.dark(q => { q.straight(3); for (const h of [1.3, 1.6, 1.4]) { arch(q, 30 + h * 5, 3.2); q.to(0, 3.2).straight(4.2); } q.slope(3, 32, 6).straight(4); arch(q, 34, 5, 44, 1); q.straight(1.5).to(0, 8).straight(5); }); return fly(t.straight(8).kick(22, 8), 8, -0.6, 20, 4, 8).straight(9).finish();
};
export const strohballen = () => { // round bales on a field, and stacked ones
  const t = T(4).straight(11), bale = (deg, r) => arch(t, deg, r).to(0, r * 0.9); bale(34, 4); t.straight(6); bale(40, 4.4); t.straight(7); hill(t, 16, 3); t.straight(5); bale(42, 4); bale(38, 4.6); t.straight(6).kick(22, 8); fly(t, 8, -0.4, 20, 4, 8).straight(5); hill(t, 17, 3.8); return t.straight(7).finish();
};
export const schneewehe = () => { // the wind has blown them up slowly on one side, the other one breaks off
  const t = T(17).straight(10), drift = (len, deg, dx, fall) => { t.to(deg, 11).straight(len).to(deg * 0.4, 12).straight(0.4).gap(dx, -fall, -38).straight(fall * 0.7).to(0, 9).straight(5.5); }; drift(6, 17, 3.4, 2.4); drift(7, 19, 3.8, 3); hill(t, 13, 2); t.straight(5); drift(9, 21, 4.4, 4); drop(t, 3.4, 30, 9).straight(4); return fly(t.kick(22, 9), 9.5, -0.6, 22, 5, 9).straight(9).finish();
};
export const bretterweg = () => { // planks, one tilted up, the next one down
  const t = T(10).straight(11), plank = (dx, dy, deg, len) => t.gap(dx, dy, deg).straight(len); t.to(10, 8); plank(3, 0.1, -9, 7); t.to(12, 9).straight(1); plank(3.6, -0.2, 8, 3).to(-12, 9).straight(5); t.to(14, 9).straight(0.6); plank(4.6, -0.6, -14, 6).to(0, 9).straight(5); t.slope(2.6, 30, 6).straight(3).to(14, 8); return fly(t, 6.5, -2.6, 28, 5, 9).straight(9).finish();
};
export const holzstapel = () => { // logs piled up to a pyramid, over the top and down again
  const t = T(6).straight(10), pile = (n, r) => { for (let i = 0; i < n; i++) t.to(48, r * 0.8).to(6, r); t.to(-6, r * 1.5); for (let i = 0; i < n; i++) t.to(-46, r * 1.2).to(-6, r * 0.9); t.to(0, 6); }; pile(2, 3); t.straight(7); pile(3, 3); t.straight(8).kick(22, 8); return hill(fly(t, 8, -0.4, 20, 4, 8).straight(4), 13, 2.2).straight(7).finish();
};
export const strand = () => { // along the breakers, over the dune and down to the water
  const t = T(8).straight(10); hill(t, 11, 1.4); hill(t, 13, 2); t.straight(5).slope(4.6, 26, 9).straight(3).to(16, 9).straight(0.6); fly(t, 7, -3.4, 30, 6, 11).straight(5); hill(t, 15, 2.8); t.straight(5).kick(18, 9); return hill(fly(t, 8, -0.8, 18, 4, 9).straight(3), 14, 2).straight(7).finish();
};

// ---- the ones that shook or threw one off too often ----
export const waschbrett = () => { // three boards, each with wider ribs
  const t = T(6).straight(11).waves(6, 4.6, 0.42).straight(5).slope(3, 32, 6).straight(5).kick(16, 9); fly(t, 5, -0.9, 18, 3, 9).straight(5).waves(5, 5.6, 0.75).straight(6); drop(t, 3, 30, 9).straight(3).waves(4, 7, 1.25).straight(9).kick(18, 9); return fly(t, 5.6, -1, 20, 4, 9).straight(9).finish();
};
export const turmbau = () => { // up a tower of three storeys with bricks on each, and down from its top in two leaps
  const t = T(12.5).straight(11).bricks(1, 4).straight(8).slope(3.4, 42, 5).straight(6).bricks(1, 3).straight(5).slope(3.6, 46, 5).straight(6).bricks(2, 3).straight(5).slope(3, 38, 6).straight(7).kick(8, 9); fly(t, 6.6, -4.6, 36, 6, 10).straight(6).kick(12, 9); fly(t, 8, -4.4, 36, 6, 10).straight(5).bricks(3, 2).straight(7); return hill(t, 13, 2).straight(7).finish();
};
export const achterbahn = () => { // down the first big slope, through the loop, and then hill after hill as on the real thing
  const t = T(20).straight(8); t.land(30, s => -9 * (1 - Math.cos(Math.PI * s)) / 2).straight(7).loop(4.2).straight(6); hill(t, 28, 6); hill(t, 24, 4.6); t.straight(2); t.land(24, s => -5 * (1 - Math.cos(Math.PI * s)) / 2).straight(3); hill(t, 24, 5); hill(t, 17, 2.6); t.straight(4).kick(20, 9); return fly(t, 10, -1, 20, 5, 10).straight(8).finish();
};
export const ueberschlag = () => { // high enough for a somersault, three times, and every time a little more air
  const t = T(29.5).straight(11).kick(34, 7); fly(t, 9, -2, 32, 6, 9).straight(9).kick(38, 7); fly(t, 10, -2.6, 34, 7, 9).straight(9); drop(t, 4, 32, 9).straight(5).kick(38, 9); fly(t, 14, -3, 34, 10, 11).straight(8); hill(t, 18, 3.4); t.straight(7).kick(24, 8); return fly(t, 7.4, -1, 24, 5, 9).straight(9).finish();
};
export const ueberfahrt = () => { // up on the rock, a long fall to the boat, and across in the dark
  const t = T(12.5).straight(11).slope(4, 36, 7).straight(4).slope(4.4, 42, 7).straight(7).kick(8, 9); fly(t, 7, -5.4, 38, 7, 11).straight(4).seesaw(8).straight(5); t.dark(q => { q.straight(3); hill(q, 16, 3); hill(q, 14, 2.2); q.straight(4); drop(q, 3, 28, 9).straight(5); }); t.kick(24, 8); return fly(t, 10, -0.8, 22, 5, 9).straight(9).finish();
};
