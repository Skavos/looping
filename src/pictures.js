// The pictures a world is made of: far and near scenery, the floor, the objects at the roadside. Painted once, printed (print.js), then only copied.
// No page in here: while riding, the next world is painted by a worker (painter.js), everything else by the page itself.
import { THEMES } from './themes.js';

const TAU = Math.PI * 2;
export const LAYERS = { far: [0.14, 0.42], mid: [0.34, 0.66] }; // speed against the track, painting resolution
export const STAGE = 480; // metres of scenery painted for one world on the endless track
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sheet = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
const soft = { willReadFrequently: true }, paper = more => typeof document === 'undefined' ? { ...more, ...soft } : more; // the worker reads every dot again

// size: { w, h, dpr } of the picture on the screen, long: metres of track; each returns { cv, how, px } for the press and where it belongs
export function layer(name, world, { w, h, dpr }, long) {
  const [slow, res] = LAYERS[name], fn = THEMES[world][name]; if (!fn) return null;
  const span = w + (long + 30) * h / 10 * slow + 40, H = h * (1 + slow * 2.6), k = Math.min(res * Math.min(dpr, 1.6), 4096 / span);
  const u = H / 560, put = (c, k, top) => { c.setTransform(k * u, 0, 0, k * u, 0, -top * k); fn(c, span / u, 560, rng(5)); };
  let top = 0; if (name !== 'far') { // the empty sky above the scenery need not be copied sixty times a second
    const n = 48 / H, t = sheet(Math.ceil(span * n), 48), q = t.getContext('2d', soft); put(q, n, 0);
    const d = q.getImageData(0, 0, t.width, 48).data, i = d.findIndex((v, i) => i % 4 === 3 && v); top = Math.max(0, Math.floor(i / 4 / t.width) - 1) / n;
  }
  const cv = sheet(Math.ceil(span * k), Math.ceil((H - top) * k)); put(cv.getContext('2d', paper({ alpha: name !== 'far' })), k, top);
  return { cv, how: name, px: k * h / 384, k, slow, top, w: span, h: H };
}
export function thing(world, { k, s, seed }, tall) { // an object at the roadside with its shadow, cut to its real size; tall: height of the screen in dots
  const S = Math.round(tall / 10.5 * s), paint = c => { c.fillStyle = 'rgba(20,10,20,.2)'; c.beginPath(); c.ellipse(0.3, 0, 1.8, 0.2, 0, 0, TAU); c.fill(); THEMES[world].props[k](c, rng(seed)); };
  const t = sheet(120, 80), q = t.getContext('2d', soft); q.setTransform(10, 0, 0, -10, 60, 70); paint(q);
  const d = q.getImageData(0, 0, 120, 80).data; let x0 = 120, x1 = 0, y0 = 80, y1 = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i]) { const x = n % 120, y = n / 120 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const X = (x0 - 61) / 10, Y = (71 - y0) / 10, w = (x1 - x0 + 3) / 10, h = (y1 - y0 + 3) / 10, cv = sheet(Math.ceil(w * S), Math.ceil(h * S)), c = cv.getContext('2d', paper()); c.setTransform(S, 0, 0, -S, -X * S, Y * S); paint(c);
  return { cv, how: 'prop', px: S / 70, S, x: X * s, y: Y * s, w: w * s, h: h * s };
}
export function ground(world, tall) { // the floor repeats, so one piece of it is enough
  const theme = THEMES[world], S = Math.round(tall / 10.5), wide = { check: 20, rug: 21 }[theme.pattern] || 20, cv = sheet(wide * S, 3.2 * S | 0), c = cv.getContext('2d', paper({ alpha: false })); c.setTransform(S, 0, 0, -S, 0, 1.25 * S); floor(c, 0, wide, 1.25 - cv.height / S, theme);
  return { cv, how: 'floor', px: 1, key: `${world} ${S}`, w: wide, h: cv.height / S };
}
// what stands along the endless track, the same for every ride through a world
export function scatter(world, x0) { const R = rng(world * 77 + 3), list = []; let last = -1; for (let x = x0 - 8; x < x0 + 900; x += 11 + R() * 8) { let k = Math.floor(R() * 5); if (k === last) k = (k + 2) % 5; last = k; const two = R() < 0.5; list.push({ x, k, s: two ? 0.9 : 1.15, seed: world * 100 + k * 2 + two }); } return list; }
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
