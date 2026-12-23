// The look of every world: six inks, big calm shapes with clean edges. Whatever colour a painter asks for, it gets the ink of that lightness.
// All scenery fades into the air of its world, so the track, everything on it and the bike always stand out. Nothing is worked out dot by dot, so a world is painted in an instant.
import { INKS, TONES, DEEP, AIR, PALE } from './inks.js';

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), kits = new Map();
// Fading in the way the eye mixes (Oklab), without the grey that lies between two opposite colours
const up = v => (v /= 255) > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92, down = v => Math.round(255 * Math.max(0, Math.min(1, v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : v * 12.92)));
function seen(c) { const [r, g, b] = c.map(up), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; }
function ofSeen([L, a, b]) { const l = (L + 0.3963 * a + 0.2158 * b) ** 3, m = (L - 0.1056 * a - 0.0639 * b) ** 3, s = (L - 0.0895 * a - 1.2915 * b) ** 3; return [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2685 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s].map(down); }
function fade(from, to, k) { const p = seen(from), q = seen(to), [L, a, b] = p.map((v, i) => v + (q[i] - v) * k), c = Math.hypot(a, b), want = Math.hypot(p[1], p[2]) * (1 - k) + Math.hypot(q[1], q[2]) * k, f = c > 0.004 ? Math.min(3, (0.8 * want + 0.2 * c) / c) : 1; return ofSeen([L, a * f, b * f]); }
function kit(world, how) { // the inks of one layer, already as pale as they shall be
  const id = world + how; if (kits.has(id)) return kits.get(id);
  const inks = INKS[world].map(hex), to = hex(AIR[world]), k = PALE[how] || 0;
  const q = { inks: k ? inks.map(c => fade(c, to, k)) : inks, tone: TONES[world], add: DEEP[how] || 0, known: new Map() }; kits.set(id, q); return q;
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
// Cut by hand: straight edges are never quite straight. The same place always gives the same edge, so neighbouring shapes still meet.
const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
function byHand(c) {
  const proto = Object.getPrototypeOf(c); let X = 0, Y = 0, k = 1;
  const size = () => { const m = proto.getTransform.call(c); return k = Math.hypot(m.a, m.b) || 1; };
  const edge = (to, x, y) => { // from the last point to this one, a point every 26 pixels, each a little off
    const l = Math.hypot(x - X, y - Y) * k, n = Math.min(60, Math.round(l / 26)), dx = -(y - Y) / (l / k || 1), dy = (x - X) / (l / k || 1);
    for (let i = 1; i < n; i++) { const u = X + (x - X) * i / n, v = Y + (y - Y) * i / n, a = noise(Math.round(u * k), Math.round(v * k)) * Math.min(2, l / 55) / k; to(u + dx * a, v + dy * a); }
    to(x, y); X = x; Y = y;
  };
  c.moveTo = (x, y) => { size(); X = x; Y = y; proto.moveTo.call(c, x, y); };
  c.lineTo = (x, y) => edge((u, v) => proto.lineTo.call(c, u, v), x, y);
  c.quadraticCurveTo = (a, b, x, y) => { X = x; Y = y; proto.quadraticCurveTo.call(c, a, b, x, y); };
  c.bezierCurveTo = (a, b, d, e, x, y) => { X = x; Y = y; proto.bezierCurveTo.call(c, a, b, d, e, x, y); };
  c.fillRect = (x, y, w, h) => { // small dots and whole skies stay as they are
    size(); if (Math.min(Math.abs(w), Math.abs(h)) * k < 5 || Math.abs(w) * k > 900) return proto.fillRect.call(c, x, y, w, h);
    const p = new Path2D(), to = (u, v) => p.lineTo(u, v); p.moveTo(X = x, Y = y); edge(to, x + w, y); edge(to, x + w, y + h); edge(to, x, y + h); edge(to, x, y); proto.fill.call(c, p);
  };
  return c;
}
export function dye(c, world, how) { // from now on this drawing uses the inks of the world
  const q = kit(world, how), proto = Object.getPrototypeOf(c);
  for (const key of ['fillStyle', 'strokeStyle']) { const own = Object.getOwnPropertyDescriptor(proto, key); Object.defineProperty(c, key, { configurable: true, get: () => own.get.call(c), set: v => own.set.call(c, typeof v === 'string' ? ink(q, v) : v.stops ? bands(q, v) : v) }); }
  for (const key of ['createLinearGradient', 'createRadialGradient']) c[key] = (...at) => { const g = { real: proto[key].apply(c, at), stops: [], addColorStop: (o, col) => g.stops.push([o, col]) }; return g; };
  return how === 'floor' ? c : byHand(c); // floors repeat, their pieces have to meet
}
