// Lines nobody planned: jagged ridges, saws, mountains out of pure chance and a stroke drawn freehand. Nothing in them but track, no holes, all of it to be ridden fast.
// What keeps them smooth: hollows are always round, only the tops may be sharp. A wheel rolls through the one and flies over the other.
import { brink } from './steep.js';

const rad = Math.PI / 180, soft = s => s * s * s * (s * (s * 6 - 15) + 10);
const slope = (t, a, h) => t.straight(Math.max(0.3, h / Math.sin(Math.abs(a) * rad))); // on at this angle until it is h metres higher or lower

// Mountains by chance: heights thrown at random and joined, big ones first, then smaller and smaller ones on top. pointed: how sharp the ridges are
function chance(D, len, sizes, pointed) {
  const all = sizes.map(([w, h]) => { const n = Math.ceil(len / w) + 3; return [w, h, Array.from({ length: n }, () => D.of(-1, 1))]; });
  return x => all.reduce((y, [w, h, q]) => { const i = Math.floor(x / w), f = x / w - i, s = f * f * (3 - 2 * f), v = q[i] + (q[i + 1] - q[i]) * s; return y + h * (v * (1 - pointed) + (0.6 - Math.abs(v) * 1.4) * pointed); }, 0);
}

// len metres of such mountains, dy metres higher or lower at the end. Too steep a face is only laid back a little, so the rest stays as wild as it fell
function rugged(D, G, v, len, dy) {
  const q = Math.sqrt(G), f = chance(D, len, [[D.of(30, 48) * q, D.of(8 + v * 2, 14 + v * 5)], [D.of(15, 22) * q, D.of(2.5 + v * 0.6, 5 + v * 1.6)], [D.of(7.5, 10) * q, D.of(0.5 + v * 0.2, 1 + v * 0.5)]], D.pick([0, 0.35, 0.7])), n = Math.ceil(len * 4), up = Math.tan(brink(49) * rad), y = [0];
  for (let i = 0; i < n; i++) { const m = (f((i + 1) * len / n) - f(i * len / n) + dy * (soft((i + 1) / n) - soft(i / n))) * n / len, most = m > 0 ? up : 1.5; y.push(y[i] + most * Math.tanh(m / most) * soft(Math.min(1, Math.min(i, n - i) / n * len / 9)) * len / n); }
  return t => t.straight(2).land(len, s => { const k = Math.min(n - 1, Math.floor(s * n)); return y[k] + (y[k + 1] - y[k]) * (s * n - k); }).to(0, 8).straight((dy < 0 ? 9 : 4) * G);
}

export const WILD = {
  grat: { make(D, G, w) { const v = Math.min(2, w), all = Array.from({ length: D.int(4, 8) }, () => [brink(Math.min(51, D.of(16 + v * 3, 36 + v * 8))), D.of(1.2, 2.8 + v * 1.5), Math.min(64, D.of(18 + v * 3, 44 + v * 8)), D.of(1.4, 3.8 + v * 1.8), D.of(0.5, 1.1), D.of(4 - v * 0.7, 6.5 - v)]); return t => { t.straight(3); for (const [a, up, b, down, top, low] of all) { t.to(a, low); slope(t, a, up); t.to(-b, top); slope(t, b, down); } t.to(0, 7).straight(4 * G); }; } }, // a jagged ridge, no two teeth alike
  saege: { make(D, G, v) { const back = D.yes(), n = D.int(3, 6), all = Array.from({ length: n }, () => [D.of(11, 19), Math.min(66, D.of(40, 50 + v * 6)), D.of(1.6, 3 + v * 1.1), D.of(0.5, 1), D.of(5 - v * 0.8, 7 - v)]); return t => { t.straight(3); for (const [flat, steep, h, top, low] of all) { const [a, b] = back ? [brink(Math.min(50, steep)), flat] : [flat, steep]; t.to(a, low); slope(t, a, h); t.to(-b, top); slope(t, b, h * (back ? 1.2 : 1.3)); } t.to(0, 8).straight(5 * G); }; } }, // the teeth of a saw: long up and steep down, or the other way round
  gebirge: { big: 1, make(D, G, v) { return rugged(D, G, v, D.of(90, 160), 0); } }, // whole mountains out of pure chance
  wildnis: { up: 4, make(D, G, v, H = 24) { return rugged(D, G, v, H * D.of(2, 2.9) + 24, H); } }, // the same on the way up, as high as the track has to go
  talfahrt: { down: 6, make(D, G, v, H = 24) { return rugged(D, G, v, H * D.of(1.7, 2.6) + 24, -H); } }, // and all the way down
  freihand: { make(D, G, v) { const n = D.int(7, 13), all = []; let a = 0, h = 0; for (let i = 0; i < n; i++) { const up = h < -9 ? true : h > 7 ? false : D.yes(a > 0 ? 0.3 : 0.62), b = up ? brink(Math.min(51, D.of(6, 40 + v * 7))) : -Math.min(66, D.of(4, 46 + v * 8)), l = D.yes(0.25) ? D.of(6, 13) : D.of(1, 5), r = b > a ? D.of(4.5 - v * 0.7, 10 - v * 1.5) : D.yes(0.35) ? D.of(0.7, 1.6) : D.of(3, 10), d = Math.min(l, 8 / Math.abs(Math.sin(b * rad))); all.push([b, r, d]); h += d * Math.sin(b * rad); a = b; } return t => { t.straight(3); for (const [b, r, l] of all) t.to(b, r).straight(l); t.to(0, 9).straight(5 * G); }; } }, // a stroke without lifting the pen
  felsen: { up: 1, make(D, G, v) { const all = Array.from({ length: D.int(3, 6) }, () => [D.pick([1, 1, 0]), brink(Math.min(51, D.of(34, 44 + v * 4))), D.of(1, 2.4 + v * 0.8), D.of(4, 9), D.of(-9 - v * 3, 7 + v * 3), D.of(26, 58)]); return t => { t.straight(3); for (const [up, a, h, l, tilt, b] of all) { if (up) { t.to(a, 3.6); slope(t, a, h); t.to(tilt, 1.2); } else { t.to(-b, 1.4); slope(t, b, h * 1.3); t.to(tilt, 5.5); } t.straight(l); } t.to(0, 7).straight(5 * G); }; } }, // rock: ledges and slabs, each at a slant of its own
};
