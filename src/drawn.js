// Tracks in the manner of player-made ones: up in half loops, rolling back on purpose, tumbling down shafts, or simply riding along a drawing.
// The pen may also run to the left: heading 180 is a line one rides on towards the left, mostly backward.
import { Track } from './track.js';
const T = (h, x) => { const t = new Track(h, x); t.fence = 1.5; t.goal = true; return t; }; // fence: how high the stop behind the start is, a line may lead back above it

// a half loop at the right end throws the bike back onto the line above it
const curl = (t, r = 3.4) => t.to(118, r);

// ---- sketchbook ----
export const kehrtwende = () => curl(T(6, 34).straight(17)).gap(-3, 1, 184).straight(8).to(198, 9).straight(7).to(172, 10).to(196, 8).straight(5).to(164, 9).straight(0.4)
  .gap(-4.4, -2.4, 198).straight(5).to(180, 10).straight(6).flag().straight(3).to(140, 4);

export const turm = () => { // back and up, forward and up
  const t = T(4, 6).straight(15);
  for (let i = 0; i < 3; i++) { const lip = curl(t, 3.4 - i * 0.1), x = lip.x; t.gap(-13.5, 1, 0).to(0).straight(8.2).kick(16, 7, 0.3); t.gap(x + 2.4 - t.x, 0.7).straight(i < 2 ? 15 : 9); }
  return t.finish();
};

// a line that is only in the way, from height y0 to y1
const wall = (t, x, y0, y1) => { t.gap(x - t.x, y0 - t.y).curve([[0, y1 - y0]], false); (t.walls ||= []).push(t.cur); t.cur = null; return t; };
// outlines that run to a point: the point looks up or down and ends right here
const up = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy - r, r, n, 90), down = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy + r, r, n, -90);
const at = (t, x, y, deg = 0) => t.gap(x - t.x, y - t.y, deg);

export const murmelbahn = () => { // from wall to wall, a little lower every time, half of it backward
  const t = T(38, 8).straight(9);
  t.gap(12, 2.5, 270).to(195, 4).straight(15);
  t.gap(-10, 3, 270).to(346, 4.4).straight(7).to(0, 7).bricks(1, 3).straight(1);
  t.gap(10, 1.6, 270).to(196, 4).straight(3).ball(0, 0); t.straight(6).to(180, 6).to(164, 6).straight(1);
  t.gap(-11, 1.2, 270).to(345, 4.4).straight(8).to(0, 8).straight(3).seesaw(7).straight(3).to(-14, 8).straight(5);
  t.gap(9, 1.5, 270).to(194, 4).straight(9).ball(0, 0); return t.straight(6).to(180, 8).straight(9).flag().straight(3).to(120, 3);
};

export const schacht = () => { // straight down: whoever leaves an edge too fast meets what hangs in the middle
  const t = T(44, 2).straight(8); wall(t, 30, 47, 3); wall(t, 8, 41, 3);
  at(t, 29.9, 37, 192).straight(9); up(t, -8.4, -2.6, 2.3);
  at(t, 8.1, 28.5, -12).straight(8.5); up(t, 5.6, -1.9, 1.9, 4);
  at(t, 29.9, 20.5, 192).straight(8.5); up(t, -8.6, -1.6, 2.2);
  at(t, 8.1, 12.6, -13).straight(9.5);
  return at(t, 29.7, 3.4, 180).straight(16).flag().straight(5.4);
};

export const walfahrt = () => { // a whale, two clouds and a boat
  const t = T(9).straight(8).waves(4, 6.5, 0.9).straight(1.5);
  t.sketch([[1, 0.6], [-1.5, 1.6], [-3.4, 3.6], [-6, 4.4], [-7.6, 6.2], [-5, 6], [-3.6, 5.4], [-3.4, 7.4], [-1.6, 5.6], [-1.6, 3.8], [0.6, 2.4], [2.6, 1.9]]); // its tail
  t.curve([[3, 0.7], [6, 2.9], [10, 5.2], [15, 6.4], [18, 6.5]]);
  t.sketch([[-0.4, 0.8], [-1.6, 3.6], [-3.2, 3.8]]); t.sketch([[2.9, 0.8], [4, 3.6], [5.6, 3.8]]); t.sketch([[1.2, 1], [1.2, 4.6]]); // the fountain
  t.sketch([[9.6, -3.2], [9.9, -2.8], [10.4, -3], [10.2, -3.5], [9.6, -3.2]]); t.sketch([[14.7, -5.4], [12, -5.2], [9.6, -5.9], [8.4, -5.2]]); // eye and mouth
  t.sketch([[15.6, -7.5], [14, -10], [8, -12], [-2, -12.2], [-11, -10.4], [-18, -6.5]]); t.sketch([[-1, -8.4], [-3.4, -11.4], [-7, -13], [-6.4, -10.4], [-5, -8.6]]); // belly and fin
  t.kick(24, 7); t.sketch([[-2.9, -0.8], [1.6, -1.4], [6, -3.2], [9.2, -5.8], [10.6, -8.3]]); // from its brow into the clouds
  const cloud = () => { t.curve([[2.2, 1.2], [4.4, 0.9], [6.6, 1.8], [9, 1.2], [11.2, 1.5], [13, 0.2]]); t.sketch([[-13, 0], [-12.4, -1.4], [-9.8, -1.2], [-7, -1.9], [-4, -1.3], [-1, -1.5], [0, 0]]); };
  t.gap(6, 1.2); cloud(); t.gap(5, 0.2); cloud();
  t.gap(7, -9.5, -24).straight(3).to(0, 8).straight(1); t.sketch([[-1, 0], [1, -3], [4, -3.6], [13, -3.6], [16, -2.6], [18.5, 1.6]]); t.sketch([[8, 0], [8, 9], [14.6, 1.8], [8, 1.6]]); t.sketch([[7.4, 8], [3, 1.8], [7.4, 1.6], [7.4, 8]]); // the boat: hull and sails
  t.straight(9).curve([[3, 0.2], [6, 1], [9, 2.6]]);
  return t.gap(8, -2.4, -18).straight(3).to(0, 9).waves(2, 6.5, 0.9).straight(3).finish();
};

