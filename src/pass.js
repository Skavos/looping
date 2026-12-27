// The passages of the endless track one has to think about: shafts, circles overhead, thin ground, kerbs, and long flights with time for a trick.
// At a moderate pace the first vehicle gets through all of them. Holding the gas is what makes them hard.
import { reach, under, brink } from './steep.js';
import { above, on } from './skill.js';

const rad = Math.PI / 180, hump = s => Math.sin(Math.PI * s) ** 2, at = (t, x, y, deg = 0) => t.gap(x - t.x, y - t.y, deg);

export const PASS = {
  // ---- falling, half of it backward ----
  kamin: { still: 1, from: 2, down: 4, make(D, G, v) { if (G > 1.4) return null; const n = v > 0.6 && D.yes(0.5) ? 3 : D.int(1, 2), w = D.of(14, 17), hole = D.of(4.8, 5.6), first = D.of(1.2, 2.4), all = Array.from({ length: n }, () => [D.of(11, 17), D.of(3.9, 4.7)]), out = D.of(-9, -4), night = D.yes(v * 0.2); return t => {
    t.straight(9); const { x, y } = t, xr = x + w, l = w - hole; let h = y - first, low = false, shut = 0; // low: the side the shelf leads to is the right one
    for (const [a, d] of all) { const r = 3.2, foot = r * (1 - Math.sin(a * rad)); if (low) { const top = shut++ ? h + d - 0.4 : y - 0.7; at(t, x, top, -90).straight(Math.max(0.3, top - h - r)).to(-a, r).straight((l - foot) / Math.cos(a * rad)); } else at(t, xr, h === y - first ? y + 3.6 : h + d - 0.4, -90).straight(h === y - first ? 3.6 + first - r : Math.max(0.3, d - 0.4 - r)).to(180 + a, r).straight((l - foot) / Math.cos(a * rad)); h = t.y - d; low = !low; }
    if (!low) at(t, xr, h + 9, -90).straight(4); { const top = shut ? h + 3.2 : y - 0.7; at(t, x, top, -90).straight(top - h - 2.8); } t.to(out, 2.8).straight(w + 2).to(0, 9).straight(13 * G); t.ways.push({ x0: x - 1, x1: xr + 3 }); if (night) t.darks.push({ x0: x + 1, x1: xr + 2 });
  }; } }, // from shelf to shelf, like a marble
  // ---- stay low ----
  laternen: { from: 1, make(D, G, v) { const n = D.int(3, 5), w = D.of(12, 16) * Math.sqrt(G), h = w * D.of(0.14, 0.2), all = Array.from({ length: n }, () => [D.of(-0.1, 0.2), D.of(2.9, 3.4) - v * 0.4, D.of(0.45, 0.95)]); return t => { t.straight(4); const { x, y } = t; t.land(n * w, s => h * hump(s * n)); all.forEach(([q, free, r], i) => t.peg((i + 0.5 + q) * w + x - t.x, y - t.y + h + free + r, r)); t.straight(9 * G); }; } }, // lanterns over the waves: who flies meets them
  // ---- thin ground ----
  stege: { fast: 1, still: 1, make(D, G, v) { const all = Array.from({ length: D.int(5, 9) }, () => [D.of(0.5, 0.9 + v * 0.9), D.of(-0.35, 0.2), D.of(-9, 9), D.of(2.4, 4)]); return t => { t.straight(5); for (const [dx, dy, a, l] of all) t.gap(dx, dy, a).straight(l); t.gap(0.5, -0.2, 0).straight(9 * G); }; } }, // board after board
  bordsteine: { still: 1, up: 1, make(D, G, v) { const all = Array.from({ length: D.int(3, 6) }, () => [D.of(0.2, 0.3 + v * 0.1), D.of(6, 9)]); return t => { t.straight(5); for (const [h, l] of all) t.to(62, 0.3).straight(h).to(0, 0.3).straight(l); t.straight(5 * G); }; } }, // kerbs: smooth on the rear wheel, rough on both
  // ---- time for a trick ----
  flugschau: { big: 1, still: 1, fast: 1, down: 5, make(D, G, v) { const a = D.of(30, 40), h = D.of(4, 6 + v * 3), k = D.of(40, 48 + v * 4), s = D.of(29, 35); return t => { t.straight(3).to(-a, 9).straight(h / Math.sin(a * rad)).to(0, 11).straight(3).to(brink(k), 9).straight(0.6); const { x, y } = t; t.gap(0.35, -1.1, -s + 8).to(-s, 14); under(t, x, y, brink(k), G, 28).to(0, 20).straight(14 * G); }; } }, // off a steep ramp into a long slope: whoever wants turns over twice
  freiflug: { still: 1, fast: 1, down: 2, make(D, G, v) { const all = Array.from({ length: D.int(2, 3) }, () => [D.of(28, 36 + v * 4), D.of(24, 32), D.of(2.5, 5)]); return t => { t.straight(6); for (const [k, s, d] of all) { t.to(brink(k), 8).straight(0.5); const { x, y } = t; t.gap(0.35, -0.9, -s + 6).to(-s, 10); while (y - t.y < d + 2) t.straight(1); t.to(0, 9); under(t, x, y, brink(k), G).straight(2 * G); } t.straight(4 * G); }; } }, // hop after hop, each with room for one turn
};
export const HARDWAY = { // like the others with a heart: the hard road above, an easy one below
  perlen: { still: 1, from: 1, make(D, G, v) { const q = Math.sqrt(G), n = D.int(4, 7), r = D.of(1.1, 1.5), gap = D.of(0.15, 0.32 + v * 0.2), end = D.of(3.6, 4.6) * q, dx = D.of(3.8, 4.6) * q; return t => above(t, G, D.of(18, 22), u => { on(u, dx, 0.3).straight(5 * q); for (let i = 0; i < n; i++) { u.peg(gap + r, -r, r); u.gap(gap + 2 * r, 0); } u.gap(gap, 0).straight(end).to(-24, 3).heart(-1.5, 1.05); }); } }, // over a string of pearls
};
