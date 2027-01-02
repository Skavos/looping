// What a track looks like: a polished rail of brass, the brightest line in the picture. One language for everything: brass can be ridden, a dark wall with a thin edge is a ceiling, glass is ice. Circles and points are the same rail, bent round or running out sharp.
// Works in the page and in the worker.
const TAU = Math.PI * 2, BY = 0.46; // no stroke is wider than this to either side
export const THICK = 0.25;           // height of the rail
const BOW = ['#c5341f', '#dc7a2b', '#e9b53c', '#4b8a4a', '#6ea7bd', '#34568a'], BAND = 0.05;  // the rainbow track: the colours of the unicorn's ribbon (rainbow.js), side by side
const DARK = '#1b1207', WALL = '#0b100e', EDGE = '#8d7344', DROP = 'rgba(4,6,5,';
const BRASS = [[1, '#7d5620', 0], [0.66, '#bd8c3a', 0.14], [0.36, '#e8c573', 0.24], [0.12, '#fff4d2', 0.31]]; // round metal under a lamp: how wide of the whole, which colour, how far towards the light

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

const hoops = new Map(), hoop = r => { if (!hoops.has(r)) hoops.set(r, Array.from({ length: 49 }, (_, i) => ({ x: Math.cos(-i / 48 * TAU) * r, y: Math.sin(-i / 48 * TAU) * r }))); return hoops.get(r); };
// the rail hangs below the surface the wheels roll on
export function trace(s, closed, bow) { // a line that runs to the left is ridden on its other side, a wall on both; an outline is touched from outside
  if (closed) { const shape = thin(s); return { shape, bow, line: [], ice: [], drops: [], ...around([shape], 0.2) }; }
  const long = s[s.length - 1].x - s[0].x, side = long < -s.length * 0.03 ? -1 : long < s.length * 0.03 ? 0 : 1, off = q => { const d = q * side; return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x + (b.y - a.y) / l * d, y: p.y - (b.x - a.x) / l * d }; }); };
  const q = { line: thin(off(THICK / 2)), slim: !side, ice: [], drops: [] };
  if ((bow || s.bow) && side) q.bands = BOW.map((_, i) => thin(off(BAND * (i + 0.5))));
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
  const g = { rocks: [], thin: [], shapes: [], under: [], line: [], slim: [], ice: [], drops: [], bands: BOW.map(() => []) }, all = []; let some = false; const add = q => { some = true; all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); return true; };
  const cut = (p, to, box) => { // only the part of a line that comes near
    let run = null; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i]; if (!hits(Math.min(a.x, c.x) - BY, Math.min(a.y, c.y) - BY, Math.max(a.x, c.x) + BY, Math.max(a.y, c.y) + BY)) { run = null; continue; } if (!run) to.push(run = [a]); run.push(c); }
    if (box) for (const r of to) { some = true; const q = around([r], BY); all.push([{ x: q.x0, y: q.y0 }, { x: q.x1, y: q.y1 }]); }
  };
  for (const r of rocks) if (near(r)) { add(r); g.rocks.push({ edge: r.edge, mass: r.mass, deep: r.deep }); }
  const thin = []; for (const l of thins) if (near(l)) cut(l.p, thin, false); if (thin.length) { cut([], thin, true); g.thin = thin; }
  for (const l of lines) if (near(l)) { if (l.shape) { add(l); g.shapes.push({ p: l.shape, bow: l.bow }); continue; } const run = []; cut(l.line, run, true); if (l.slim) g.slim.push(...run); else if (l.bands) { l.bands.forEach((b, i) => cut(b, g.bands[i], false)); g.under.push(...run); } else g.line.push(...run); for (const i of l.ice) cut(i, g.ice, false); for (const d of l.drops) if (round(d[1], 0.6)) { add(around([d], 0.05)); g.drops.push(d); } }
  const disc = (list, r) => list.filter(q => round(q, r(q)) && add({ x0: q.x - r(q), x1: q.x + r(q), y0: q.y - r(q), y1: q.y + r(q) }));
  for (const q of disc(t.pegs, q => q.r + 0.16)) { g.shapes.push({ p: hoop(q.r).map(({ x, y }) => ({ x: x + q.x, y: y + q.y })), bow: t.bow }); }
  g.shapes.push(...disc(t.tips.filter(q => q.line), () => 0.6).map(q => ({ p: q.p, bow: t.bow, open: true }))); g.feet = disc(t.seesaws, () => 1.4);
  return some ? { ...g, box: around(all, 0) } : null;
}

