// The look of every world: six inks, big calm shapes with clean edges. Whatever colour a painter asks for, it gets the ink of that lightness.
// The scenery far behind is paler, so the track and the bike always stand out. Nothing is worked out dot by dot, so a world is painted in an instant.
import { INKS, TONES, DEEP, HAZE } from './inks.js';

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), kits = new Map();
function kit(world, how) { // the inks of one layer, already as pale as they shall be
  const id = world + how; if (kits.has(id)) return kits.get(id);
  const inks = INKS[world].map(hex), [air, far, mid] = HAZE[world] || HAZE[0], to = inks[air], k = how === 'far' ? far : how === 'mid' ? mid : 0;
  const q = { inks: inks.map(c => c.map((v, i) => Math.round(v + (to[i] - v) * k))), tone: TONES[world], add: DEEP[how] || 0, known: new Map() }; kits.set(id, q); return q;
}
const read = text => { // any colour the painters use: #abc, #aabbcc, #aabbccdd, rgb(), rgba()
  if (text[0] === '#') { const s = text.length < 6 ? text.replace(/[^#]/g, '$&$&') : text; return [...hex(s), s.length > 7 ? parseInt(s.slice(7, 9), 16) / 255 : 1]; }
  const n = text.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n[3] ?? 1];
};
const index = (q, r, g, b) => { const [R, G, B, lo, hi] = q.tone; return Math.max(0, Math.min(5, Math.floor(6 * (((r * R + g * G + b * B) / 255 - lo) / (hi - lo) + q.add)))); };
function ink(q, text) { let c = q.known.get(text); if (!c) { const [r, g, b, a] = read(text), i = q.inks[index(q, r, g, b)]; q.known.set(text, c = a < 1 ? `rgba(${i.join()},${a})` : `rgb(${i.join()})`); } return c; }
function bands(q, g) { // a gradient becomes a few even bands
  if (g.done) return g.done; const s = g.stops.map(([o, c]) => [o, ...read(c)]).sort((a, b) => a[0] - b[0]), N = 48; let was = '';
  for (let i = 0; i < N; i++) {
    const o = (i + 0.5) / N, k = s.findIndex(p => p[0] >= o), b = s[k < 0 ? s.length - 1 : k], a = s[Math.max(0, (k < 0 ? s.length : k) - 1)], t = b[0] > a[0] ? Math.max(0, Math.min(1, (o - a[0]) / (b[0] - a[0]))) : 0, v = a.map((x, j) => x + (b[j] - x) * t), alpha = v[4] > 0.99 ? 1 : Math.round(v[4] * 8) / 8, c = `rgba(${q.inks[index(q, v[1], v[2], v[3])].join()},${alpha})`;
    if (c !== was) { if (was) g.real.addColorStop(i / N, was); g.real.addColorStop(i / N, c); was = c; }
  }
  return g.done = g.real;
}
export function dye(c, world, how) { // from now on this drawing uses the inks of the world
  const q = kit(world, how), proto = Object.getPrototypeOf(c);
  for (const key of ['fillStyle', 'strokeStyle']) { const own = Object.getOwnPropertyDescriptor(proto, key); Object.defineProperty(c, key, { configurable: true, get: () => own.get.call(c), set: v => own.set.call(c, typeof v === 'string' ? ink(q, v) : v.stops ? bands(q, v) : v) }); }
  for (const key of ['createLinearGradient', 'createRadialGradient']) c[key] = (...at) => { const g = { real: proto[key].apply(c, at), stops: [], addColorStop: (o, col) => g.stops.push([o, col]) }; return g; };
  return c;
}
