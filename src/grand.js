// The great passages: a fall as deep as a tower between two walls, the long way up, a mountain that ends in a point, the place where the way forward leads backward,
// a plunge whose swing carries over whole hills, and balls as big as houses.
// Rare enough to stay something special, and different in all their measures every time.
import { under, brink, reach, round } from './steep.js';
import { GRAVITY } from './bikes.js';

const rad = Math.PI / 180, sin = a => Math.sin(a * rad), tan = a => Math.tan(a * rad), at = (t, x, y, deg = 0) => t.gap(x - t.x, y - t.y, deg);

// A floor below the road, at its end a wall higher than anyone jumps. The way on leads backward: off the other end of the floor, down, and under everything through.
// One rolls backward slowly, so the round foot catches everybody.
function back(D, v) {
  const drop = D.of(4.4, 5.2), deep = D.of(5.6, 6.4), right = D.of(13, 18), left = D.of(3, 9), tilt = D.pick([0, 0, 1, 2]) * D.of(0.6, 1.2), out = D.of(-13, -7), rough = D.yes(v * 0.4) ? D.of(0.08, 0.16) : 0, wide = Math.max(right, reach(0, 1, drop) - 13 + right * 0.9);
  return t => {
    t.straight(left + 9); const { x, y } = t, xl = x - left, xr = x + wide, low = y - drop - deep; floor(t, xl, y - drop, wide + left, tilt, rough, drop + 9);
    at(t, xl - 7, low + 3.6, -76).to(out, 4.6).straight(Math.max(8, xr + 4 - t.x)).to(0, 9).straight(14); t.ways.push({ x0: xl - 8, x1: xr + 1, back: y - drop - 1, top: y - 0.4 });
  };
}
const floor = (t, x, y, len, tilt, rough, high) => { at(t, x, y, 0).land(len - 2.4, s => tan(tilt) * len * s + rough * Math.sin(Math.PI * Math.round(len / 5) * s) ** 2); t.a = 0; t.to(90, 2.4).straight(high); }; // also at full speed one comes down on it before the wall