const path = lists => { const q = new Path2D(); for (const l of lists) l.forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); return q; };
export function paintTrack(c, g) { // metres, y up
  c.lineJoin = c.lineCap = 'round'; const go = (p, col, w, x = 0, y = 0) => { c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); c.restore(); };
  const rail = (p, w) => { go(p, DARK, w + 0.05); for (const [k, col, up] of BRASS) go(p, col, w * k, 0, w * up); };
  for (const r of g.rocks) { // ceilings: the wall of the museum itself, its edge catches a little light
    const edge = path([r.edge]); c.fillStyle = WALL; c.fill(path([r.mass])); go(edge, DARK, 0.2); go(edge, EDGE, 0.1, 0, 0.02); go(edge, '#d9bd80', 0.03, 0, -0.02);
  }
  if (g.thin.length) { const p = path(g.thin); go(p, DARK, 0.1); go(p, '#a98a50', 0.045); } // picture wire
  const line = g.line.length && path(g.line), under = g.under.length && path(g.under), slim = g.slim.length && path(g.slim);
  for (const p of [line, under, slim]) if (p && !g.edge) for (const [w, a, d] of [[0.5, 0.1, 0.16], [0.36, 0.16, 0.13], [0.26, 0.24, 0.1]]) go(p, DROP + a + ')', w, d * 0.55, -d); // it hangs a little in front of the painting
  if (slim) rail(slim, THICK * 0.8);
  if (under) { go(under, DARK, THICK + 0.1); g.bands.forEach((l, i) => go(path(l), BOW[i], BAND + 0.012)); go(path(g.bands[0]), '#e8705a', 0.02); } // seven colours, as a painter sees them: six and the dark edge
  if (line) rail(line, THICK);
  if (g.drops.length) { const p = path(g.drops); go(p, '#2f5a72', 0.04); c.fillStyle = '#cfeaf2'; c.fill(p); } if (g.ice.length) { const p = path(g.ice); go(p, '#17333f', THICK + 0.05); go(p, '#8fc3d6', THICK); go(p, '#eefaff', THICK * 0.42, 0, THICK * 0.2); }
  for (const l of g.shapes) { // circles, and what runs to a point: the very same rail along the inside of the outline, with true corners
    const shape = path([l.p]), rim = path([l.p]); shape.closePath(); if (!l.open) rim.closePath(); c.lineJoin = 'miter'; c.miterLimit = 12;
    if (!l.open) { c.save(); c.translate(0.07, -0.13); c.clip(shape); go(rim, DROP + '.2)', 0.72); go(rim, DROP + '.2)', 0.56); c.restore(); } go(rim, DARK, 0.05); c.save(); c.clip(shape);
    if (l.bow) { go(rim, DARK, 0.68); for (let i = BOW.length; i--;) go(rim, BOW[i], (i + 1) * BAND * 2); go(rim, '#e8705a', 0.05); }
    else for (const [deep, col] of [[THICK + 0.025, DARK], [THICK, '#7d5620'], [THICK * 0.82, '#bd8c3a'], [THICK * 0.58, '#e8c573'], [THICK * 0.3, '#fff4d2'], [THICK * 0.18, '#e8c573'], [THICK * 0.06, '#bd8c3a']]) go(rim, col, deep * 2);
    c.restore(); c.lineJoin = 'round';
  }
  for (const s of g.feet) { c.beginPath(); c.moveTo(s.x, s.y - 0.06); c.lineTo(s.x + 0.62, s.y - 1.31); c.lineTo(s.x - 0.62, s.y - 1.31); c.closePath(); c.fillStyle = '#6d4b1c'; c.fill(); c.strokeStyle = DARK; c.lineWidth = 0.05; c.stroke(); c.fillStyle = '#c4923f'; c.beginPath(); c.moveTo(s.x, s.y - 0.06); c.lineTo(s.x - 0.6, s.y - 1.3); c.lineTo(s.x - 0.22, s.y - 1.3); c.fill(); }
}
// One square of the plane as a picture; R: dots a metre, x0 and y1: its upper left corner
export function paintCell(cv, soft, { R, x0, y1, g }) { const c = cv.getContext('2d', soft); c.setTransform(R, 0, 0, -R, -x0 * R, y1 * R); paintTrack(c, g); return cv; }
