// The game thinks up the track by itself: no finished shapes, only strokes of the pen. A few of them make a motif nobody has seen before,
// it comes back a few times and changes on the way (bigger, turned round, leaning, out of order), and then the next one is thought up.
// That is why it looks like somebody's idea and not like noise, and why no two rides meet the same passage.
// Every part of the track has a handwriting of its own (hand): long or short, round or jagged, with edges, with jumps.
// What keeps all of it rideable: hollows are round, uphill ends at 51 degrees, and before and behind a real hole there is room.
import { brink, reach } from './steep.js';
import { above, on } from './skill.js';

const rad = Math.PI / 180, STEEP = 51, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const hand = D => ({ size: Math.exp(D.of(-0.3, 0.6)), steep: D.of(0.45, 1), sharp: D.next(), edge: D.yes(0.45) ? D.of(0.15, 0.5) : 0, leap: D.yes(0.5) ? D.of(0.1, 0.3) : 0, long: D.of(0, 0.4), up: D.of(0.5, 0.75) });

// one motif, 2 to 5 ideas long. A stroke: heading a, reached on a bend of radius r, then l metres straight. fix: leaning does not touch it. leap: and then through the air
function motif(D, h, v, tries = 5) {
  const all = [], n = D.int(2, 5); let a = 0;
  for (let i = 0; i < n; i++) {
    if (D.yes(h.edge)) { all.push({ a: -D.of(66, 84), r: D.of(1, 1.6), l: D.of(0.5, 1.6 + v * 0.7) * h.size, fix: 1 }, { a: D.of(-9, 12), r: D.of(1.9, 3.4), l: D.of(2, 7) * h.size }); a = 0; continue; }
    if (D.yes(h.leap)) { const k = D.of(13, 24 + v * 2); all.push({ a: D.of(-14, 4), r: 7, l: D.of(5, 9), fix: 1 }, { a: k, r: D.of(4.5, 8), l: D.of(0.2, 1), fix: 1, leap: [D.of(3, 5.2 + v * 0.7), D.of(-1.4, 0.2), -k * D.of(0.5, 0.9)] }, { a: D.of(-16, 4), r: 6, l: D.of(5, 9), fix: 1 }); a = 0; continue; }
    const up = D.yes(a > 0 ? 1 - h.up : h.up), most = h.steep * Math.min(1, 0.75 + v * 0.12); let b = a; for (let k = 0; k < 6 && Math.abs(b - a) < 16; k++) b = up ? D.of(5, STEEP * most) : -D.of(3, (60 + v * 3) * most);
    const l = (D.yes(h.long) ? D.of(6, 13) : Math.exp(D.of(-0.1, 1.5))) * h.size; all.push({ a: b, r: b > a ? D.of(4.2 - v * 0.5, 10) : D.yes(h.sharp) ? D.of(0.7, 1.8) : D.of(3, 11) * h.size, l }); a = b;
  }
  const at = all.map(s => s.a); return tries && Math.max(...at) - Math.min(...at) < 30 + v * 6 ? motif(D, h, v, tries - 1) : all; // too tame: think again
}

// the same motif once more, a little different every time
const ways = {
  same: q => q,
  grow: (q, i, D, k) => q.map(s => ({ ...s, l: s.l * (1 + k * 0.28 * i) })),
  shrink: (q, i, D, k) => q.map(s => ({ ...s, l: s.l / (1 + k * 0.25 * i) })),
  steeper: (q, i, D, k) => q.map(s => s.fix ? s : { ...s, a: s.a * (0.7 + k * 0.25 * i) }),
  lean: (q, i, D, k) => q.map(s => s.fix ? s : { ...s, a: s.a + (i % 2 ? 1 : -1) * 13 * k }),
  turned: (q, i) => i % 2 && !q.some(s => s.fix) ? q.slice().reverse().map(s => ({ ...s, a: -s.a })) : q, // seen in a mirror
  order: (q, i, D) => { if (!i || q.some(s => s.fix)) return q; const l = q.slice(); for (let j = l.length - 1; j > 0; j--) { const k = D.int(0, j); [l[j], l[k]] = [l[k], l[j]]; } return l; },
};
const long = q => q.reduce((x, s) => x + s.l * Math.cos(s.a * rad) + s.r * 0.4 + (s.leap ? s.leap[0] : 0), 0);

