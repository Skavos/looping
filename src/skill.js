// The passages of the endless track that reward whoever rides well, and the ways up.
// The hard road always runs above an easy one: whoever slips off it lands on ordinary ground and rides on. At its end hangs a heart, one more life.
// Holding the gas seldom brings the heart: one has to brake in time, land on something short or jump with just the right speed (tools/hearts.mjs measures it).
// The ways up have no holes either. Whoever jumps well stays fast, whoever does not climbs, at 52 degrees or less.
import { reach, under } from './steep.js';

const rad = Math.PI / 180, soft = s => s * s * s * (s * (s * 6 - 15) + 10), hump = s => Math.sin(Math.PI * s) ** 2;

// Up a ramp of a degrees. high(q) draws the hard road, beginning at the edge of the ramp. The easy one runs so far below it that nobody ever hits his head, right to where the hard one ends.
const AIR = 3.5;
function above(t, G, a, high, { deep = 4, n = 2, h = 0.8, r = 7 } = {}) {
  t.kick(a, r); const { x, y } = t; let end = t; t.way(q => { high(q); end = { x: q.x, y: q.y }; });
  t.gap(0.7, -deep, -32).straight(1.5).to(0, 7).straight(1.5); const y0 = t.y, len = Math.max(16, end.x - t.x + 4), up = Math.max(-2.5, Math.min(len * 0.3, end.y - AIR - y0));
  t.land(len, s => up * soft(s) - h * hump(s * n)); t.ways.push({ x0: x - 1, x1: end.x + 2 }); under(t, x, y, a, G, 30); under(t, end.x, end.y, 0, G, 30).straight(5 * G);
}

// The next piece of a hard road, d further and h higher. Its front bends down like a runner: who comes a little too low meets it with the wheels and rolls up, not with the helmet.
const on = (u, d, h) => u.gap(d - 1.1, h - 0.86, 44).straight(0.3).to(0, 2.3);

