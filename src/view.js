// Draws a world: soft back layers, a quiet floor with a few objects, and the track as one clean line.
import { THEMES } from './themes.js';
import { drawBike, helmet, shade } from './bikeart.js';

const TAU = Math.PI * 2;
const LINE = 0.17;                         // thickness of the track
const LAYERS = { far: [0.14, 0.42], mid: [0.34, 0.66] }; // speed against the track, painting resolution
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, k) => a + (b - a) * k;

export class View {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 5, h: 10.5 }; this.bits = []; this.t = 0;
  }
  size(w, h, dpr) {
    if (this.w === w && this.h === h && this.dpr === dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    if (this.track) this.paint();
  }
  load(track, world, seed = 1) {
    const same = this.world === world && this.track && Math.abs(this.track.end.x - track.end.x) < 1;
    this.track = track; this.world = world; this.theme = THEMES[world]; this.bits = [];
    // the line is drawn just below the surface the wheels roll on
    this.lines = track.strips.map(s => s.map((p, i) => {
      const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
      return { x: p.x - nx * LINE / 2, y: p.y - ny * LINE / 2, nx, ny };
    }));
    const R = rng(seed * 77 + world); this.props = [];
    let last = -1;
    for (let x = -8; x < track.end.x + 24; x += 11 + R() * 8) { let k = Math.floor(R() * 5); if (k === last) k = (k + 2) % 5; last = k; this.props.push({ x, k, s: 0.85 + R() * 0.35, seed: Math.floor(R() * 1e6) }); }
    this.sprites = new Map();
    if (this.w && !same) this.paint(); 
  }
  paint() {
    for (const [name, [slow, res]] of Object.entries(LAYERS)) {
      const fn = this.theme[name]; if (!fn) { this[name] = null; continue; }
      const span = this.w + (this.track.end.x + 30) * this.h / 10 * slow + 40, H = this.h * (1 + slow * 2.6), k = Math.min(res * Math.min(this.dpr, 1.6), 2600 / span);
      const cv = document.createElement('canvas'); cv.width = Math.ceil(span * k); cv.height = Math.ceil(H * k);
      const c = cv.getContext('2d'), u = H / 560; c.scale(k * u, k * u); fn(c, span / u, 560, rng(5));
      this[name] = { cv, k, slow };
    }
  }
  sprite(p) {
    const S = Math.round(this.cv.height / 10.5 * p.s); let s = this.sprites.get(p.seed);
    if (!s || s.S !== S) {
      const cv = document.createElement('canvas'), w = 10, h = 7; cv.width = w * S; cv.height = h * S;
      const c = cv.getContext('2d'); c.setTransform(S, 0, 0, -S, w / 2 * S, (h - 1) * S);
      this.theme.props[p.k](c, rng(p.seed)); s = { cv, S, w: w * p.s, h: h * p.s, up: (h - 1) * p.s }; this.sprites.set(p.seed, s);
    }
    return s;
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
    this.t += dt;
    const { c, theme, track } = this, W = this.cv.width, H = this.cv.height, S = H / this.cam.h;
    const left = this.cam.x - W / S / 2, low = this.cam.y - this.cam.h / 2, right = left + W / S;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true;
    this.layer(this.far, left, low); if (this.mid) this.layer(this.mid, left, low);
    c.setTransform(S, 0, 0, -S, -left * S, H + low * S);
    if (low < 1.6) this.floor(left, right, low);
    for (const p of this.props) {
      const s = this.sprite(p), y = 0.75; if (p.x + s.w / 2 < left || p.x - s.w / 2 > right || y + s.up < low) continue;
      c.fillStyle = 'rgba(20,10,20,.2)'; c.beginPath(); c.ellipse(p.x + 0.3, y, 1.8 * p.s, 0.2 * p.s, 0, 0, TAU); c.fill();
      c.save(); c.translate(p.x, y); c.scale(1, -1); c.drawImage(s.cv, -s.w / 2, -s.up, s.w, s.h); c.restore();
    }
    this.gate(1);
    this.line(left, right);
    for (const b of track.boosts) if (b.x1 > left && b.x0 < right) this.boost(b);
    for (const s of f.seesaws || track.seesaws.map(q => ({ x: q.x, y: q.y - 0.06, a: 0.3, len: q.len }))) if (s.x + s.len > left && s.x - s.len < right) this.seesaw(s);
    for (const b of f.blocks || track.blocks.map(q => ({ ...q, a: 0 }))) if (b.x > left - 1 && b.x < right + 1) this.block(b);
    for (const b of f.bikes || []) { c.globalAlpha = b.alpha ?? 1; drawBike(c, b.pose, { ...b.look, rider: b.rider !== false, night: theme.night && !b.ghost }); c.globalAlpha = 1; }
    for (const d of f.debris || []) {
      c.save(); c.translate(d.x, d.y); c.rotate(d.a);
      if (d.k === 'helmet') helmet(c, d.col); else { c.fillStyle = d.suit; c.beginPath(); c.roundRect(-0.14, -0.26, 0.28, 0.52, 0.1); c.fill(); }
      c.restore();
    }
    this.gate(0);
    if (f.marks) this.marks(f.marks, S);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; b.life += dt; if (b.life > b.max) { this.bits.splice(i, 1); continue; }
      b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, (1 - b.life / b.max) * 3); c.fillStyle = b.col;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.life * 7); c.fillRect(-0.13, -0.07, 0.26, 0.14); c.restore();
    }
    c.globalAlpha = 1;
  }
  layer(l, left, low) {
    const px = this.h / 10 * this.dpr * l.slow, w = l.cv.width / l.k * this.dpr, h = l.cv.height / l.k * this.dpr, W = this.cv.width, H = this.cv.height;
    this.c.drawImage(l.cv, Math.max(W - w, Math.min(0, -(left + 14) * px)), Math.max(H - h, Math.min(0, H - h + (low + 1.6) * px)), w, h);
  }
  floor(left, right, low) {
    const c = this.c, [a, b, d] = this.theme.floor, k = this.theme.pattern, top = 1.25;
    c.fillStyle = a; c.fillRect(left, low - 1, right - left, top - low + 1);
    const each = (step, fn) => { for (let i = Math.floor((left - 3) / step); i * step < right + 3; i++) fn(i * step, i); };
    if (k === 'check') each(2, (x, i) => { for (let r = 0; r < 5; r++) { const y = top - r * 0.62, e = (i & 1) + (r & 1); if (!e) continue; c.fillStyle = e > 1 ? b : d; c.fillRect(x, y - 0.62, 2, 0.62); } });
    else if (k === 'rug') each(3, x => { c.fillStyle = b; c.fillRect(x, low - 1, 1.2, top - low + 1); c.fillStyle = d; c.fillRect(x + 1.9, low - 1, 0.35, top - low + 1); });
    else if (k === 'waves') { c.fillStyle = b; for (let r = 0; r < 4; r++) each(4, (x, i) => { c.beginPath(); c.ellipse(x + r * 1.7 + Math.sin(this.t * 0.6 + i + r) * 0.3, top - 0.25 - r * 0.5, 1 + ((i * 7 + r) % 3 + 3) % 3 * 0.25, 0.05 + r * 0.02, 0, 0, TAU); c.fill(); }); }
    else each(5, (x, i) => { for (let r = 0; r < 3; r++) { c.fillStyle = r & 1 ? d : b; c.beginPath(); c.ellipse(x + r * 1.9 + (i * 37 % 5) * 0.3, top - 0.4 - r * 0.6, 0.8 + (Math.abs(i * 13 + r) % 4) * 0.25, 0.1 + r * 0.04, 0, 0, TAU); c.fill(); } });
    c.fillStyle = d; c.fillRect(left, top - 0.09, right - left, 0.09);
  }
  line(left, right) {
    const c = this.c, T = this.theme.track; c.lineJoin = 'round'; c.lineCap = 'round';
    const path = (dy = 0) => { c.beginPath(); for (const s of this.lines) { let on = false; for (const p of s) { if (p.x < left - 1 || p.x > right + 1) { on = false; continue; } const x = p.x + p.nx * dy, y = p.y + p.ny * dy; if (on) c.lineTo(x, y); else { c.moveTo(x, y); on = true; } } } };
    if (this.theme.night) { path(); c.strokeStyle = T.line; c.globalAlpha = 0.16; c.lineWidth = 0.62; c.stroke(); c.globalAlpha = 1; }
    path(); c.strokeStyle = T.under; c.lineWidth = LINE + 0.07; c.stroke();
    c.strokeStyle = T.line; c.lineWidth = LINE; c.stroke();
    path(LINE * 0.28); c.strokeStyle = T.top; c.lineWidth = LINE * 0.3; c.stroke();
  }
  boost(b) {
    const c = this.c, L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
    c.save(); c.translate(b.x0, b.y0); c.rotate(b.a); c.fillStyle = this.theme.track.boost || '#ffe14a'; c.strokeStyle = 'rgba(20,16,30,.55)'; c.lineWidth = 0.05;
    for (let d = 0.2; d < L - 0.4; d += 0.75) { c.beginPath(); c.moveTo(d, -0.32); c.lineTo(d + 0.24, -0.32); c.lineTo(d + 0.56, -0.56); c.lineTo(d + 0.24, -0.8); c.lineTo(d, -0.8); c.lineTo(d + 0.32, -0.56); c.closePath(); c.stroke(); c.fill(); }
    c.restore();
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