// The tower: the same way in, and then it goes down between two walls, storey by storey, never twice the same: slides to and fro, circles, funnels with a hole, strange lines that hang in the air.
// Whatever leads to the left is rolled down backward, so every storey says where to go. No storey is so high that anybody falls for longer than a second or so.
const ease = p => p < 0.65 ? p : p - (p - 0.65) ** 2 / 0.7; // a line that leads off to the right runs out level, or one would leave it nose first
const STOREYS = {
  slides(D, v, w) { // down to one side, round the wall, down to the other
    const a = D.of(12, 20), b = D.of(8, 13), g = D.of(4.1, 4.6), g2 = D.of(3.5, 3.9), h = D.of(2.8, 3.3), bend = D.of(0.8, 1.3), wavy = D.yes(0.3 + v * 0.1) ? D.of(0.15, 0.3) : 0, one = w - g, two = w - g2, high = 1 + bend + one * tan(a) + h + two * tan(b);
    return [high + 1, (q, y) => { const m = q.left(y - 1 - bend, -a, bend, one, wavy); q.right(m - h - two * tan(b), b, bend, two, wavy); }];
  },
  circles(D, v, w) { // fall through, and the wheels bounce off. Beside the wall there is room for a whole vehicle, or it would get wedged
    const rows = D.int(2, 3), d = D.of(4, 4.6), all = Array.from({ length: rows }, (_, i) => (i % 2 === 0 ? [0, 1] : [D.of(0.4, 0.6)]).map(k => [k === 0 ? D.of(3.9, 4.5) : k === 1 ? w - D.of(3.9, 4.5) : w * k, -1.8 - i * d + D.of(-0.4, 0.4), D.of(0.8, 1.3)])).flat(), heart = D.yes(0.5) ? [w * D.pick([0.12, 0.88]), -1.8 - d] : null;
    return [1.8 + (rows - 1) * d + 2.4, (q, y) => { for (const [dx, dy, r] of all) q.t.pegs.push({ x: q.x0 + dx, y: y + dy, r }); if (heart) q.t.hearts.push({ x: q.x0 + heart[0], y: y + heart[1] }); }];
  },
  funnel(D, v, w) { // from both sides down to a hole
    const a = D.of(16, 26), b = D.of(16, 26), hole = D.of(4.6, 5.4), k = D.of(0.25, 0.5), l = (w - hole) * k, r = w - hole - l, bend = D.of(0.8, 1.6), high = 1.8 + bend + Math.max(l * tan(a), r * tan(b));
    return [high + 2.6, (q, y) => { q.left(y - high + l * tan(a), -a, bend, l, 0); q.right(y - high, b, bend, r, 0); }];
  },
  strange(D, v, w, last) { // lines like scribbled into the air: waves, stairs and hooks, all of them sloping, so nobody stays lying in one
    const n = 2, d = D.of(4.2, 4.8), side = last === 'slides' ? 1 : -1, all = Array.from({ length: n }, (_, i) => { const s = i % 2 ? -side : side, l = s > 0 ? D.of(0.46, 0.6) * w : w - D.of(3.6, 4.6); return { s, l, x: s > 0 ? 0.12 : w - l - 0.12, a: s > 0 ? D.of(13, 21) : D.of(9, 15), m: D.int(1, 3), h: D.of(0.2, 0.4 + v * 0.1), kind: D.int(0, 2) }; });
    let deep = 0; all.forEach((e, i) => { const o = all[i - 1]; if (o) deep += o.s > 0 ? Math.max(d, 0.83 * o.l * tan(o.a) + 3.4) : Math.max(d, o.l * tan(o.a) - (w - o.l) * tan(e.a) + 3.6); e.y = deep; }); // whoever rolls on under the low end of the line above keeps his head
    return [2.2 + deep + d, (q, y) => all.forEach(e => { const y0 = y - 2.6 - e.y - (e.kind === 2 ? e.h * 1.6 : 0), fall = e.l * tan(e.a), run = p => (e.s > 0 ? -ease(p) : p - 1) * fall, wave = p => Math.sin(Math.PI * p) * e.h * Math.sin(2 * Math.PI * e.m * p); // to the right it falls with p, to the left it rises
      at(q.t, q.x0 + e.x, y0 - (e.s > 0 ? 0 : fall), 0).land(e.l, p => run(p) - (e.s > 0 ? 0 : -fall) + (e.kind === 1 ? 0.6 * e.h * Math.sin(Math.PI * p) * (Math.floor(p * 4) % 2 ? 1 : -1) * Math.sin(Math.PI * p * 4) ** 2 : e.kind ? e.h * 2.4 * Math.sin(Math.PI * p) ** 2 : wave(p))); if (e.s > 0) q.wall = y0; else q.roll(q.x0 + e.x, q.x0 + e.x + e.l, y0 - fall - 0.6, y0 + 2.4); })];
  },
};
function tower(D, v, H) {
  const drop = D.of(4.4, 5.2), left = D.of(3, 7), w = D.of(14.5, 17), room = D.of(8, 9.4), wide = Math.max(D.of(13, 18), reach(0, 1, drop) + 2), round = D.of(6, 9), out = D.of(-20, -12), tilt = D.of(3, 5), plan = [], kinds = Object.keys(STOREYS); let deep = 1.2, last = '';
  // out of a funnel one falls to the right: there a line that rises has to follow, or circles. A slide would lead straight into the wall
  while (deep + 9 < H && plan.length < 3 || plan.length < 2) { const k = D.pick(kinds.filter(q => last === 'funnel' ? q === 'circles' || q === 'strange' : q !== last && q !== 'circles' && (plan.length % 2 || q !== 'strange'))), s = STOREYS[k](D, v, w, last); last = k; plan.push(s); deep += s[0]; }
  deep += 3.4;
  return t => {
    t.straight(left + room + 2); const { x, y } = t, xl = x - left, xr = x + wide, x0 = xl - room, x1 = x0 + w, top = y - drop, low = top - deep; floor(t, xl, top, wide + left, tilt, 0, drop + 9);
    let l = y - 1.4, m = top - 0.8, h = top - 1.2; t.ways.push({ x0: x0 - 1, x1: Math.max(xr, x1) + 1, back: top - 1, top: y - 0.4 });
    t.ways.push({ x0, x1: x0 + w, low: low + 2, top: top - 1, slow: 4 }); const q = { t, x0, roll: (a, b, back, high) => t.ways.push({ x0: a, x1: b, back, top: high }),
      left(y0, a, bend, len, wavy) { at(t, x0, l, -90).straight(Math.max(0.3, l - y0 - bend)).to(a, bend); const u = x0 + len - t.x, y1 = t.y, n = Math.max(1, Math.round(u / 4.4)); t.land(u, p => tan(a) * u * ease(p) + wavy * Math.sin(Math.PI * n * p) ** 2); l = y1 - 0.6; return t.y; },
      right(y0, a, bend, len, wavy) { const u = len - bend * (1 - Math.sin(a * rad)), n = Math.max(1, Math.round(u / 4.4)), a0 = x1 - len; at(t, a0, y0, a).land(u, p => tan(a) * u * p + wavy * Math.sin(Math.PI * n * p) ** 2); t.a = a * rad; const y1 = t.y; t.to(90, bend).straight(Math.max(0.3, m - t.y)); q.roll(a0, x1, y0 - 0.6, t.y > y1 + bend + 2 ? y1 + bend + 1 : t.y); m = y1 - 0.6; return y0; } };
    for (const [high, build] of plan) { build(q, h); h -= high; }
    const r = Math.min(round, Math.min(l, q.wall ?? l) - low - 0.8); // the foot begins below the last line at the wall
     at(t, x0, l, -90).straight(l - low - r).to(out, r); // the wall down to the foot, and out under everything: on the right it is open
    t.straight(Math.max(8, xr + 4 - t.x)).to(0, 14).straight(14);
  };
}