export const SKILL = {
  // ---- the hard road above ----
  zinnen: { still: 1, make(D, G, v) { const q = Math.sqrt(G), a = D.of(18, 23), dx = D.of(3.8, 4.8) * q, n = D.int(1, 3), all = Array.from({ length: n }, () => [D.of(2.4, 3.2 + v * 0.6) * q, D.of(-0.5, 0.2), D.of(3.2, 4.4 - v * 0.4) * q]), first = D.of(6, 8) * q, long = D.of(6.5, 8) * q, c = D.of(23, 31), d = D.of(2.8, 3.6) * q, h1 = D.of(-0.2, 0.4), l = D.of(3.2, 4.2) * q; return t => above(t, G, a, u => { on(u, dx, 0.3).straight(first); for (const [d, h, l] of all) on(u, d, h).straight(l); on(u, d, 0).straight(long).to(c, 2.6); on(u, d, h1).straight(l).to(-24, 3).heart(-1.5, 1.05); }); } }, // battlements: one after the other at full speed, and then slowly onto the last
  landeplatz: { still: 1, make(D, G, v) { const q = Math.sqrt(G), a = D.of(27, 35), dx = D.of(3, 3.9) * q, l = D.of(5.6, 7 - v * 0.8) * q, up = D.of(-0.4, 0.6), edge = D.of(16, 30); return t => above(t, G, a, u => { on(u, dx, up).straight(l).to(edge, 1.8).heart(-1.5, 0.7); }, { n: 1 }); } }, // a short platform: whoever keeps the gas flies over it
  leiter: { still: 1, make(D, G, v) { const q = Math.sqrt(G), a = D.of(22, 28), n = D.int(2, 3), all = Array.from({ length: n }, (_, i) => [D.of(3, 3.8) * q, D.of(0.45, 0.8 + v * 0.4), (i < n - 1 ? D.of(7, 9) : D.of(3.4, 4.6)) * q, D.of(26, 34)]); return t => above(t, G, a, u => { all.forEach(([d, h, l, b], i) => { on(u, d, h).straight(l); if (i < n - 1) u.to(b, 4).straight(0.2); }); u.to(-24, 3).heart(-1.5, 1.05); }, { n: 3 }); } }, // from step to step, each one higher
  bogen: { still: 1, make(D, G, v) { const q = Math.sqrt(G), a = D.of(18, 23), n = D.int(3, 4), b = D.of(27, 33 + v * 3), r = D.of(3.6, 4.8) * q, d = D.of(0.9, 1.2 + v * 0.3) * q, dx = D.of(3.8, 4.8) * q, l = D.of(3.4, 4.4) * q; return t => above(t, G, a, u => { on(u, dx, 0.3).straight(6 * q); for (let i = 0; i < n; i++) { u.to(b, 2.4); u.to(-b, r); u.gap(d, 0, b * 0.8); } u.to(0, 4).straight(l).to(-24, 3).heart(-1.5, 1.05); }); } }, // the arches of a bridge, too round for full speed
  hochsprung: { still: 1, make(D, G, v) { const a = D.of(38, 47), r = D.of(6, 7.5), s = D.of(0.68, 0.84) * 14.9, lean = D.of(0.42, 0.6), k = Math.tan(a * rad), g = 9.6 / G, w = s * Math.cos(a * rad) * s * Math.sin(a * rad) / g * lean * 2, at = w * k - g * w * w / 2 / (s * Math.cos(a * rad)) ** 2, back = D.of(24, 32), l = D.of(5, 9); return t => { t.straight(9).to(a, r).straight(0.6).heart(w, at + 0.5); const { x, y } = t; t.to(-back, 2.4).straight(l).to(0, 10); under(t, x, y, a, G, 30).straight(9 * G); }; } }, // it hangs high up in the arc of a jump with just the right speed
  // ---- rhythm ----
  rhythmus: { still: 1, make(D, G, v) { const n = D.int(3, 5), a = D.of(19, 25 + v * 4), all = Array.from({ length: n }, (_, i) => [D.of(4.4, 6.4 + v) * G + i * 0.5, D.of(0.5, 1.5)]); return t => { t.straight(6); for (const [d, l] of all) t.to(a, 5).over(d, 0, -a).straight(0.6).to(0, 5).straight(l); t.straight(9 * G); }; } }, // table after table: jump each one and stay fast, or roll over all of them
  // ---- up ----
  treppauf: { still: 1, up: 3, make(D, G, v) { const n = D.int(3, 5), a = D.of(24, 32), all = Array.from({ length: n }, () => [D.of(1.6, 2.8 + v * 0.6), D.of(44, 51), D.of(5.5, 9)]); return t => { t.straight(4); for (const [h, b, l] of all) t.to(a, 6).straight(0.4).to(-20, 1.6).to(b, 2.6).straight(Math.max(0.3, (h - 0.9) / Math.sin(b * rad))).to(0, 1.8).straight(l); t.straight(4 * G); }; } }, // jump from floor to floor, or climb each one
  aufstieg: { up: 4, make(D, G, v) { const n = D.int(2, 4), all = Array.from({ length: n }, () => [D.of(3.5, 7 + v * 2), D.of(28, 42 + v * 6), D.of(3, 9), D.int(0, 2)]); return t => { t.straight(3); for (const [h, a, l, k] of all) { t.slope(h, a, 6); if (k === 0) t.straight(l); else if (k === 1) t.land(l + 4, s => -1.1 * hump(s)).straight(1); else t.land(l + 5, s => 0.55 * (1 - Math.cos(4 * Math.PI * s)) / 2).straight(1); } t.straight(3); }; } }, // a real climb, with terraces to take a breath and swing
  mauer: { still: 1, up: 4, make(D, G, v) { const n = D.int(3, 5), all = Array.from({ length: n }, () => [D.of(2, 3.6 + v * 0.6), D.of(47, 52), D.of(3.4, 5.5)]); return t => { t.straight(6); for (const [h, a, l] of all) t.to(a, 2.4).straight(h).to(0, 1.6).straight(l); t.straight(3); }; } }, // steep walls with narrow ledges
  welle: { up: 4, make(D, G) { const dy = D.of(12, 24), len = dy * D.of(2.3, 3), n = D.int(3, 5), h = Math.min(D.of(0.9, 1.9), 0.38 * len / 2 / Math.PI / n); return t => { t.straight(2).land(len, s => dy * soft(s) + h * Math.sin(2 * Math.PI * n * s) * Math.sin(Math.PI * s)).straight(5); }; } }, // up in long waves
};
for (const k of ['zinnen', 'landeplatz', 'leiter', 'bogen', 'hochsprung', 'rhythmus', 'treppauf', 'mauer', 'aufstieg', 'welle']) SKILL[k].fast = 1;
export const HEARTS = ['zinnen', 'landeplatz', 'leiter', 'bogen', 'hochsprung'], CLIMBS = ['treppauf', 'aufstieg', 'mauer', 'welle'];
