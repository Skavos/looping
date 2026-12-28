// Fifteen short tracks for the three paintings that came with three famous pieces: the angel (Swan Lake), the storm over Toledo (the Mountain King), the bullfight (Carmen).
// Like those in short.js: 8 to 14 seconds, one clear idea that is raised once, and the picture says which: falling and feathers, roofs and lightning, arena and horns.
import { T, at } from './short.js';
const rad = Math.PI / 180, hump = s => Math.sin(Math.PI * s) ** 2;
const horn = (t, dx, dy, r = 1.3) => t.star(dx, dy - r, r, 3, 90), drop = (t, dx, dy, r) => t.peg(dx, dy, r);

// ---- the fallen angel ----
export const absturz = () => { // over the edge three times, each time deeper, and the slope catches you
  const t = T(55).straight(11).kick(8, 9); t.gap(6.4, -3.6, -38).straight(4).to(0, 11).straight(7).kick(10, 9); t.gap(8.6, -7, -48).straight(6).to(0, 12).straight(9); t.land(20, s => 3.4 * hump(s)); t.straight(4).kick(12, 9);
  return t.gap(11.4, -12.4, -56).straight(9).to(0, 14).straight(12).to(16, 10).straight(0.6).gap(9, -1, -18).straight(4).to(0, 9).straight(7).finish();
};
export const fluegel = () => { // up along the front of the wing, and down over its feathers
  const t = T(12.5).straight(11), wing = (w, h, n, d) => { t.land(w, s => h * Math.sin(Math.PI / 2 * s) ** 2); t.to(-10, 8).straight(1.2); for (let i = 0; i < n; i++) t.gap(1.9, -h / n * 0.5 - d, -6 - i * 5).straight(3.1); t.to(0, 9); };
  wing(17, 6, 4, 0.3); t.straight(8); wing(22, 9.4, 6, 0.4); return t.straight(8).kick(22, 9).gap(9, -0.6, -20).straight(4).to(0, 9).straight(6).finish();
};
export const traenen = () => { // three drops, each bigger: in at the point, around the bottom and out again
  const t = T(34).straight(10), tear = (r, deep, out, dx) => { t.to(-58, 5.4).straight(deep).to(out, r).straight(0.7); drop(t, dx / 2, 3.4 + r * 0.1, r * 0.16); t.gap(dx, -0.8, -out * 0.8).straight(2.4).to(0, 9); };
  tear(6, 1.4, 30, 5.6); t.straight(7); tear(7.4, 3.4, 32, 7.2); t.straight(8); tear(9, 5.6, 32, 8.8); return t.straight(9).finish();
};
export const federn = () => { // light as they are: hollow, short and hanging in the air, from one to the next
  const t = T(37.5).straight(11).kick(9, 9), feather = (dx, dy, from, to, len) => t.gap(dx, dy, from).to((from + to) / 2, 7).straight(len).to(to, 7).straight(0.3);
  feather(4.6, -1.6, -34, 14, 4); feather(5.4, -2.2, -36, 16, 4.6); feather(6.4, -2.4, -36, 20, 5); t.gap(8, -2.6, -34).straight(2).to(0, 9).straight(8); t.land(16, s => 2.8 * hump(s)); t.straight(3).kick(14, 9);
  feather(5.6, -2, -36, 18, 4.6); feather(6.8, -2.4, -38, 22, 5); feather(8, -2.8, -38, 24, 5.4); return t.gap(9.4, -3, -36).straight(3).to(0, 10).straight(7).finish();
};
export const himmelsleiter = () => { // step by step up into the sky, and from the last one all the way down
  const t = T(12.5).straight(12); for (const h of [2.6, 3, 3.4]) t.slope(h, 42, 5).straight(4.6); t.slope(4, 46, 5.4).straight(3.4).kick(16, 8); drop(t, 5, 3.6, 0.7);
  t.gap(10.4, -6, -52).straight(12).to(0, 13).straight(7); t.land(18, s => 4 * hump(s)); return t.straight(5).kick(26, 9).gap(11, -0.8, -24).straight(4).to(0, 9).straight(6).finish();
};