// Down as steep as it gets, and then nobody needs the gas: the first crest is so wide that one hardly weighs anything up there, the second one is sharper and throws whoever does not brake far out over its slope, time enough for a somersault. What is fast at the bottom is slow again at the end, for that lies almost as high as the beginning.
function coaster(D, G, v) {
  const g = GRAVITY / G, v0 = 225 * round(1), h = D.of(24, 29 + v * 7), a = D.of(42, 54), foot = D.of(19, 25), steep = D.of(34, 41), all = [[D.of(0.5, 0.62), D.of(0.8, 1), D.of(0.9, 1.05)], [D.of(0.36, 0.5), D.of(0.4, 0.58), D.of(0.8, 1)]], last = D.of(0.1, 0.2), cos = b => Math.cos(b * rad);
  return t => {
    t.straight(8); const y0 = t.y, fall = (to, b, r) => Math.max(0.5, (t.y - to - foot * (1 - cos(b)) - r * (1 - cos(b))) / sin(b)); t.to(-a, 13 * round(1)).straight(Math.max(1, (t.y - y0 + h - foot * (1 - cos(a))) / sin(a))).to(0, foot);
    for (const [low, k, deep] of all) { const top = y0 - h * low, r = k * (v0 + 2 * g * (y0 - top)) / g, up = top - t.y, b = Math.min(34, Math.acos(Math.max(0, 1 - up / (foot + r))) / rad), rest = Math.max(0, (up - (foot + r) * (1 - cos(b))) / sin(b)); t.to(b, foot).straight(rest + 0.1).to(-b, r).straight(Math.max(0.1, (t.y - (y0 - h * deep) - foot * (1 - cos(b))) / sin(b))).to(0, foot); }
    const b = brink(steep), r = 16 * round(1), up = y0 - h * last - t.y; t.to(b, foot).straight(Math.max(0.5, (up - (foot + r) * (1 - cos(b))) / sin(b))).to(0, r).straight(10 * G);
  };
}
// Balls as big as houses: over one the road runs up to its shoulder and goes on behind it, and below another one it bends round it, with just enough room in between.
function balls(D, G, v) {
  const n = D.int(3, 4), first = D.yes(), all = Array.from({ length: n }, (_, i) => (i % 2 === 0) === first ? { over: 1, r: D.of(7.5, 10 + v) * round(1), a: D.of(34, 42), s: D.of(1, 3.5), e: D.of(1, 3) } : { r: D.of(4.6, 6.4), room: D.of(5.6, 6.4) - v * 0.4, a: D.of(40, 52), b: D.of(36, 44), s: D.of(1, 3), up: D.of(0.5, 1.5) - v * 0.3 });
  return t => {
    t.straight(5);
    for (const q of all) if (q.over) {
      t.to(q.a, 7).straight(q.s); const s = sin(q.a), c = Math.cos(q.a * rad), x = t.x + q.r * s + 0.28 * c, y = t.y - q.r * c + 0.28 * s - 0.05; t.pegs.push({ x, y, r: q.r });
      at(t, x + q.r * s + 0.22, y + q.r * c - 0.3, -q.a).straight(q.s + q.e).to(0, 9).straight(4 * G);
    } else {
      const R = q.r + q.room; t.to(-q.a, 7).straight(Math.max(0.3, (q.room - q.up - (7 + R) * (1 - Math.cos(q.a * rad))) / sin(q.a))); /* the ball hangs so high that whoever flies off level comes in below it */ const x = t.x + R * sin(q.a), y = t.y + R * Math.cos(q.a * rad); t.to(q.b, R); t.pegs.push({ x, y, r: q.r }); t.straight(q.s).to(0, 7 * round(1)).straight(5 * G);
    }
    t.straight(5 * G);
  };
}

