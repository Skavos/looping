// The unfinished picture. At night every painting of the museum is only laid in, dark and in one tone; where somebody rides, the colour comes.
// The ground is made from the painting itself, in the worker: a quarter as large, its light and shade kept, most of its colour gone.
import { sheet } from './tiles.js';
export const LESS = 4; // the ground is this much smaller than the painting
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function groundOf(pic) {
  const w = Math.ceil(pic.width / LESS), h = Math.ceil(pic.height / LESS), cv = sheet(w, h), c = cv.getContext('2d', { alpha: false, willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(pic, 0, 0, w, h);
  const data = c.getImageData(0, 0, w, h), d = data.data, n = w * h, L = new Float32Array(n), many = new Uint32Array(256), mean = [0, 0, 0];
  for (let i = 0; i < n; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; mean[0] += r; mean[1] += g; mean[2] += b; many[Math.round(L[i] = r * 0.299 + g * 0.587 + b * 0.114)]++; }
  const at = k => { let sum = 0; for (let v = 0; v < 256; v++) if ((sum += many[v]) >= n * k) return v; return 255; }, lo = at(0.02), hi = Math.max(lo + 30, at(0.98)), grey = (mean[0] * 0.299 + mean[1] * 0.587 + mean[2] * 0.114) / n || 1, hue = mean.map(v => 0.55 + 0.45 * v / n / grey);
  const wide = blur(L, w, h, 12), far = blur(L, w, h, 46), wall = [0.84, 1.05, 0.96]; // what is lighter or darker than its surroundings is drawn a little clearer, like the first lines of the painter
  for (let i = 0; i < n; i++) { const t = clamp((L[i] - lo) / (hi - lo), 0, 1), line = clamp((L[i] - wide[i]) / (hi - lo), -0.25, 0.3), form = clamp((L[i] - far[i]) / (hi - lo), -0.4, 0.4), v = Math.max(5, 15 + 20 * t * t + 52 * line + 26 * form), own = Math.max(L[i], 24); for (let k = 0; k < 3; k++) d[i * 4 + k] = v * (hue[k] * 0.3 + 0.35 * d[i * 4 + k] / own + 0.35 * wall[k]) + 1; } // a little of the colour of the wall: the dark half belongs to the same night as the room around it
  c.putImageData(data, 0, 0); return cv;
}
function blur(src, w, h, r) { // a mean over a square, twice running sums: fast enough for a phone
  const out = new Float32Array(w * h), row = new Float32Array(w * h), size = r * 2 + 1;
  for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += src[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { row[o + x] = s / size; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += row[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / size; s += row[Math.min(h - 1, y + r + 1) * w + x] - row[Math.max(0, y - r) * w + x]; } }
  return out;
}

// What has been painted so far. Every touch of the brush is put into the squares of the painting once and for all, so the ride costs no more than a finished picture would.
const SPAN = 150, TAU = Math.PI * 2; // dots of the painting between two touches
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
let brush = null, loaded = null;
function brushes() { // three touches of a broad brush: a full body, ends that run dry
  if (brush) return brush; const n = 384; brush = [1, 2, 3].map(k => { const cv = sheet(n, n), c = cv.getContext('2d'); c.lineCap = 'round'; let seed = k * 100; const r = () => noise(seed++);
    for (let i = 0; i < 90; i++) { const u = (r() + r() + r()) / 1.5 - 1, y = n / 2 + u * n * 0.46, half = Math.sqrt(Math.max(0, 1 - u * u)) * n * 0.485, tilt = (r() - 0.5) * 18; c.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.25})`; c.lineWidth = 1.5 + r() * 5; c.beginPath(); c.moveTo(n / 2 - half * (1 - 0.12 * r()), y + 9); c.bezierCurveTo(n * 0.36, y - 5, n * 0.64, y - 5, n / 2 + half * (1 - 0.12 * r()), y + 9 + tilt); c.stroke(); } // thin paint, it reaches further
    for (let i = 0; i < 230; i++) { const u = (r() + r() + r()) / 1.5 - 1, y = n / 2 + u * n * 0.45, half = Math.sqrt(Math.max(0, 1 - u * u)) * n * 0.46, a = n / 2 - half * (1 - 0.45 * r() ** 2), b = n / 2 + half * (1 - 0.45 * r() ** 2), tilt = (r() - 0.5) * 14; c.strokeStyle = `rgba(0,0,0,${0.5 + r() * 0.5})`; c.lineWidth = 3 + r() * 8; c.beginPath(); c.moveTo(a, y + 9); c.bezierCurveTo(n * 0.36, y - 5, n * 0.64, y - 5, b, y + 9 + tilt); c.stroke(); } return cv; });
  return brush;
}
export class Paint {
  constructor(kit) { this.kit = kit; this.done = new Set(); this.wet = []; this.parts = new Map(); this.left = null; }
  get full() { return this.left === 0; }
  // everything to the left of the rider, nearest first; all: to the last corner. x, y: where the brush is, x0 to x1 and y0 to y1: what one sees, in dots of the painting
  reach(x, y, x0, y0, x1, y1, all) {
    const { kit } = this; if (!kit.full || this.full) return; const most = Math.ceil(kit.w / SPAN), high = Math.ceil(kit.h / SPAN), at = [], to = all ? x1 + SPAN : x;
    for (let i = Math.max(0, Math.floor(x0 / SPAN) - 1); i <= Math.min(most, Math.floor(to / SPAN)); i++) for (let j = Math.max(0, Math.floor(y0 / SPAN) - 1); j <= Math.min(high, Math.ceil(y1 / SPAN)); j++) { const key = i * 64 + j; if (this.done.has(key)) continue; const s = noise(key), u = (i + 0.5 + (s - 0.5) * 0.5) * SPAN, v = (j + 0.5 + (noise(key + 7) - 0.5) * 0.5) * SPAN; if (u > to + (all ? 0 : (noise(j + 31) - 0.5) * 300)) continue; /* never one straight front */ at.push([Math.hypot(u - x, (v - y) * 0.8), key, u, v, s]); }
    at.sort((a, b) => a[0] - b[0]); for (const [, key, u, v, s] of at.slice(0, all ? 5 : 2)) { this.done.add(key); this.touch(u, v, SPAN * (2.5 + s * 0.7), (noise(key + 3) - 0.5) * 1.1, Math.floor(noise(key + 5) * 3)); }
    if (all && !at.length) this.left = 0;
  }
  touch(x, y, size, turn, which) { // the painting, cut out by the brush
    const n = Math.ceil(size * 1.3), x0 = Math.round(x - n / 2), y0 = Math.round(y - n / 2); if (!loaded || loaded.width < n) loaded = sheet(n, n); const q = loaded.getContext('2d'), on = [];
    for (const t of this.kit.tiles) { const a = Math.max(t.x, x0), b = Math.max(t.y, y0), w = Math.min(t.x + t.w, x0 + n) - a, h = Math.min(t.y + t.h, y0 + n) - b; if (w >= 1 && h >= 1) on.push([t, a, b, w, h]); } if (!on.length) return;
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, loaded.width, loaded.height); q.translate(n / 2, n / 2); q.rotate(turn); q.scale(1.28, 0.92); q.drawImage(brushes()[which], -size / 2, -size / 2, size, size); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop';
    for (const [t, a, b, w, h] of on) q.drawImage(t.img, a - t.x, b - t.y, w, h, a - x0, b - y0, w, h);
    for (const [t, a, b, w, h] of on) this.part(t).drawImage(loaded, a - x0, b - y0, w, h, a - t.x, b - t.y, w, h);
  }
  part(t) { // a square that is being painted: first its ground
    let c = this.parts.get(t); if (c) return c; const cv = sheet(t.w, t.h), g = this.kit.ground; c = cv.getContext('2d', { alpha: false }); c.imageSmoothingQuality = 'high'; if (g) c.drawImage(g, t.x / LESS, t.y / LESS, t.w / LESS, t.h / LESS, 0, 0, t.w, t.h); this.parts.set(t, c); return c;
  }
  look(t) { return this.full ? t.img : this.parts.get(t)?.canvas; } // nothing: still only the ground
  end() { for (const c of this.parts.values()) c.canvas.width = 0; this.parts.clear(); }
}
