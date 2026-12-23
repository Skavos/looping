// What a track looks like: ceilings, the line, and everything that stands still on it. Works in the page and in the worker.
import { THEMES } from './themes.js';
import { INKS, AIR } from './inks.js';

const TAU = Math.PI * 2, BY = 0.4; // no stroke is wider than this to either side
export const LINE = 0.21;           // thickness of the track
const ROCK = INKS.map((q, i) => i === 13 ? ['#c9446d', q[0]] : [q[1], q[0]]); // ceilings: the two darkest inks of the world

// Leaves out every point that lies on the way between its neighbours (4 mm)
export function thin(p) {
  const keep = new Set([0, p.length - 1]), jobs = [[0, p.length - 1]];
  while (jobs.length) {
    const [i, j] = jobs.pop(), a = p[i], b = p[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); let far = 0.004, at = 0;
    for (let k = i + 1; k < j; k++) { const d = l > 0.01 ? Math.abs((p[k].x - a.x) * dy - (p[k].y - a.y) * dx) / l : Math.hypot(p[k].x - a.x, p[k].y - a.y); if (d > far) { far = d; at = k; } }
    if (at) { keep.add(at); jobs.push([i, at], [at, j]); }
  }
  return p.filter((_, i) => keep.has(i)).map(({ x, y }) => ({ x, y }));
}
const around = (lists, by) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const l of lists) for (const p of l) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return { x0: x0 - by, x1: x1 + by, y0: y0 - by, y1: y1 + by }; };

// the line is drawn just below the surface the wheels roll on
export function trace(s) { // a line that runs to the left is ridden on its other side, a wall on both
  const long = s[s.length - 1].x - s[0].x, side = long < -s.length * 0.03 ? -1 : long < s.length * 0.03 ? 0 : 1, off = q => { const d = q * side; return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x + (b.y - a.y) / l * d, y: p.y - (b.x - a.x) / l * d }; }); };
  const q = { line: thin(off(LINE * 0.5)), top: thin(off(LINE * 0.22)), ice: [], drops: [] };
  if (s.some(p => p.ice)) { // ice: a pale line with icicles under it
    const mid = off(LINE * 0.5), low = off(LINE * 0.8);
    for (let i = 1; i < s.length; i++) if (s[i].ice) { if (!s[i - 1].ice || i === 1) q.ice.push([mid[i - 1]]); q.ice[q.ice.length - 1].push(mid[i]); if (i % 4 === 0 && s[i + 1]?.ice) { const { x, y } = low[i], l = 0.22 + (i * 7 % 5) * 0.07; q.drops.push([{ x: x - 0.1, y }, { x: x + 0.02, y: y - l }, { x: x + 0.12, y }]); } }
  }
  return Object.assign(q, around([q.line, ...q.drops], BY));
}
export const beside = l => { const p = thin(l); return { p, ...around([p], BY) }; }; // a thin line that is only decoration
export function rock(r) { // the ceiling of a cave: a mass of rock with a clean edge
  const l = r.line, edge = l.map(({ x, y }) => ({ x, y })), mass = [...edge], deep = [];
  for (let i = l.length - 1; i >= 0; i -= 3) mass.push({ x: l[i].x, y: l[i].y + (i < 3 || i > l.length - 4 ? 1 : 9 + Math.sin(i * 0.7) * 0.8) });
  l.forEach((p, i) => { if (i > 1 && i < l.length - 2) deep.push({ x: p.x, y: (l[i - 1].y + p.y + l[i + 1].y) / 3 + 0.95 + Math.sin(i * 1.3) * 0.22 }); }); for (let i = l.length - 3; i >= 2; i -= 3) deep.push({ x: l[i].x, y: l[i].y + 8.2 });
  return { edge, mass, deep, ...around([mass], BY) };
}