export const GRAND = {
  riesenbahn: { still: 1, big: 1, from: 1, down: 2, make(D, G, v) { return G > 1.4 ? null : coaster(D, G, Math.min(2, v)); } }, // the great ride down and over the hills
  riesenkugeln: { still: 1, big: 1, from: 1, make(D, G, v) { return G > 1.7 ? null : balls(D, G, Math.min(1.5, v)); } }, // over and below balls as big as houses
  riesensturz: { still: 1, big: 1, down: 6, from: 1, make(D, G, v, H = 24) { return G > 1.4 ? null : tower(D, Math.min(2, v), Math.max(Math.min(H, 60), D.of(22, 34 + v * 10))); } }, // the great fall, with something to do all the way down
  bergfahrt: { still: 1, up: 6, from: 1, make(D, G, v, H = 24) { const h = Math.max(H, D.of(24, 40)), n = D.int(2, 4), all = Array.from({ length: n }, (_, i) => [h / n * D.of(0.85, 1.15), brink(D.of(27, 36 + i * 4 + v * 2)), D.of(5, 7), D.of(0.12, 0.3), D.of(2, 5)]); return t => { t.straight(6); for (const [up, a, w, k, rest] of all) { t.to(a, 9); const len = up / tan(a), m = Math.max(1, Math.round(len / w)); t.land(len, s => up * s + k * (1 - Math.cos(2 * Math.PI * m * s)) / 2); t.a = a * rad; t.to(4, 6).straight(rest); } t.to(0, 9).straight(5 * G); }; } }, // up and up, over roots and stones
  spitzberg: { still: 1, big: 1, make(D, G, v) { const a = brink(D.of(38, 48)), h = D.of(12, 19 + v * 8), b = D.of(44, 60), knee = D.of(0.3, 0.6), soft = brink(D.of(20, 30)), low = D.of(0.7, 1.15); return t => { t.straight(8).to(soft, 10).straight(h * knee * 0.5 / sin(soft)).to(a, 9).straight(h * (1 - knee * 0.5) / sin(a)); const { x, y } = t; t.to(-b, 0.9).straight(h * low / sin(b)).to(0, 15); under(t, x, y, a * 0.6, G, h * low + 4).straight(8 * G); }; } }, // up to the very point, and headlong down
  rueckwaerts: { still: 1, from: 1, down: 3, make(D, G, v) { return G > 1.4 ? null : back(D, v); } }, // down onto a floor that ends at a wall: brake, lean back, let go, and roll out behind
};
