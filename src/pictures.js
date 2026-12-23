// The pictures a world is made of: far and near scenery, the floor, the objects at the roadside. Painted once, then only copied.
// No page in here: a worker (painter.js) paints ahead, the page itself only when something is needed at once.
import { THEMES } from './themes.js';
import { dye } from './dye.js';

const TAU = Math.PI * 2;
export const LAYERS = { far: [0.14, 0.62], mid: [0.34, 0.72] }; // speed against the track, how fine it is painted
export const STAGE = 560, WIDE = 1024; // metres of scenery painted for one world; widest picture in dots, longer ones are cut into tiles
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sheet = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
// In the worker everything is painted by the processor: the graphics chip has the picture of the ride to draw and would have to wait. The browser is told so with willReadFrequently.
export const soft = { willReadFrequently: true }; const how = (alpha = true) => ({ alpha, willReadFrequently: typeof document === 'undefined' });

// Everything one world needs, one picture after the other: { key, img, ... }. size: { w, h, dpr } of the screen, skip: what is there already
export function* pictures(world, size, long = STAGE, skip = () => false) {
  for (const name in LAYERS) yield* layer(name, world, size, long, skip);
  const tall = Math.round(size.h * size.dpr); if (!skip('ground')) yield ground(world, tall);
  for (const p of kinds(world)) if (!skip('s' + p.seed)) yield thing(world, p, tall);
}
function* layer(name, world, { w, h, dpr }, long, skip) {
  const [slow, res] = LAYERS[name], fn = THEMES[world][name]; if (!fn) return;
  const span = w + (long + 30) * h / 10 * slow + 40, H = h * (1 + slow * 2.6), k = res * Math.min(dpr, 1.6), u = H / 560;
  const put = (c, k, x, top) => { c.setTransform(k * u, 0, 0, k * u, -x, -top * k); fn(c, span / u, 560, rng(5)); };
  let top = 0; if (name !== 'far') { // the empty sky above the scenery need not be copied sixty times a second
    const n = 48 / H, t = sheet(Math.ceil(span * n), 48), q = t.getContext('2d', soft); put(q, n, 0, 0);
    const d = q.getImageData(0, 0, t.width, 48).data, i = d.findIndex((v, i) => i % 4 === 3 && v); top = Math.max(0, Math.floor(i / 4 / t.width) - 1) / n;
  }
  const all = Math.ceil(span * k), high = Math.ceil((H - top) * k);
  for (let x = 0; x < all; x += WIDE) { // neighbours share two dots, so no seam shows
    const key = name + x; if (skip(key)) continue; const cv = sheet(Math.min(WIDE + 2, all - x), high); put(dye(cv.getContext('2d', how(name !== 'far')), world, name), k, x, top);
    yield { key, name, img: cv, x: x / k, long: cv.width / k, slow, top, w: span, h: H };
  }
}
function thing(world, { k, s, seed }, tall) { // an object at the roadside with its shadow, cut to its real size; tall: height of the screen in dots
  const S = Math.round(tall / 10.5 * s), paint = c => { c.fillStyle = 'rgba(20,10,20,.2)'; c.beginPath(); c.ellipse(0.3, 0, 1.8, 0.2, 0, 0, TAU); c.fill(); THEMES[world].props[k](c, rng(seed)); };
  const t = sheet(120, 80), q = t.getContext('2d', soft); q.setTransform(10, 0, 0, -10, 60, 70); paint(q);
  const d = q.getImageData(0, 0, 120, 80).data; let x0 = 120, x1 = 0, y0 = 80, y1 = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i]) { const x = n % 120, y = n / 120 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const X = (x0 - 61) / 10, Y = (71 - y0) / 10, w = (x1 - x0 + 3) / 10, h = (y1 - y0 + 3) / 10, cv = sheet(Math.ceil(w * S), Math.ceil(h * S)), c = dye(cv.getContext('2d', how()), world, 'prop'); c.setTransform(S, 0, 0, -S, -X * S, Y * S); paint(c);
  return { key: 's' + seed, img: cv, x: X * s, y: Y * s, w: w * s, h: h * s };
}
function ground(world, tall) { // the floor repeats, so one piece of it is enough
  const theme = THEMES[world], S = Math.round(tall / 10.5), wide = { check: 20, rug: 21 }[theme.pattern] || 20, cv = sheet(wide * S, 3.2 * S | 0), c = dye(cv.getContext('2d', how(false)), world, 'floor'); c.setTransform(S, 0, 0, -S, 0, 1.25 * S); floor(c, 0, wide, 1.25 - cv.height / S, theme);
  return { key: 'ground', img: cv, w: wide, h: cv.height / S };
}
// what stands along a track, the same for every ride through a world: five objects in two sizes
const one = (world, k, two) => ({ k, s: two ? 0.9 : 1.15, seed: world * 100 + k * 2 + two });
const kinds = world => Array.from({ length: 10 }, (_, i) => one(world, i >> 1, i & 1));
export function scatter(world, x0, x1 = x0 + 900) { const R = rng(world * 77 + 3), list = []; let last = -1; for (let x = x0 - 8; x < x1; x += 11 + R() * 8) { let k = Math.floor(R() * 5); if (k === last) k = (k + 2) % 5; last = k; list.push({ x, ...one(world, k, R() < 0.5 ? 1 : 0) }); } return list; }

function floor(c, left, right, low, theme) {
  const [a, b, d] = theme.floor, k = theme.pattern, top = 1.25;
  c.fillStyle = a; c.fillRect(left, low - 1, right - left, top - low + 1);
  const each = (step, fn) => { const n = Math.round((right - left) / step); for (let i = -1; i <= n; i++) fn(i * step, (i + n) % n); }; // the last piece meets the first
  if (k === 'check') each(2, (x, i) => { for (let r = 0; r < 5; r++) { const y = top - r * 0.62, e = (i & 1) + (r & 1); if (!e) continue; c.fillStyle = e > 1 ? b : d; c.fillRect(x, y - 0.62, 2, 0.62); } });
  else if (k === 'rug') each(3, x => { c.fillStyle = b; c.fillRect(x, low - 1, 1.2, top - low + 1); c.fillStyle = d; c.fillRect(x + 1.9, low - 1, 0.35, top - low + 1); });
  else if (k === 'waves') { c.fillStyle = b; for (let r = 0; r < 4; r++) each(4, (x, i) => { c.beginPath(); c.ellipse(x + r * 1.7, top - 0.25 - r * 0.5, 1 + ((i * 7 + r) % 3 + 3) % 3 * 0.25, 0.05 + r * 0.02, 0, 0, TAU); c.fill(); }); }
  else each(5, (x, i) => { for (let r = 0; r < 3; r++) { c.fillStyle = r & 1 ? d : b; c.beginPath(); c.ellipse(x + r * 1.9 + (i * 37 % 5) * 0.3, top - 0.4 - r * 0.6, 0.8 + (Math.abs(i * 13 + r) % 4) * 0.25, 0.1 + r * 0.04, 0, 0, TAU); c.fill(); } });
  c.fillStyle = d; c.fillRect(left, top - 0.09, right - left, 0.09);
}
