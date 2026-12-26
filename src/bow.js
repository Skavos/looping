// The rainbow track: five very hard tracks high above the sea, with nothing under them. Made of arches, a swing, islands and a pot, and short, because one falls often.
import { Track } from './track.js';
const T = (h, x) => { const t = new Track(h, x); t.fence = 1.5; t.goal = t.bow = true; return t; }; // bow: the moulding is painted in the seven colours
const up = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy - r, r, n, 90), down = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy + r, r, n, -90), at = (t, x, y, deg = 0) => t.gap(x - t.x, y - t.y, deg);

// arch after arch, each steeper than the one before, and the hole always lies where one is fastest
export const brueckenbogen = () => {
  const t = T(19.4).straight(9), arch = (deg, r, len, fall) => t.to(deg, 7).straight(len).to(-fall, r).straight(1.6), hole = (dx, deg) => t.gap(dx, -dx * Math.tan(deg * Math.PI / 180) - 0.9, -deg * 0.8);
  t.to(-30, 7).straight(2.4); arch(30, 9, 1, 34); hole(4, 34); arch(38, 8, 1.6, 40); hole(4.4, 40); arch(45, 7, 2.2, 44); hole(4.8, 44); arch(50, 6, 2.6, 44);
  return t.to(28, 9).straight(0.6).gap(13, 0.6, -24).straight(4).to(0, 9).straight(6).finish();
};

// two bowls with steep sides: out of them it goes straight up, and the way on is only a step away. Whoever comes in too slowly swings back and tries again
export const schaukel = () => {
  const t = T(12).straight(7); t.to(-62, 5).straight(2.4).to(68, 7.5).straight(3.2);
  t.gap(1.8, 0.3).straight(6.5); t.to(-70, 5).straight(2).to(74, 6.4).straight(3.4); down(t, -6.6, 1.8, 1.3); t.gap(1.6, 0.3).straight(8);
  t.kick(26, 7).gap(9.5, 0.4, -16).straight(3).to(0, 8).straight(5); return t.finish();
};

// seven islands, one for every colour, each smaller than the one before
export const siebenFarben = () => {
  const t = T(14).straight(13), D = [[4, 0.2, 5.6], [4.2, 0.3, 5.2], [4.4, -1.2, 4.8], [4.2, 0.4, 4.4], [4.8, -1.6, 4.1], [4.2, 0.2, 3.8], [5, -1, 3.6]];
  D.forEach(([dx, dy, len], i) => { t.gap(dx, dy, i % 2 ? 0 : 8).straight(len / 2); t.to(i % 2 ? 0 : -8, 8).straight(len / 2); if (i === 2 || i === 5) down(t, 1.9, 3.1, 1.1); if (i === 4) up(t, 2.2, -1.1, 1.1); });
  t.gap(5.4, -0.8, -10).straight(3).to(0, 9).straight(6).to(-36, 7).straight(3).to(34, 8).straight(0.8); up(t, 6.4, 0.6, 1.4); down(t, 7, 6.6, 1.3); // and with all the swing between two points
  return t.gap(14.5, -0.8, -28).straight(4).to(0, 9).straight(7).finish();
};

// over the outer arch, down behind it, and back beneath the inner one without looking
export const doppelbogen = () => {
  const t = T(33, 2).straight(8).to(-40, 7).straight(4).to(52, 9).straight(2).to(-52, 10).straight(3), x = t.x, y = t.y;
  at(t, x + 7.2, y + 11, 270).straight(15.6).to(196, 4.6).straight(5); down(t, -2.4, 3, 1.1); t.to(168, 9).straight(2.4); up(t, -2.4, -1.7, 1.1); t.gap(-5, -0.6, 196).straight(4).to(180, 8).straight(3); t.gap(-1.6, -3.4, 200); const x1 = t.x, y1 = t.y; t.to(180, 9).straight(3).to(98, 4).straight(1.4); // the wall at the end turns one round, so high that nobody flies over it and leaves out the inner arch
  at(t, x1 + 2.6, y1 - 3.4, -48).straight(4).to(0, 7).straight(5).to(26, 8).straight(0.5); down(t, 4.6, 4.2, 1.2); t.gap(10, -0.8, -20).straight(3).to(0, 8).straight(9).to(52, 7).to(-46, 8).straight(2).to(0, 8).straight(5); return t.finish();
};

// everything once more, and at its end the pot
export const goldtopf = () => {
  const t = T(19, 4).straight(14), x = t.to(118, 3.4).x; t.gap(-13.5, 1).straight(8.4).kick(18, 7); at(t, x + 2.8, t.y + 0.6).straight(8); // up in a half loop
  t.to(-42, 7).straight(4).to(46, 8).straight(1.6).to(-44, 7).straight(1.6).gap(4.8, -5.4, -36).to(30, 8).straight(0.8); up(t, 5.4, -0.6, 1.3); down(t, 5.8, 5, 1.2); // an arch, a hole, and between two points
  t.gap(12, -1.4, -26).straight(3).to(0, 8).straight(5).gap(4.4, 0.2).straight(3.2).gap(4.6, -0.4).straight(8).to(-34, 7).straight(4).to(40, 8).straight(0.8);
  const x0 = t.x + 5.4, y0 = t.y - 2; at(t, x0 + 12, y0 + 1.4, 268).straight(2.2).to(180, 4).straight(4.2).flag().straight(0.8).to(94, 4).straight(1.6); // the pot
  const s = [[12.7, -0.4], [12.9, -3], [12, -5.4], [9.6, -7.4], [2.4, -7.4], [0, -5.4], [-0.9, -3], [-0.7, -0.4]].map(([x, y]) => [x - (t.x - x0), y + 1.4 + y0 - t.y]); t.sketch(s); // its belly and its feet
  for (const x of [2.6, 8.4]) t.sketch([[x, -7.3], [x - 0.5, -8.6], [x + 1.5, -8.6], [x + 1, -7.3]].map(([a, b]) => [a - (t.x - x0), b + 1.4 + y0 - t.y])); return t;
};
