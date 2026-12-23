// Draws a world: soft back layers, a quiet floor with a few objects, and the track as one clean line.
import { THEMES } from './themes.js';
import { drawBike, helmet, shade } from './bikeart.js';

const TAU = Math.PI * 2;
const LINE = 0.17;                         // thickness of the track
const LAYERS = { far: [0.14, 0.42], mid: [0.34, 0.66] }; // speed against the track, painting resolution
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, k) => a + (b - a) * k;

// Leaves out every point that lies on the way between its neighbours (4 mm)
function thin(p) {
  const keep = new Set([0, p.length - 1]), jobs = [[0, p.length - 1]];
  while (jobs.length) {
    const [i, j] = jobs.pop(), a = p[i], b = p[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); let far = 0.004, at = 0;
    for (let k = i + 1; k < j; k++) { const d = l > 0.01 ? Math.abs((p[k].x - a.x) * dy - (p[k].y - a.y) * dx) / l : Math.hypot(p[k].x - a.x, p[k].y - a.y); if (d > far) { far = d; at = k; } }
    if (at) { keep.add(at); jobs.push([i, at], [at, j]); }
  }
  return p.filter((_, i) => keep.has(i));
}

export class View {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 5, h: 10.5 }; this.bits = [];
  }
  size(w, h, dpr) {
    if (this.w === w && this.h === h && this.dpr === dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    if (this.track) { this.paint(); this.ready(); }
  }
  load(track, world, seed = 1) {
    const same = this.world === world && this.track && Math.abs(this.track.end.x - track.end.x) < 1;
    this.track = track; this.world = world; this.theme = THEMES[world]; this.bits = [];
    // the line is drawn just below the surface the wheels roll on; points that change nothing are left out
    const path = pts => { const q = new Path2D(); thin(pts).forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); return q; };
    this.lines = track.strips.map(s => {
      const off = d => s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x + (b.y - a.y) / l * d, y: p.y - (b.x - a.x) / l * d }; });
      return { x0: Math.min(...s.map(p => p.x)) - 1, x1: Math.max(...s.map(p => p.x)) + 1, line: path(off(LINE * 0.5)), top: path(off(LINE * 0.22)) };
    });
    const R = rng(seed * 77 + world); this.props = [];
    let last = -1;
    for (let x = -8; x < track.end.x + 24; x += 11 + R() * 8) { let k = Math.floor(R() * 5); if (k === last) k = (k + 2) % 5; last = k; this.props.push({ x, k, s: 0.85 + R() * 0.35, seed: Math.floor(R() * 1e6) }); }
    this.sprites = new Map();
    if (this.w) { if (!same) this.paint(); this.ready(); }
  }
  paint() {
    for (const [name, [slow, res]] of Object.entries(LAYERS)) {
      const fn = this.theme[name]; if (!fn) { this[name] = null; continue; }
      const span = this.w + (this.track.end.x + 30) * this.h / 10 * slow + 40, H = this.h * (1 + slow * 2.6), k = Math.min(res * Math.min(this.dpr, 1.6), 2600 / span);
      const u = H / 560, put = (c, k, top) => { c.setTransform(k * u, 0, 0, k * u, 0, -top * k); fn(c, span / u, 560, rng(5)); };
      let top = 0; if (name !== 'far') { // the empty sky above the scenery need not be copied sixty times a second
        const t = document.createElement('canvas'), q = t.getContext('2d', { willReadFrequently: true }), n = 48 / H; t.width = Math.ceil(span * n); t.height = 48; put(q, n, 0);
        const d = q.getImageData(0, 0, t.width, 48).data, i = d.findIndex((v, i) => i % 4 === 3 && v); top = Math.max(0, Math.floor(i / 4 / t.width) - 1) / n;
      }
      const cv = document.createElement('canvas'); cv.width = Math.ceil(span * k); cv.height = Math.ceil((H - top) * k); put(cv.getContext('2d', { alpha: name !== 'far' }), k, top);
      this[name] = { cv, k, slow, top, w: span, h: H };
    }
  }
  ready() { for (const p of this.props) this.sprite(p); this.tile(); } // nothing is painted for the first time while riding
  sprite(p) { // an object at the roadside with its shadow, cut to its real size
    const S = Math.round(this.cv.height / 10.5 * p.s); let s = this.sprites.get(p.seed);
    if (!s || s.S !== S) {
      const paint = c => { c.fillStyle = 'rgba(20,10,20,.2)'; c.beginPath(); c.ellipse(0.3, 0, 1.8, 0.2, 0, 0, TAU); c.fill(); this.theme.props[p.k](c, rng(p.seed)); };
      const t = document.createElement('canvas'), q = t.getContext('2d', { willReadFrequently: true }); t.width = 120; t.height = 80; q.setTransform(10, 0, 0, -10, 60, 70); paint(q);
      const d = q.getImageData(0, 0, 120, 80).data; let x0 = 120, x1 = 0, y0 = 80, y1 = 0; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i]) { const x = n % 120, y = n / 120 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const X = (x0 - 61) / 10, Y = (71 - y0) / 10, w = (x1 - x0 + 3) / 10, h = (y1 - y0 + 3) / 10, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.ceil(w * S); cv.height = Math.ceil(h * S); c.setTransform(S, 0, 0, -S, -X * S, Y * S); paint(c);
      s = { cv, S, x: X * p.s, y: Y * p.s, w: w * p.s, h: h * p.s }; this.sprites.set(p.seed, s);
    }
    return s;
  }
  tile() { // the floor repeats, so one piece of it is enough
    const S = Math.round(this.cv.height / 10.5), wide = { check: 20, rug: 21 }[this.theme.pattern] || 20, key = `${this.world} ${S}`; if (this.ground?.key === key) return;
    const cv = document.createElement('canvas'), c = cv.getContext('2d', { alpha: false }); cv.width = wide * S; cv.height = 3.2 * S | 0; c.setTransform(S, 0, 0, -S, 0, 1.25 * S); this.floor(c, 0, wide, 1.25 - cv.height / S); this.ground = { key, cv, w: wide, h: cv.height / S };
  }

  follow(x, y, vx, vy, dt, snap) { // camera: glides, looks ahead, opens up with speed
    const wide = Math.min(1, Math.hypot(vx, vy) / 20), narrow = Math.max(1, 1.9 / (this.w / this.h));
    const h = (9.8 + wide * 2.2) * narrow, look = Math.max(-3, Math.min(5, vx * 0.3));
    const tx = x + look + h * this.w / this.h * 0.1, ty = Math.max(h * 0.5 - 1.4, y + 0.5 + Math.max(-1.6, Math.min(1, vy * 0.1)));
    const k = snap ? 1 : 1 - Math.exp(-dt * 6), ky = snap ? 1 : 1 - Math.exp(-dt * 5);
    this.cam.x = mix(this.cam.x, tx, k); this.cam.y = mix(this.cam.y, ty, ky); this.cam.h = mix(this.cam.h, h, snap ? 1 : 1 - Math.exp(-dt * 1.8));
  }
  confetti(x, y) {
    const cols = ['#e5322d', '#ffc51f', '#57b8a6', '#2456c9', '#f4f1ea'];
    for (let i = 0; i < 80; i++) { const a = Math.random() * TAU, s = Math.random(); this.bits.push({ x, y, vx: Math.cos(a) * 9 * s, vy: Math.abs(Math.sin(a)) * 12 * s, life: 0, max: 1.9, col: cols[i % 5], a }); }
  }

  // f: { bikes: [{pose, look, alpha, rider, ghost}], blocks, seesaws, debris, marks }
  draw(f, dt) {
    const { c, theme, track } = this, W = this.cv.width, H = this.cv.height, S = H / this.cam.h;
    const left = this.cam.x - W / S / 2, low = this.cam.y - this.cam.h / 2, right = left + W / S;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true;
    this.layer(this.far, left, low); if (this.mid) this.layer(this.mid, left, low);
    c.setTransform(S, 0, 0, -S, -left * S, H + low * S);
    c.scale(1, -1); // pictures stand upright
    if (low < 1.25) { const g = this.ground; for (let x = Math.floor(left / g.w) * g.w; x < right; x += g.w) c.drawImage(g.cv, x, -1.25, g.w + 0.02, g.h); }
    for (const p of this.props) { const s = this.sprite(p), x = p.x + s.x, y = 0.75 + s.y; if (x + s.w > left && x < right && y > low) c.drawImage(s.cv, x, -y, s.w, s.h); }
    c.scale(1, -1);
    const end = track.end.x > left - 2 && track.end.x < right + 2, res = Math.round(H / 9.8), kept = S < res * 1.3 ? res : 0;
    if (end) this.gate(1);
    this.line(left, right);
    for (const b of track.boosts) if (b.x1 > left && b.x0 < right) this.boost(b);
    for (const q of track.springs) if (q.x1 > left && q.x0 < right) this.spring(q);
    for (const s of f.seesaws || track.seesaws.map(q => ({ x: q.x, y: q.y - 0.06, a: 0.3, len: q.len }))) if (s.x + s.len > left && s.x - s.len < right) this.seesaw(s);
    for (const b of f.blocks || track.blocks.map(q => ({ ...q, a: 0 }))) if (b.x > left - 1 && b.x < right + 1) this.block(b);
    for (const b of f.bikes || []) { c.globalAlpha = b.alpha ?? 1; drawBike(c, b.pose, { ...b.look, rider: b.rider !== false, night: theme.night && !b.ghost, res: kept }); c.globalAlpha = 1; }
    for (const d of f.debris || []) {
      c.save(); c.translate(d.x, d.y); c.rotate(d.a);
      if (d.k === 'helmet') helmet(c, d.col); else { c.fillStyle = d.suit; c.beginPath(); c.roundRect(-0.14, -0.26, 0.28, 0.52, 0.1); c.fill(); }
      c.restore();
    }
    if (end) this.gate(0);
    if (f.marks) this.marks(f.marks, S);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; b.life += dt; if (b.life > b.max) { this.bits.splice(i, 1); continue; }
      b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, (1 - b.life / b.max) * 3); c.fillStyle = b.col;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.life * 7); c.fillRect(-0.13, -0.07, 0.26, 0.14); c.restore();
    }
    c.globalAlpha = 1;
  }
  layer(l, left, low) {
    const D = this.dpr, px = this.h / 10 * D * l.slow, w = l.w * D, h = l.h * D, W = this.cv.width, H = this.cv.height;
    this.c.drawImage(l.cv, Math.max(W - w, Math.min(0, -(left + 14) * px)), Math.max(H - h, Math.min(0, H - h + (low + 1.6) * px)) + l.top * D, w, h - l.top * D);
  }
  floor(c, left, right, low) {
    const [a, b, d] = this.theme.floor, k = this.theme.pattern, top = 1.25;
    c.fillStyle = a; c.fillRect(left, low - 1, right - left, top - low + 1);
    const each = (step, fn) => { const n = Math.round((right - left) / step); for (let i = -1; i <= n; i++) fn(i * step, (i + n) % n); }; // the last piece meets the first
    if (k === 'check') each(2, (x, i) => { for (let r = 0; r < 5; r++) { const y = top - r * 0.62, e = (i & 1) + (r & 1); if (!e) continue; c.fillStyle = e > 1 ? b : d; c.fillRect(x, y - 0.62, 2, 0.62); } });
    else if (k === 'rug') each(3, x => { c.fillStyle = b; c.fillRect(x, low - 1, 1.2, top - low + 1); c.fillStyle = d; c.fillRect(x + 1.9, low - 1, 0.35, top - low + 1); });
    else if (k === 'waves') { c.fillStyle = b; for (let r = 0; r < 4; r++) each(4, (x, i) => { c.beginPath(); c.ellipse(x + r * 1.7, top - 0.25 - r * 0.5, 1 + ((i * 7 + r) % 3 + 3) % 3 * 0.25, 0.05 + r * 0.02, 0, 0, TAU); c.fill(); }); }
    else each(5, (x, i) => { for (let r = 0; r < 3; r++) { c.fillStyle = r & 1 ? d : b; c.beginPath(); c.ellipse(x + r * 1.9 + (i * 37 % 5) * 0.3, top - 0.4 - r * 0.6, 0.8 + (Math.abs(i * 13 + r) % 4) * 0.25, 0.1 + r * 0.04, 0, 0, TAU); c.fill(); } });
    c.fillStyle = d; c.fillRect(left, top - 0.09, right - left, 0.09);
  }
  line(left, right) {
    const c = this.c, T = this.theme.track, near = this.lines.filter(l => l.x1 > left && l.x0 < right); c.lineJoin = 'round'; c.lineCap = 'round';
    const go = (part, col, w) => { c.strokeStyle = col; c.lineWidth = w; for (const l of near) c.stroke(l[part]); };
    if (this.theme.night) { c.globalAlpha = 0.16; go('line', T.line, 0.62); c.globalAlpha = 1; }
    go('line', T.under, LINE + 0.07); go('line', T.line, LINE); go('top', T.top, LINE * 0.3);
  }
  boost(b) {
    const c = this.c, L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
    c.save(); c.translate(b.x0, b.y0); c.rotate(b.a); c.fillStyle = this.theme.track.boost || '#ffe14a'; c.strokeStyle = 'rgba(20,16,30,.55)'; c.lineWidth = 0.05;
    for (let d = 0.2; d < L - 0.4; d += 0.75) { c.beginPath(); c.moveTo(d, -0.32); c.lineTo(d + 0.24, -0.32); c.lineTo(d + 0.56, -0.56); c.lineTo(d + 0.24, -0.8); c.lineTo(d, -0.8); c.lineTo(d + 0.32, -0.56); c.closePath(); c.stroke(); c.fill(); }
    c.restore();
  }
  spring(q) { // trampoline: a bright mat on coils
    const c = this.c, T = this.theme.track, w = q.x1 - q.x0, y = q.y - 0.09; c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = T.under; c.lineWidth = 0.09; c.beginPath(); for (const x of [0.4, w / 2, w - 0.4]) for (let i = 0; i < 7; i++) c[i ? 'lineTo' : 'moveTo'](q.x0 + x + (i % 6 ? (i & 1 ? 0.17 : -0.17) : 0), y - 0.1 - i * 0.12); c.stroke();
    c.lineWidth = 0.16; c.beginPath(); c.moveTo(q.x0 + 0.1, y - 0.88); c.lineTo(q.x1 - 0.1, y - 0.88); c.stroke();
    for (const [col, k] of [[T.under, 0.34], [T.spring || '#ff4f8b', 0.25]]) { c.strokeStyle = col; c.lineWidth = k; c.beginPath(); c.moveTo(q.x0 + 0.1, y - 0.03); c.lineTo(q.x1 - 0.1, y - 0.03); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 0.07; c.beginPath(); for (let x = 0.35; x < w - 0.4; x += 0.42) { c.moveTo(q.x0 + x, y - 0.03); c.lineTo(q.x0 + x + 0.16, y - 0.03); } c.stroke();
  }
  seesaw(s) {
    const c = this.c, T = this.theme.track, h = s.len / 2;
    c.fillStyle = T.under; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + 0.62, s.y - 1.25); c.lineTo(s.x - 0.62, s.y - 1.25); c.fill();
    c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.lineCap = 'round'; const go = (w, col, y) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-h + 0.08, y); c.lineTo(h - 0.08, y); c.stroke(); };
    go(LINE + 0.07, T.under, -0.025); go(LINE, T.line, -0.025); go(LINE * 0.3, T.top, 0.025); c.restore();
    c.fillStyle = T.top; c.beginPath(); c.arc(s.x, s.y - 0.02, 0.13, 0, TAU); c.fill(); c.fillStyle = T.under; c.beginPath(); c.arc(s.x, s.y - 0.02, 0.05, 0, TAU); c.fill();
  }
  block(b) {
    const c = this.c, col = ['#d23f31', '#f4c430', '#3f5fa8', '#3b8b5a'][b.k], h = b.s / 2;
    c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = col; c.beginPath(); c.roundRect(-h, -h, b.s, b.s, 0.06); c.fill();
    c.strokeStyle = shade(col, 0.4); c.lineWidth = 0.04; c.strokeRect(-h + 0.1, -h + 0.1, b.s - 0.2, b.s - 0.2); c.restore();
  }
  gate(back) {
    const c = this.c, e = this.track.end, x = e.x + (back ? 0.5 : -0.35), h = 3.5;
    c.fillStyle = back ? '#b9bdc6' : '#f4f1ea'; c.fillRect(x - 0.07, e.y, 0.14, h);
    if (back) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { c.fillStyle = i + j & 1 ? '#23262e' : '#f4f1ea'; c.fillRect(e.x - 0.35 + i * 0.17, e.y + h - (j + 1) * 0.22, 0.171, 0.221); }
    else { c.fillStyle = '#e5322d'; c.beginPath(); c.moveTo(x, e.y + h + 0.75); c.lineTo(x + 0.95, e.y + h + 0.45); c.lineTo(x, e.y + h + 0.15); c.fill(); c.fillStyle = '#f4f1ea'; c.fillRect(x - 0.04, e.y + h, 0.08, 0.8); }
  }
  marks(m, S) { // editor: the chosen piece
    const c = this.c, lo = Math.min(m.y0, m.y1) - 0.9, hi = Math.max(m.y0, m.y1) + (m.up || 1.4);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.strokeStyle = '#fff'; c.lineWidth = 2 * this.dpr / S; c.beginPath(); c.roundRect(m.x0, lo, Math.max(0.6, m.x1 - m.x0), hi - lo, 0.2); c.fill(); c.stroke();
  }
}