// Everything that touches a piece of the plane, as plain data that can be sent to the worker; null if there is nothing
export function within(b, { lines, rocks, thins, track: t }) {
  const hits = (x0, y0, x1, y1) => x1 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1, near = q => hits(q.x0, q.y0, q.x1, q.y1), round = (q, r) => hits(q.x - r, q.y - r, q.x + r, q.y + r);
  const g = { rocks: [], thin: [], line: [], top: [], ice: [], drops: [] }, all = []; let some = false; const add = q => { some = true; all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); return true; };
  const cut = (p, to, box) => { // only the part of a line that comes near
    let run = null; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i]; if (!hits(Math.min(a.x, c.x) - BY, Math.min(a.y, c.y) - BY, Math.max(a.x, c.x) + BY, Math.max(a.y, c.y) + BY)) { run = null; continue; } if (!run) to.push(run = [a]); run.push(c); }
    if (box) for (const r of to) { some = true; const q = around([r], BY); all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); }
  };
  for (const r of rocks) if (near(r)) { add(r); g.rocks.push({ edge: r.edge, mass: r.mass, deep: r.deep }); }
  const thin = []; for (const l of thins) if (near(l)) cut(l.p, thin, false); if (thin.length) { cut([], thin, true); g.thin = thin; }
  for (const l of lines) if (near(l)) { const run = []; cut(l.line, run, true); g.line.push(...run); cut(l.top, g.top, false); for (const i of l.ice) cut(i, g.ice, false); for (const d of l.drops) if (round(d[1], 0.6)) { add(around([d], 0.05)); g.drops.push(d); } }
  g.boosts = t.boosts.filter(q => { const o = around([[{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]], 1); return near(o) && add(o); });
  g.springs = t.springs.filter(q => { const o = { x0: q.x0 - 0.1, x1: q.x1 + 0.1, y0: q.y - 1.1, y1: q.y + 0.2 }; return near(o) && add(o); });
  const disc = (list, r) => list.filter(q => round(q, r(q)) && add({ x0: q.x - r(q), x1: q.x + r(q), y0: q.y - r(q), y1: q.y + r(q) }));
  g.pegs = disc(t.pegs, q => q.r + 0.05); g.thorns = disc(t.thorns, q => q.s * 1.1 + 0.1); g.discs = disc(t.discs, q => q.r + 0.1); g.feet = disc(t.seesaws, () => 1.4);
  return some ? { ...g, box: around(all, 0) } : null;
}

