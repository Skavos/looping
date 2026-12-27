// Ten short tracks for in between, a good ride takes 8 to 14 seconds and one clear idea per track that is raised once: bowls, domes, open rings, hanging walls, a tower. One sees at once what to do, and tries again at once.
import { Track } from './track.js';
const T = (h, x) => { const t = new Track(h, x); t.fence = 1.5; t.goal = true; return t; };
const at = (t, x, y, deg = 0) => t.gap(x - t.x, y - t.y, deg), up = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy - r, r, n, 90), down = (t, dx, dy, r = 1.2, n = 3) => t.star(dx, dy + r, r, n, -90);
const dome = (t, deg, r) => t.to(deg, 4.4).to(-deg, r).to(0, 4.4); // a round roof with steep sides and a round foot
const bowl = (t, deg, r, len, out = deg) => t.to(-deg, r).straight(len).to(out, r * 1.25).straight(len * 0.7); // down one side and up the other
const ring = (t, dx, dy, r) => { const { x, y, a } = t, X = x + dx, Y = y + dy, c = Math.sin(0.92) * r, h = Math.cos(0.92) * r; at(t, X - c, Y - h, -52.7).to(22, r); at(t, X + c, Y + h, 127.3).to(232.7, r); t.cur = null; t.x = x; t.y = y; t.a = a; return t; }; // an open ring in the air: in on the left, out on the right; whoever is too slow lands inside it and rides on

// ---- mountains ----
export const taeler = () => { // deep valleys, let it run, and the far side throws you over
  const t = T(20).straight(9), valley = (w, h, up) => t.land(w, s => -h * Math.sin(Math.PI * s) ** 2 - up * s); valley(42, 7.5, 1); t.straight(5); valley(50, 11, 2); t.straight(4).kick(18, 9).gap(8, -1, -18).straight(6).to(0, 10).straight(4);
  t.land(64, s => -9 * Math.sin(Math.PI * s) ** 2 + 3.4 * Math.sin(2 * Math.PI * s) ** 2 - 1.5 * s); t.straight(4); valley(46, 10, -1); t.straight(3).kick(24, 9); return t.gap(12, -1.4, -24).straight(6).to(0, 10).straight(6).finish(); // the third one has a hill in the middle
};
export const kuppeln = () => { // round tops, each steeper than the one before; whoever is too fast flies past the way down
  const t = T(3).straight(12); for (const [deg, r, rest] of [[34, 7, 5], [42, 7.4, 5], [50, 8, 7], [36, 6, 2.4], [36, 6, 2.4], [36, 6, 7], [54, 8.6, 6]]) { dome(t, deg, r); t.straight(rest); } return t.finish();
};
export const steinring = () => { // through four open rings
  const t = T(22).straight(12).kick(20, 9); ring(t, 5.4, 1.4, 5.6); t.gap(9.4, -1, -22).straight(6.6).to(0, 10).straight(8).kick(24, 9); ring(t, 6, 1.6, 5.3); t.gap(11, -1.2, -25).straight(6.4).to(0, 10).straight(4); t.land(34, s => -5 * Math.sin(Math.PI * s) ** 2 - 1.5 * s);
  t.straight(5).kick(24, 9); ring(t, 6, 1.6, 5.3); t.gap(11, -1.2, -25).straight(6.4).to(0, 10).straight(9).kick(28, 9); ring(t, 6.6, 2, 5.2); return t.gap(12, -1.4, -28).straight(10).to(0, 10).straight(6).finish();
};
export const felswand = () => { // over the edge, against the rock on the other side and down along it, almost straight, three times
  const t = T(56).straight(2); t.gap(4.6, -1.6, -46).straight(1).to(-68, 9).straight(2.4).to(0, 9).straight(5).to(24, 9).straight(3).to(8, 9).straight(0.4); t.gap(15, -5.4, -48).straight(4).to(-68, 12).straight(2).to(0, 12).straight(10);
  t.land(24, s => 4 * Math.sin(Math.PI * s) ** 2).straight(4).to(24, 9).straight(3).to(8, 9).straight(0.4); t.gap(15.4, -6, -50).straight(5).to(-70, 12).straight(3).to(0, 12).straight(12); return t.land(26, s => 4.4 * Math.sin(Math.PI * s) ** 2).straight(8).finish();
};
export const gipfel = () => { // up to the sharp summit, a very long flight down, and once more, higher
  const t = T(10).straight(11).slope(4, 38, 6).straight(3).slope(5, 48, 6).straight(4).to(26, 7).straight(0.5); up(t, 5, -1.4, 1.5); t.gap(11, -5, -40).straight(8).to(0, 11).straight(9);
  t.slope(5, 44, 6).straight(3).slope(4, 40, 6).straight(3.4).slope(4, 48, 6).straight(4).to(28, 7).straight(0.5); up(t, 5.4, -1.8, 1.5); return t.gap(12, -6.4, -42).straight(10).to(0, 12).straight(6).kick(14, 9).gap(7, -1.4, -16).straight(3).to(0, 9).straight(5).finish();
};