// ---- blackboard: for those who know their bike ----
export const huepfkasten = () => { // one straight line, and yet
  const t = T(6).straight(16).gap(3.2, 0).straight(6).gap(3.6, 0.2).straight(5).gap(3.2, 0.3).straight(12);
  t.peak(0.8, 3.4); t.straight(11); t.peak(0.9, 3.4); t.straight(8).gap(4.2, 0).straight(3.4).gap(3.6, 0).straight(3.4).gap(3.6, -0.2).straight(10); t.straight(6); t.peak(0.85, 3.2); return t.straight(12).finish();
};

export const herzschlag = () => { // flat, a beat, flat, a beat, higher and faster
  const t = T(12).straight(15), level = () => { t.a = 0; return t; };
  const beat = (h, rest) => { t.curve([[2, 1], [4, 0], [4.6, 0]]); level().straight(2); const w = h * 0.36; t.curve([[1.6, -1.5], [2, -1.6], [2.4 + w * 0.5, h * 0.4], [2.7 + w, h], [3.1 + w, h], [3.4 + w * 1.5, h * 0.4], [4 + w * 2, -2.2], [4.5 + w * 2, -2.4], [6.6 + w * 2, -0.2], [7.4 + w * 2, 0]]); level().straight(rest); };
  beat(2.6, 10); beat(3.2, 11); beat(3.6, 11); beat(3, 9); return t.straight(6).finish();
};

export const nadeloehr = () => { // points above and below, and an eye between them
  const t = T(9).straight(14).kick(22, 7); up(t, 5.6, -0.4, 1.4); down(t, 5.9, 4.7, 1.4); t.gap(11, 0.4, -14).straight(4).to(0, 8).straight(9);
  down(t, 3.4, 2.5, 1.2); t.straight(8).kick(26, 7); down(t, 6, 4.4, 1.4); up(t, 6.8, 0.2, 1.4); t.gap(13, -2.2, -24).straight(4).to(0, 9).straight(8);
  t.to(-34, 6).straight(4); down(t, 3.6, 2.6, 1.2); t.to(0, 6).straight(2).to(34, 6).straight(1.4); up(t, 4.6, 0.5, 1.4); down(t, 5, 5, 1.4); return t.gap(9.5, 0.6, -22).straight(4).to(0, 9).straight(9).finish();
};

export const rueckspiegel = () => { // up, back between the points, and down again without looking
  const t = curl(T(7, 40).straight(16)); down(t, -1.2, 6.5, 1.2); t.gap(-3.2, 1.2, 180).straight(12); down(t, -1.5, 2.3, 1.2); t.to(196, 8).straight(6).to(180, 8).straight(2).to(166, 7).straight(0.6);
  up(t, -3, -1.6, 1.2); t.gap(-6, -1.4, 194).straight(6).to(180, 9).straight(4); t.gap(-3, -3, 180).straight(8).flag().straight(4).to(120, 3); return t;
};

export const meisterstueck = () => {
  const t = T(6, 4).straight(13).gap(3.4, 0.2).straight(7); t.peak(0.8, 3.4); t.straight(9); let x = curl(t, 3.3).x; t.gap(-13.5, 1).straight(8.2).kick(18, 7); at(t, x + 3, t.y + 0.6).straight(9);
  down(t, 5, 1.4, 1.2); t.to(-40, 5).straight(3).to(0, 6).straight(3).to(30, 6).straight(1); up(t, 4.6, -0.6, 1.3); t.gap(10, -0.4, -20).straight(3).to(0, 9).straight(11); x = curl(t, 3.3).x; down(t, -6.8, 6.6, 1.2);
  t.gap(-14.5, 1).straight(9).kick(18, 7); at(t, x + 3.4, t.y + 0.5).straight(5).gap(3.4, 0).straight(4).gap(3.6, 0).straight(12); return t.finish();
};

