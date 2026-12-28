// What a track looks like: a gilded moulding, like the frame of a painting. One language for everything: gold with a bright bead can be ridden, dark wood is a ceiling, glass is ice. Circles and points are the same moulding, bent round or running out sharp.
// Works in the page and in the worker.
const TAU = Math.PI * 2, BY = 0.46; // no stroke is wider than this to either side
export const THICK = 0.4;            // height of the moulding
const BOW = ['#c5341f', '#dc7a2b', '#e9b53c', '#4b8a4a', '#6ea7bd', '#34568a'], BAND = 0.066;  // the rainbow track: the colours of the unicorn's ribbon (rainbow.js), side by side instead of the carving
const DARK = '#2a1706', GOLD = '#b9802a', BEAD = '#f8d680', SHINE = '#fff6cf', HOLLOW = '#85500f', RIDGE = '#e3ae4c', LEAF = '#eec064', WALL = '#5a2422', STRIPE = '#64302b', WOOD = '#21120c';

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

// the carving inside an outline that is walked through clockwise, wherever there is room for it
function carve(s) {
  const l = [], n = s.length - 1; let way = 0.17;
  for (let i = 0; i < n; i++) { const a = s[i], b = s[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y), u = (b.x - a.x) / (d || 1), v = (b.y - a.y) / (d || 1); while (way < d) { const x = a.x + u * way + v * 0.235, y = a.y + v * way - u * 0.235; if (s.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 > 0.045)) l.push([x, y, Math.atan2(v, u)]); way += 0.34; } way -= d; }
  return l;
}
const hoops = new Map(), hoop = r => { if (!hoops.has(r)) hoops.set(r, Array.from({ length: 49 }, (_, i) => ({ x: Math.cos(-i / 48 * TAU) * r, y: Math.sin(-i / 48 * TAU) * r }))); return hoops.get(r); };
// the moulding hangs below the surface the wheels roll on
export function trace(s, closed, bow) { // a line that runs to the left is ridden on its other side, a wall on both; an outline is touched from outside
  if (closed) { const shape = thin(s); return { shape, bow, cut: carve(s), line: [], bead: [], low: [], leaves: [], ice: [], drops: [], ...around([shape], 0.2) }; }
  const long = s[s.length - 1].x - s[0].x, side = long < -s.length * 0.03 ? -1 : long < s.length * 0.03 ? 0 : 1, off = q => { const d = q * side; return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x + (b.y - a.y) / l * d, y: p.y - (b.x - a.x) / l * d }; }); };
  const q = { line: thin(off(THICK / 2)), bead: thin(off(0.085)), low: thin(off(0.345)), slim: !side, leaves: [], ice: [], drops: [] };
  if ((bow || s.bow) && side) q.bands = BOW.map((_, i) => thin(off(BAND * (i + 0.5)))); else if (side) { const mid = off(0.235); let way = 0.17; for (let i = 1; i < mid.length; i++) { const a = mid[i - 1], b = mid[i], l = Math.hypot(b.x - a.x, b.y - a.y); while (way < l) { const k = way / l; q.leaves.push([a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, Math.atan2(b.y - a.y, b.x - a.x)]); way += 0.34; } way -= l; } } // the carving
  if (s.some(p => p.ice)) { // ice: glass with icicles under it
    const mid = off(THICK / 2), low = off(THICK);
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
  const g = { rocks: [], thin: [], shapes: [], under: [], line: [], slim: [], bead: [], low: [], leaves: [], ice: [], drops: [], bands: BOW.map(() => []) }, all = []; let some = false; const add = q => { some = true; all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); return true; };
  const cut = (p, to, box) => { // only the part of a line that comes near
    let run = null; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i]; if (!hits(Math.min(a.x, c.x) - BY, Math.min(a.y, c.y) - BY, Math.max(a.x, c.x) + BY, Math.max(a.y, c.y) + BY)) { run = null; continue; } if (!run) to.push(run = [a]); run.push(c); }
    if (box) for (const r of to) { some = true; const q = around([r], BY); all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); }
  };
  for (const r of rocks) if (near(r)) { add(r); g.rocks.push({ edge: r.edge, mass: r.mass, deep: r.deep }); }
  const thin = []; for (const l of thins) if (near(l)) cut(l.p, thin, false); if (thin.length) { cut([], thin, true); g.thin = thin; }
  for (const l of lines) if (near(l)) { if (l.shape) { add(l); g.shapes.push({ p: l.shape, cut: l.cut, bow: l.bow }); continue; } const run = []; cut(l.line, run, true); if (l.slim) g.slim.push(...run); else if (l.bands) { l.bands.forEach((b, i) => cut(b, g.bands[i], false)); g.under.push(...run); } else { g.line.push(...run); cut(l.bead, g.bead, false); cut(l.low, g.low, false); for (const f of l.leaves) if (hits(f[0] - 0.16, f[1] - 0.16, f[0] + 0.16, f[1] + 0.16)) g.leaves.push(f); } for (const i of l.ice) cut(i, g.ice, false); for (const d of l.drops) if (round(d[1], 0.6)) { add(around([d], 0.05)); g.drops.push(d); } }
  const disc = (list, r) => list.filter(q => round(q, r(q)) && add({ x0: q.x - r(q), x1: q.x + r(q), y0: q.y - r(q), y1: q.y + r(q) }));
  for (const q of disc(t.pegs, q => q.r + 0.16)) { const p = hoop(q.r), on = ([x, y, a]) => [x + q.x, y + q.y, a]; g.shapes.push({ p: p.map(({ x, y }) => ({ x: x + q.x, y: y + q.y })), cut: carve(p).map(on), bow: t.bow }); }
  g.shapes.push(...disc(t.tips.filter(q => q.line), () => 0.6).map(q => ({ p: q.p, cut: [], bow: t.bow, open: true }))); g.feet = disc(t.seesaws, () => 1.4);
  return some ? { ...g, box: around(all, 0) } : null;
}