// strokes for len metres or so that end dy higher: everything leans just as much as that takes
function compose(D, h, v, len, dy) {
  let all = [];
  for (let k = 0; k < 6 && long(all) < len * 0.75; k++) {
    let q = motif(D, h, v); while (long(q) < 6) q = [...q, ...motif(D, h, v)];
    const how = ways[D.pick(Object.keys(ways))], f = D.of(0.5, 1), n = clamp(Math.round((len - long(all)) * D.of(0.6, 1.1) / long(q)), 1, D.int(3, 6));
    for (let i = 0; i < n; i++) all.push(...how(q, i, D, f).map(s => ({ ...s, l: s.l * D.of(0.85, 1.15), a: s.fix ? s.a : s.a + D.of(-3, 3) })));
    if (D.yes(0.3)) all.push({ a: D.of(-12, 9), r: 6, l: D.of(3, 8) }); // a breath
  }
  const bent = lean => { let a = 0; return all.map(s => { const b = s.fix ? s.a : clamp(s.a + lean, -84, brink(STEEP)), r = b > a ? Math.max(s.r, b - a > 60 ? 2.4 : 3.2 - Math.min(1, v * 0.4)) : s.r; a = s.leap ? s.leap[2] : b; return { ...s, a: b, r }; }); };
  const rise = q => { let a = 0, y = 0; for (const s of q) { y += Math.abs(Math.cos(a * rad) - Math.cos(s.a * rad)) * s.r * (Math.abs(s.a) > Math.abs(a) ? Math.sign(s.a) : Math.sign(a)) + s.l * Math.sin(s.a * rad); a = s.a; if (s.leap) { y += s.leap[1]; a = s.leap[2]; } } return y; };
  let lo = -45, hi = 45; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (rise(bent(m)) < dy) lo = m; else hi = m; } return bent((lo + hi) / 2);
}

// draw them. holes: so many of the jumps go over a real hole, the others over a round back
function draw(t, q, G, holes) {
  const s = Math.sqrt(G); t.straight(2);
  for (const { a, r, l, leap } of q) { t.to(a, r * s).straight(l * s); if (leap) { const [dx, dy, b] = leap, x = t.x, y = t.y; if (holes > 0) { holes--; t.gap(Math.min(dx, 4.2) * G, Math.min(dy, -0.5), b); } else t.over(dx * G, dy, b); t.straight(1); } }
  return t.to(0, 9).straight(4 * G);
}

const idea = (D, G, v, dy, h, len, holes) => { let q; for (let i = 0; i < 6; i++) { q = compose(D, holes ? { ...h, leap: Math.max(0.3, h.leap) } : h, v, len, dy); if (!holes || q.some(s => s.leap)) break; } return t => draw(t, q, G, holes); };
const free = (D, v) => D.yes(0.12 + v * 0.08) ? D.int(1, 2) : 0;

export const INVENT = {
  neu: { still: 1, ever: 1, make(D, G, v, H, h = hand(D), big, holes = free(D, v)) { // anywhere
    if (big) h = { ...h, size: Math.max(1.5, h.size) * D.of(1.1, 1.5), long: 0.6 };
    const make = idea(D, G, v, D.of(-9, 7), h, big ? D.of(80, 130) : D.of(45, 95), holes); return D.yes(0.03 + v * 0.05) ? t => t.dark(make) : make; } },
  sprungneu: { still: 1, ever: 1, make(D, G, v, H, h = hand(D)) { return idea(D, G, v, D.of(-9, 3), h, D.of(45, 80), D.int(1, 2)); } }, // with one or two holes to jump over
  hinauf: { still: 1, ever: 1, up: 4, make(D, G, v, H = 22, h = hand(D)) { return idea(D, G, v, H, { ...h, edge: 0, leap: h.leap / 2 }, Math.max(40, H * D.of(2, 3)), 0); } }, // up to where the track has to go
  hinab: { still: 1, ever: 1, down: 5, make(D, G, v, H = 22, h = hand(D), big, holes = free(D, v)) { return idea(D, G, v, -H, h, Math.max(40, H * D.of(1.6, 2.6)), holes); } },
  stollengang: { still: 1, make(D, G, v, H, h = hand(D)) { if (G > 1.4) return null; const q = compose(D, { ...h, size: Math.min(1, h.size), steep: h.steep * 0.55, edge: 0, leap: 0 }, Math.min(1, v), D.of(28, 48), D.of(-9, 3)), high = D.of(6, 7), spikes = D.of(0.2, 0.6), seed = D.int(1, 9999), night = D.yes(0.3); return t => t.cave(night ? u => u.dark(w => draw(w, q, G, 0)) : u => draw(u, q, G, 0), high, spikes, seed).straight(4); } }, // the same under a roof
  hochweg: { still: 1, ever: 1, make(D, G, v) { // a hard road nobody planned, above an easy one
    const q = Math.sqrt(G), n = D.int(2, 5), a = D.of(18, 27), below = { n: D.int(1, 3), h: D.of(0.4, 1.1) }, all = Array.from({ length: n }, (_, i) => { const last = i === n - 1; return [D.of(3.1, 4.5) * q, D.of(-0.6, 0.6), (last ? D.of(3.4, 6) : D.of(3.4, 8.5)) * q, D.of(-9, 10), D.pick([0, 0, 1, 2]), D.of(0.3, 0.7 + v * 0.15), D.of(12, 28)]; });
    return t => above(t, G, a, u => { all.forEach(([d, h, l, tilt, k, high, lip], i) => { on(u, d, i ? h : 0.3); if (k === 1 && l > 5) u.land(l, s => high * Math.sin(Math.PI * s) ** 2); else if (k === 2 && l > 5) u.land(l, s => -high * Math.sin(Math.PI * s) ** 2); else u.to(tilt, 6).straight(l); if (i < n - 1 && lip > 18) u.to(lip, 4).straight(0.2); }); u.to(-24, 3).heart(-1.5, 1.05); }, below); } },
};