const path = lists => { const q = new Path2D(); for (const l of lists) l.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); return q; };
export function paintTrack(c, world, g) { // metres, y up
  const theme = THEMES[world], T = theme.track; c.lineJoin = c.lineCap = 'round';
  const go = (p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
  for (const r of g.rocks) { const [k, deep] = ROCK[world]; c.fillStyle = k; c.fill(path([r.mass])); c.fillStyle = deep; c.fill(path([r.deep])); go(path([r.edge]), T.under, 0.2); }
  if (g.thin.length) { c.globalAlpha = 0.6; go(path(g.thin), T.line, 0.075); c.globalAlpha = 1; }
  if (g.line.length) {
    const line = path(g.line); if (theme.night) { c.globalAlpha = 0.16; go(line, T.line, 0.62); c.globalAlpha = 1; }
    c.globalAlpha = 0.5; go(line, AIR[world], LINE + 0.42); c.globalAlpha = 1; // the scenery keeps its distance
    go(line, T.under, LINE + 0.1); go(line, T.line, LINE); go(path(g.top), T.top, LINE * 0.3);
  }
  if (g.drops.length) { c.fillStyle = '#a9e4f7'; c.fill(path(g.drops)); } if (g.ice.length) { const p = path(g.ice); go(p, '#a9e4f7', LINE + 0.07); go(p, '#f2fdff', LINE * 0.5); }
  for (const b of g.boosts) boost(c, T, b); for (const q of g.springs) spring(c, T, q); danger(c, T, g);
  for (const s of g.feet) { c.fillStyle = T.under; c.beginPath(); c.moveTo(s.x, s.y - 0.06); c.lineTo(s.x + 0.62, s.y - 1.31); c.lineTo(s.x - 0.62, s.y - 1.31); c.fill(); }
}
// One square of the plane as a picture; R: dots a metre, x0 and y1: its upper left corner
export function paintCell(cv, soft, { world, R, x0, y1, g }) { const c = cv.getContext('2d', soft); c.setTransform(R, 0, 0, -R, -x0 * R, y1 * R); paintTrack(c, world, g); return cv; }
function boost(c, T, b) {
  const L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
  c.save(); c.translate(b.x0, b.y0); c.rotate(b.a); c.fillStyle = T.boost || '#ffe14a'; c.strokeStyle = 'rgba(20,16,30,.55)'; c.lineWidth = 0.05;
  for (let d = 0.2; d < L - 0.4; d += 0.75) { c.beginPath(); c.moveTo(d, -0.32); c.lineTo(d + 0.24, -0.32); c.lineTo(d + 0.56, -0.56); c.lineTo(d + 0.24, -0.8); c.lineTo(d, -0.8); c.lineTo(d + 0.32, -0.56); c.closePath(); c.stroke(); c.fill(); }
  c.restore();
}
function spring(c, T, q) { // trampoline: a bright mat on coils
  const w = q.x1 - q.x0, y = q.y - 0.09; c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = T.under; c.lineWidth = 0.09; c.beginPath(); for (const x of [0.4, w / 2, w - 0.4]) for (let i = 0; i < 7; i++) c[i ? 'lineTo' : 'moveTo'](q.x0 + x + (i % 6 ? (i & 1 ? 0.17 : -0.17) : 0), y - 0.1 - i * 0.12); c.stroke();
  c.lineWidth = 0.16; c.beginPath(); c.moveTo(q.x0 + 0.1, y - 0.88); c.lineTo(q.x1 - 0.1, y - 0.88); c.stroke();
  for (const [col, k] of [[T.under, 0.34], [T.spring || '#ff4f8b', 0.25]]) { c.strokeStyle = col; c.lineWidth = k; c.beginPath(); c.moveTo(q.x0 + 0.1, y - 0.03); c.lineTo(q.x1 - 0.1, y - 0.03); c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = 0.07; c.beginPath(); for (let x = 0.35; x < w - 0.4; x += 0.42) { c.moveTo(q.x0 + x, y - 0.03); c.lineTo(q.x0 + x + 0.16, y - 0.03); } c.stroke();
}
function danger(c, T, { pegs, thorns, discs }) { // round bumpers in the colour of the track; what hurts is steel with a red heart, in every world
  const all = (list, k, col) => { c.fillStyle = col; c.beginPath(); for (const q of list) { c.moveTo(q.x + q.r * k, q.y); c.arc(q.x, q.y, q.r * k, 0, TAU); } c.fill(); };
  if (pegs.length) { all(pegs, 1, T.under); all(pegs, 0.88, T.line); all(pegs, 0.5, T.top); }
  c.lineJoin = 'round'; c.strokeStyle = '#23262e'; c.lineWidth = 0.09;
  if (thorns.length) for (const [k, col] of [[1, '#eef1f5'], [0.5, '#e5322d']]) { c.fillStyle = col; c.beginPath(); for (const { x, y, s, a } of thorns) { const u = Math.cos(a), v = Math.sin(a), h = (1 - k) * 0.12 * s, p = (d, e) => [x + u * d - v * e, y + v * d + u * e]; c.moveTo(...p(-s * 0.45 * k, h)); c.lineTo(...p(s * 0.45 * k, h)); c.lineTo(...p(0, h + s * 0.95 * k)); c.closePath(); } if (k === 1) c.stroke(); c.fill(); }
  if (discs.length) { c.fillStyle = '#eef1f5'; c.beginPath(); for (const { x, y, r } of discs) { const n = Math.round(r * 14); for (let i = 0; i < n; i++) { const a = i / n * TAU; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + 0.75 / n * TAU) * r * 0.82, y + Math.sin(a + 0.75 / n * TAU) * r * 0.82); } c.closePath(); } c.stroke(); c.fill(); all(discs, 0.42, '#e5322d'); }
}