const path = lists => { const q = new Path2D(); for (const l of lists) l.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); return q; };
export function paintTrack(c, g) { // metres, y up
  c.lineJoin = c.lineCap = 'round'; const go = (p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); }, disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const carving = leaves => {
    c.fillStyle = LEAF; c.beginPath(); for (const [x, y, a] of leaves) { c.moveTo(x + Math.cos(a) * 0.115, y + Math.sin(a) * 0.115); c.ellipse(x, y, 0.115, 0.05, a, 0, TAU); } c.fill();
    c.strokeStyle = SHINE; c.lineWidth = 0.022; c.beginPath(); for (const [x, y, a] of leaves) { const u = Math.cos(a), v = Math.sin(a); c.moveTo(x - u * 0.06 - v * 0.016, y - v * 0.06 + u * 0.016); c.lineTo(x + u * 0.05 - v * 0.016, y + v * 0.05 + u * 0.016); } c.stroke();
  };
  for (const r of g.rocks) { // ceilings: the papered wall of the museum with a dark edge
    const mass = path([r.mass]), edge = path([r.edge]); go(edge, 'rgba(253,246,228,.6)', 0.42); c.fillStyle = WALL; c.fill(mass); c.save(); c.clip(mass); c.fillStyle = STRIPE; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of r.mass) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    for (let x = Math.floor(x0 / 1.2) * 1.2; x < x1; x += 1.2) c.fillRect(x, y0, 0.6, y1 - y0); c.restore(); go(edge, WOOD, 0.28); c.save(); c.translate(0, 0.05); go(edge, '#7d4a24', 0.06); c.restore();
  }
  if (g.thin.length) { const p = path(g.thin); go(p, 'rgba(253,246,228,.45)', 0.17); go(p, '#4a2d14', 0.085); } // picture wire
  const line = g.line.length && path(g.line), under = g.under.length && path(g.under), slim = g.slim.length && path(g.slim);
  if (g.edge && line) go(line, g.edge, THICK + 0.2); // stands alone and moves: its light edge comes with it, and no shadow
  c.save(); c.translate(0.05, -0.12); if (line && !g.edge) go(line, 'rgba(20,10,0,.26)', THICK + 0.12); if (under) go(under, 'rgba(20,10,0,.26)', THICK + 0.12); if (slim) go(slim, 'rgba(20,10,0,.26)', 0.36); c.restore(); // it hangs a little in front of the painting
  if (slim) { go(slim, DARK, 0.36); go(slim, GOLD, 0.25); go(slim, BEAD, 0.13); go(slim, SHINE, 0.04); }
  if (under) { go(under, DARK, THICK + 0.1); g.bands.forEach((l, i) => go(path(l), BOW[i], BAND + 0.012)); go(path(g.bands[0]), '#e8705a', 0.02); } // seven colours, as a painter sees them: six and the dark edge
  if (line) {
    const bead = path(g.bead); go(line, DARK, THICK + 0.1); go(line, GOLD, THICK - 0.01); go(line, HOLLOW, 0.14); go(path(g.low), RIDGE, 0.075);
    carving(g.leaves);
    go(bead, HOLLOW, 0.17); go(bead, BEAD, 0.13); c.save(); c.translate(0, 0.012); go(bead, SHINE, 0.045); c.restore();
  }
  if (g.drops.length) { const p = path(g.drops); go(p, '#2f5a72', 0.05); c.fillStyle = '#cfeaf2'; c.fill(p); } if (g.ice.length) { const p = path(g.ice); go(p, '#2f5a72', THICK + 0.1); go(p, '#a9d6e6', THICK - 0.01); c.save(); c.translate(0, 0.07); go(p, '#eefaff', 0.16); c.restore(); }
  for (const l of g.shapes) { // circles, and what runs to a point: the very same moulding along the inside of the outline, with true corners
    const shape = path([l.p]), rim = path([l.p]); shape.closePath(); if (!l.open) rim.closePath(); c.lineJoin = 'miter'; c.miterLimit = 12;
    if (!l.open) { c.save(); c.translate(0.05, -0.12); c.clip(shape); go(rim, 'rgba(20,10,0,.26)', 0.9); c.restore(); } go(rim, DARK, 0.1); c.save(); c.clip(shape);
    if (l.bow) { go(rim, DARK, 0.9); for (let i = BOW.length; i--;) go(rim, BOW[i], (i + 1) * BAND * 2); go(rim, '#e8705a', 0.05); }
    else { for (const [deep, col] of [[0.45, DARK], [0.395, GOLD], [0.3825, RIDGE], [0.3075, GOLD], [0.27, HOLLOW]]) go(rim, col, deep * 2); carving(l.cut); for (const [deep, col] of [[0.17, HOLLOW], [0.15, BEAD], [0.12, SHINE], [0.075, BEAD], [0.02, HOLLOW]]) go(rim, col, deep * 2); }
    c.restore(); c.lineJoin = 'round';
  }
  for (const s of g.feet) { c.beginPath(); c.moveTo(s.x, s.y - 0.06); c.lineTo(s.x + 0.66, s.y - 1.31); c.lineTo(s.x - 0.66, s.y - 1.31); c.closePath(); c.strokeStyle = DARK; c.lineWidth = 0.1; c.stroke(); c.fillStyle = GOLD; c.fill(); c.fillStyle = BEAD; c.beginPath(); c.moveTo(s.x, s.y - 0.06); c.lineTo(s.x - 0.66, s.y - 1.31); c.lineTo(s.x - 0.3, s.y - 1.31); c.fill(); disc(s.x, s.y - 0.95, 0.13, DARK); disc(s.x, s.y - 0.95, 0.08, '#8f2a1c'); }
}
// One square of the plane as a picture; R: dots a metre, x0 and y1: its upper left corner
export function paintCell(cv, soft, { R, x0, y1, g }) { const c = cv.getContext('2d', soft); c.setTransform(R, 0, 0, -R, -x0 * R, y1 * R); paintTrack(c, g); return cv; }