// ---- the storm over Toledo ----
export const gassen = () => { // over the roofs and down into the narrow lanes between them
  const t = T(12).straight(11), lane = (d, w) => { t.to(-66, 3.4).straight(d).to(0, 4.2).straight(w).to(50, 4.6).straight(d * 1.05).to(0, 4).straight(3.6); }, roof = (h, a = 34) => { t.to(a, 5).straight(h).to(-a, 3.6).straight(h).to(0, 5).straight(3); };
  roof(2.2); lane(1.4, 3); roof(3); lane(2.6, 3.4); roof(3.8, 38); return t.straight(3).kick(24, 8).gap(9.4, -1, -22).straight(4).to(0, 9).straight(6).finish();
};
export const stadtmauer = () => { // from battlement to battlement, first close together, then up and down
  const t = T(11).straight(13).kick(8, 9, 0.2); for (const [dx, dy, l] of [[2.6, -0.1, 4.4], [2.8, 0, 4.2], [3, -0.2, 5], [3.2, -0.9, 5], [3.4, -0.9, 6]]) t.gap(dx, dy).straight(l); t.slope(3, 38, 5.4).straight(3.6).kick(8, 9, 0.2);
  for (const [dx, dy, l] of [[3.6, -0.5, 5], [4, -1.1, 5.4], [4.4, -1.2, 8]]) t.gap(dx, dy).straight(l); return t.to(-34, 7).straight(5).to(26, 9).straight(0.6).gap(11.4, 0.4, -22).straight(4).to(0, 9).straight(6).finish();
};
export const wolkenbruch = () => { // the line falls like lightning: steep, flat, steeper, flat
  const t = T(47).straight(10), bolt = (a, l, b, k) => t.to(-a, 3.6).straight(l).to(b, 5.4).straight(k); bolt(34, 3, 4, 5); bolt(42, 4, 6, 5.4); bolt(48, 5, 12, 3); t.gap(6.6, -3.4, -44).straight(3).to(4, 9).straight(5); t.land(17, s => 3 * hump(s)); t.straight(3);
  bolt(46, 4, 6, 5.4); bolt(54, 5.4, 16, 2.4); return t.gap(9.6, -4.4, -42).straight(5).to(0, 11).straight(8).finish();
};
export const schlucht = () => { // down to the river and up the rock on the other side, then over a bridge that has lost its middle
  const t = T(29.5).straight(11).to(-64, 7).straight(7).to(0, 9).straight(3).to(50, 9).straight(6.4).to(0, 6).straight(6); t.kick(18, 8).gap(7, -0.6, -18).straight(3).to(0, 9).straight(9);
  t.to(-58, 9).straight(8).to(34, 11).straight(0.8); horn(t, 5, 0.3, 1.4); return t.gap(10.8, -2, -32).straight(4).to(0, 10).straight(7).finish();
};
export const bergkoenig = () => { // into the mountain, in the dark, and it goes faster and faster until it spits you out
  const t = T(35.5).straight(9).to(-24, 7).straight(3); t.cave(c => c.dark(q => { q.straight(2).to(0, 9).straight(3).waves(2, 9, 1.4).straight(2).to(-34, 8).straight(4).to(0, 9).waves(2, 8, 1.5).straight(2).to(-44, 8).straight(5).to(0, 10).waves(2, 8.6, 1.8).straight(3).to(-52, 9).straight(6).to(0, 11).straight(3); }), 5.6, 0.2, 7);
  return t.to(28, 11).straight(0.8).gap(14, -0.8, -28).straight(5).to(0, 11).straight(9).finish();
};

// ---- the bullfight ----
export const arena = () => { // round and round: three bowls, and over the wooden fence into the next one
  const t = T(26.5).straight(10), ring = (r, len, out, dx) => t.to(-46, r).straight(len).to(0, r).straight(3).to(out, r).straight(len * 0.6).gap(dx, -0.4, -out * 0.8).straight(2).to(0, 8).straight(5);
  ring(7, 2, 32, 6.4); ring(8, 4, 38, 8.8); ring(9.4, 6, 42, 12); return t.straight(5).finish();
};
export const hoerner = () => { // over the horns, which stand in pairs and come closer
  const t = T(14.5).straight(13).kick(24, 8), pair = (dx, w, h) => { horn(t, dx, h); horn(t, dx + w, h); }; pair(3.8, 2.2, 0.2); t.gap(10, -0.4, -22).straight(3.4).to(0, 9).straight(9).kick(28, 8); pair(4.4, 2.6, 0.9); t.gap(11.6, -0.6, -26).straight(3.6).to(0, 9).straight(5);
  t.to(-36, 7).straight(5).to(34, 9).straight(0.8); pair(5.4, 3, 1.7); return t.gap(14.4, 0, -30).straight(5).to(0, 10).straight(7).finish();
};
export const rotestuch = () => { // the cloth swings before you, higher every time: gently up and suddenly away
  const t = T(18.5).straight(11), fold = (h, len) => { t.land(len, s => h * (1 - Math.cos(Math.PI * s)) / 2); t.to(-68, 1.8).straight(h * 0.62).to(0, 3.6 + h * 0.4).straight(3.4); }; fold(1.8, 8); fold(2.6, 10); fold(3.5, 12); fold(4.6, 14); t.straight(4); fold(5.8, 16);
  return t.straight(5).kick(22, 9).gap(9.6, -0.4, -20).straight(4).to(0, 9).straight(6).finish();
};
export const ansturm = () => { // the bull storms, turns and storms again: the wall throws you back onto the line above, and it goes home backward, over the start and past it, so nothing stands in the way
  const t = T(6, 25).straight(12); t.land(12, s => 1.6 * hump(s)); t.straight(8).to(118, 4.4).gap(-3, 1, 184).straight(8).to(198, 9).straight(8).to(180, 9).straight(3);
  return t.to(170, 9).straight(1.4).to(191, 9).straight(7.2).to(176, 9).straight(0.6).gap(-4.4, -2.2, 197).straight(5.5).to(180, 10).straight(6).flag().straight(3).to(140, 4);
};
export const toreador = () => { // all of it once more: the run, the horns, the bowl, the leap over the fence
  const t = T(36.5).straight(10).to(-40, 8).straight(6).to(24, 10).straight(0.6); horn(t, 5.4, 0.7, 1.4); t.gap(12.4, -0.8, -26).straight(3).to(0, 10).straight(5); t.to(-48, 7).straight(4).to(0, 8).straight(2).to(44, 8).straight(5).to(-44, 4.4).straight(3).to(0, 8).straight(5);
  t.land(15, s => 3.4 * hump(s)); t.straight(3).to(-50, 8).straight(8).to(38, 11).straight(1.2); drop(t, 7.6, 5.6, 0.9); return t.gap(18, -1, -36).straight(6).to(0, 11).straight(9).finish();
};
export const SHOW = { absturz, fluegel, traenen, federn, himmelsleiter, gassen, stadtmauer, wolkenbruch, schlucht, bergkoenig, arena, hoerner, rotestuch, ansturm, toreador };