// ---- lagoon ----
export const bruecken = () => { // bridges over the canals, and some have no middle
  const t = T(3).straight(10), all = list => { for (const [w, h] of list) { t.land(w, s => h * Math.sin(Math.PI * s) ** 1.6); t.straight(2.6); } }, open = (deg, dx) => t.to(deg, 6).straight(1.4).gap(dx, 0, 4 - deg).straight(1.6).to(0, 6);
  all([[10, 2.2], [9, 2.4], [11, 3.4], [9.4, 2.8]]); open(34, 7.4).straight(7); all([[13, 4.2], [9, 2.4], [9, 2.4]]); open(30, 6.8).straight(4); all([[14, 4.6]]); t.straight(3); return open(38, 9).straight(6).finish();
};
export const gondeln = () => { // from boat to boat: each is a bowl whose bow throws you into the next one
  const t = T(23.5).straight(12).kick(12, 8), boat = (dx, dy, len, bow) => { t.gap(dx, dy, -42).straight(0.8).to(0, 5.4).straight(len).to(bow, 6).straight(0.3); }; boat(4.4, -0.8, 4.4, 26); boat(5, -1, 5, 28); boat(5.4, -1, 5.4, 28);
  t.gap(5.4, -1.2, -32).straight(3).to(0, 8).straight(5); t.land(16, s => 2.4 * Math.sin(Math.PI * s) ** 1.6); t.straight(5).kick(14, 8); boat(4.6, -0.8, 5, 28); boat(5.6, -1, 5.4, 30); boat(6.2, -1.4, 5.8, 32); return t.gap(7.2, -1.8, -34).straight(3).to(0, 8).straight(5).finish(); // a quay between them to take breath
};
export const glockenturm = () => { // over two roofs, down inside the tower, from side to side, and out across the square
  const t = T(35.5, 4).straight(8); for (const h of [2.4, 3]) { t.to(32, 5).straight(h).to(-32, 5).straight(h).to(0, 5).straight(3); } t.straight(2); const x0 = t.x + 3, x1 = x0 + 17; at(t, x1, t.y + 1, 270).straight(2).to(200, 5).straight(6);
  at(t, x0, t.y + 0.6, 270).straight(2).to(340, 5).straight(6); at(t, x1, t.y + 0.6, 270).straight(2).to(200, 5).straight(6); at(t, x0, t.y + 0.6, 270).straight(2).to(340, 5).to(0, 8).straight(9); t.land(20, s => 3 * Math.sin(Math.PI * s) ** 2); t.straight(4).kick(24, 8); return t.gap(8, -0.6, -22).straight(3).to(0, 9).straight(6).finish();
};
export const pfaehle = () => { // over the mooring posts, whose tops are pointed: leave late, land early
  const t = T(13).straight(12).kick(20, 8); up(t, 4.4, 0.2, 1.5); t.gap(8.6, -0.4, -18).straight(2.4).to(0, 8).straight(8).kick(28, 7); up(t, 4, 0.4, 1.3); up(t, 7, 0, 1.3); t.gap(10.6, -0.8, -24).straight(3).to(0, 8).straight(5);
  t.land(18, s => 3 * Math.sin(Math.PI * s) ** 2); t.straight(5).kick(22, 8); up(t, 4.6, 0.2, 1.5); t.gap(9, -0.4, -20).straight(3).to(0, 8).straight(6).to(-34, 7).straight(4).to(36, 8).straight(0.8); up(t, 5.4, 1, 1.4); down(t, 6.4, 5.8, 1.4); return t.gap(13, -0.4, -28).straight(4).to(0, 9).straight(5).finish();
};
export const canalGrande = () => { // everything at once: bridges, a bowl, a bridge without a middle, and a bend that throws you back onto the line above, home backward
  const t = T(14.5, 3).straight(8); t.land(12, s => 2.6 * Math.sin(Math.PI * s) ** 1.6); t.straight(2.6); t.land(14, s => 3.8 * Math.sin(Math.PI * s) ** 1.6); t.straight(3); bowl(t, 40, 7, 2, 24); t.gap(6.4, -0.6, -24).straight(4).to(0, 9).straight(6);
  t.land(20, s => -4 * Math.sin(Math.PI * s) ** 2 - s); return t.straight(3).to(26, 7).straight(0.8).gap(7, -0.4, -22).straight(3).to(0, 8).straight(38).to(118, 4.4).gap(-3, 1, 184).straight(8).to(196, 9).straight(5).to(180, 9).straight(9).flag().straight(4).to(130, 4);
};