// ---- pinball: no right way and no wrong way, just down. Bumpers hurt nobody, only the landing counts ----
const chance = r => () => (r = r * 16807 % 2147483647) / 2147483647;
function bumpers(t, x0, x1, y0, y1, seed, wide = 4.7, high = 2.75) { // a field of round bumpers, no two rows alike
  const D = chance(seed), n = Math.floor((x1 - x0 - 3) / wide); let row = 0;
  for (let y = y0; y > y1; y -= high, row++) for (let i = 0; i <= n; i++) { const x = x0 + 2.6 + i * wide + (row & 1) * wide / 2 + (D() - 0.5) * 1.9; if (x < x1 - 2.4) at(t, x, y + (D() - 0.5)).peg(0, 0, 0.45 + D() * 0.55); }
  for (let y = y0 - high, k = 0; y > y1; y -= high * 2, k++) { at(t, x0, y).peg(0, 0, 1.2); at(t, x1, y - high * 0.6).peg(0, 0, 1.3); } // nobody slips down along the wall
}
const shaft = (t, x0, x1, top, low) => { wall(t, x0, top - 5, low); wall(t, x1, top + 3, low + 4.5); };

export const kreisregen = () => {
  const t = T(46, 3).straight(5).to(-20, 7).straight(1); shaft(t, 5, 31, 46, 11); bumpers(t, 5, 31, 39.4, 15, 7);
  return at(t, 5.1, 11.2, 270).to(350, 4).straight(20).to(0, 9).straight(12).finish();
};

export const trichter = () => { // from funnel to funnel, under every hole something decides: left or right, and once it is a point
  const t = T(46, 3).straight(7); shaft(t, 5, 31, 46, 9);
  [[17, 36.5], [12, 28.5], [23, 20.5]].forEach(([hole, y], i) => {
    at(t, 5.1, y + (hole - 7) * 0.42, -23).straight((hole - 7) / Math.cos(0.4)); t.walls.push(t.cur); t.cur = null;
    at(t, 30.9, y + (29 - hole) * 0.42, 203).straight((29 - hole) / Math.cos(0.4)); if (i < 2) t.walls.push(t.cur); t.cur = null;
    at(t, hole + (i - 1) * 0.3, y - 2.7); if (i === 1) up(t, 0, 0.7, 1.5); else t.peg(0, 0, 0.9); at(t, hole - 4, y - 4.6).peg(0, 0, 0.5); at(t, hole + 4, y - 4.6).peg(0, 0, 0.5);
  });
  return at(t, 5.1, 9.4, 270).to(351, 3).straight(19).to(0, 9).straight(11).finish();
};

export const rutsche = () => { // steep and long, and something always in the way
  const t = T(45, 3).straight(7).to(-35, 9), D = chance(11), c = Math.cos(35 * Math.PI / 180), s = Math.sin(35 * Math.PI / 180);
  for (let i = 0; i < 11; i++) { t.straight(4.6); const up = 2.6 + D() * 2.6, r = 0.5 + D() * 0.5; t.peg(s * up, c * up, r); if (i % 3 === 1) t.peg(-s * 0.2, -c * 0.2, 0.5); if (i % 2) t.peg(s * (up + 3.4), c * (up + 3.4), 0.7); }
  return t.to(0, 12).straight(4).kick(20, 8).gap(9, 0, -12).straight(3).to(0, 9).straight(9).finish();
};

export const ballbad = () => { // into the basin and out again
  const t = T(34, 3).straight(7).to(-16, 8).straight(1); shaft(t, 5, 27, 34, 9); bumpers(t, 5, 27, 27.5, 17, 5, 5.4, 3.2);
  at(t, 5.1, 9.5, 270).to(342, 4).straight(3).to(0, 7); const x = t.x, y = t.y; t.straight(9).to(24, 9).straight(3);
  for (let i = 0; i < 21; i++) t.ball(x - 1 + (i % 7) * 1.35 - t.x, y + 0.2 + Math.floor(i / 7) * 1.3 - t.y, 0.45 + (i * 5 % 3) * 0.08);
  return t.gap(6, -1, 0).straight(12).finish();
};

export const grossersturz = () => { // down, over the edge, and down once more past the points
  const t = T(46, 3).straight(5).to(-20, 7).straight(1); wall(t, 5, 41, 27); wall(t, 27, 49, 33.5); bumpers(t, 5, 27, 39.4, 32, 3);
  at(t, 5.1, 28, 270).to(350, 4).straight(17).to(0, 7).straight(2).kick(12, 8);
  wall(t, 60, 40, 8); wall(t, 35, 24, 8); bumpers(t, 36, 60, 20.5, 9, 9, 5.2, 3.1); for (const [px, py, r] of [[42.6, 15.4, 1.7], [53.4, 12.4, 1.9]]) { t.pegs = t.pegs.filter(p => Math.hypot(p.x - px, p.y - py) > r + 1.9); at(t, px, py); up(t, 0, r, r); } // two points in the middle of the rain
  return at(t, 34, 5.6, -8).straight(25).to(0, 9).straight(12).finish();
};
