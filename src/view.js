// Draws a world: soft back layers, a quiet floor with a few objects, and the track as one clean line.
import { THEMES } from './themes.js';
import { drawBike, helmet, shade } from './bikeart.js';
import { INKS, AIR } from './inks.js';
import { scatter } from './pictures.js';
import * as studio from './studio.js';
import { pictureOf, HALF } from './finds.js';
const AWAY = 0.6; // discoveries are drawn a little smaller, they fly further back

const TAU = Math.PI * 2;
const LINE = 0.21;                         // thickness of the track
const mix = (a, b, k) => a + (b - a) * k;
const blend = (a, b, k) => `rgb(${[1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))).join()})`;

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

// the line is drawn just below the surface the wheels roll on; points that change nothing are left out
const path = pts => { const q = new Path2D(); thin(pts).forEach((p, i) => i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)); return q; };
function trace(s) { // a line that runs to the left is ridden on its other side, a wall on both
  const long = s[s.length - 1].x - s[0].x, side = long < -s.length * 0.03 ? -1 : long < s.length * 0.03 ? 0 : 1, off = q => { const d = q * side; return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x + (b.y - a.y) / l * d, y: p.y - (b.x - a.x) / l * d }; }); };
  let x0 = Infinity, x1 = -Infinity; for (const p of s) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
  const q = { x0: x0 - 1, x1: x1 + 1, line: path(off(LINE * 0.5)), top: path(off(LINE * 0.22)) };
  if (s.some(p => p.ice)) { // ice: a pale line with icicles under it
    const mid = off(LINE * 0.5), low = off(LINE * 0.8); q.ice = new Path2D(); q.drops = new Path2D();
    for (let i = 1; i < s.length; i++) if (s[i].ice) { if (!s[i - 1].ice || i === 1) q.ice.moveTo(mid[i - 1].x, mid[i - 1].y); q.ice.lineTo(mid[i].x, mid[i].y); if (i % 4 === 0 && s[i + 1]?.ice) { const { x, y } = low[i], l = 0.22 + (i * 7 % 5) * 0.07; q.drops.moveTo(x - 0.1, y); q.drops.lineTo(x + 0.02, y - l); q.drops.lineTo(x + 0.12, y); } }
  }
  return q;
}
function rock(r) { // the ceiling of a cave: a mass of rock with a clean edge
  const edge = new Path2D(), mass = new Path2D(), deep = new Path2D(), l = r.line; l.forEach((p, i) => { edge[i ? 'lineTo' : 'moveTo'](p.x, p.y); mass[i ? 'lineTo' : 'moveTo'](p.x, p.y); });
  for (let i = l.length - 1; i >= 0; i -= 3) mass.lineTo(l[i].x, l[i].y + (i < 3 || i > l.length - 4 ? 1 : 9 + Math.sin(i * 0.7) * 0.8)); mass.closePath();
  l.forEach((p, i) => { if (i > 1 && i < l.length - 2) deep[i > 2 ? 'lineTo' : 'moveTo'](p.x, (l[i - 1].y + p.y + l[i + 1].y) / 3 + 0.95 + Math.sin(i * 1.3) * 0.22); }); for (let i = l.length - 3; i >= 2; i -= 3) deep.lineTo(l[i].x, l[i].y + 8.2); deep.closePath(); return { x0: r.x0, x1: r.x1, edge, mass, deep };
}
const EDGES = AIR.map(a => parseInt(a.slice(3, 5), 16) < 0x90 ? '#f4f1ea' : '#23262e'); // contours: pale in dark worlds, dark in pale ones
const ROCK = INKS.map((q, i) => i === 13 ? ['#c9446d', q[0]] : [q[1], q[0]]); // ceilings: the two darkest inks of the world

export class View {
  constructor(canvas, still) { // still: one small picture, painted once
    this.still = still; this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 5, h: 10.5 }; this.bits = []; this.rush = this.tick = 0; this.sky = new Map(); this.torn = false;
  }
  size(w, h, dpr) {
    if (this.w === w && this.h === h && this.dpr === dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    if (!this.still) studio.resize(w, h, dpr); if (this.track) this.paint();
  }
  load(track, world) {
    this.track = track; this.world = world; this.theme = THEMES[world]; this.bits = []; this.old = null;
    this.x0 = track.endless && track.start.x > 20 ? track.start.x - 12 : 0; this.known = new Map(); this.version = track.version; this.best = null;
    this.lines = track.strips.map(q => { const l = trace(q); this.known.set(q, l); return l; }); this.rocks = track.roofs.map(q => { const l = rock(q); this.known.set(q, l); return l; });
    this.thin = null; if (track.lines?.length) { this.thin = new Path2D(); for (const l of track.lines) this.thin.addPath(path(l)); }
    this.props = scatter(world, this.x0, track.endless ? undefined : (track.right || track.end.x) + 24); if (this.w) this.paint();
  }
  paint() { this.kit = this.still ? studio.once(this.world, this, 70) : studio.get(this.world); if (this.track.endless) studio.prepare(this.track.ahead(Math.max(this.x0, this.track.start.x))); }
  prepare(...worlds) { studio.prepare(...worlds); } // these will be needed soon
  enter(world, x) { // the endless track: the next world, painted while riding, fades in
    this.old = { kit: this.kit, props: this.props.filter(p => p.x < x + 30), theme: this.theme, x0: this.x0, k: 1 };
    this.world = world; this.theme = THEMES[world]; this.kit = studio.get(world); this.x0 = x - 12; this.props = scatter(world, this.x0 + 14); studio.prepare(this.track.ahead(x));
  }
  keepUp() { // one small job a frame
    const t = this.track; studio.work(img => this.c.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1), ++this.tick % 4 && !t.gates?.some(g => g.x > this.cam.x && g.x < this.cam.x + 90)); // browsers prepare a picture only when it is first shown: show one dot of it now, under everything else
    const q = t.finds?.find(q => !this.sky.has(q.id)); if (q) this.sky.set(q.id, pictureOf(q.id, Math.round(this.h * this.dpr / 10.5 * AWAY)));
    if (t.version === this.version) return; const all = [...t.strips, ...t.roofs], next = all.find(q => !this.known.has(q));
    if (next) this.known.set(next, next.line ? rock(next) : trace(next)); else { this.version = t.version; for (const q of this.known.keys()) if (!all.includes(q)) this.known.delete(q); }
    this.lines = t.strips.map(q => this.known.get(q)).filter(Boolean); this.rocks = t.roofs.map(q => this.known.get(q)).filter(Boolean);
  }

  follow(x, y, vx, vy, dt, snap) { // camera: glides, looks ahead, opens up with speed
    const wide = Math.min(1, Math.hypot(vx, vy) / 20), narrow = Math.max(1, 1.9 / (this.w / this.h));
    const two = this.track?.ways?.some(q => x > q.x0 - 16 && x < q.x1) ? 2.4 : 0, h = (9.8 + Math.max(two, wide * 2.2)) * narrow, // two ways: show both
      look = Math.max(-3, Math.min(5, vx * 0.3));
    const tx = x + look + h * this.w / this.h * 0.1, ty = Math.max(h * 0.5 - 1.4, y + (two ? -1.1 : 0.5) + Math.max(-1.6, Math.min(1, vy * 0.1)) - Math.max(0, Math.min(4, (-vy - 9) * 0.35))); // falling: show what comes from below
    if (snap) this.rush = 0; const k = snap ? 1 : 1 - Math.exp(-dt * 6), ky = snap ? 1 : 1 - Math.exp(-dt * 5);
    this.cam.x = mix(this.cam.x, tx, k); this.cam.y = mix(this.cam.y, ty, ky); this.cam.h = mix(this.cam.h, h, snap ? 1 : 1 - Math.exp(-dt * 1.8));
  }
  confetti(x, y) {
    const cols = ['#e5322d', '#ffc51f', '#57b8a6', '#2456c9', '#f4f1ea'];
    for (let i = 0; i < 80; i++) { const a = Math.random() * TAU, s = Math.random(); this.bits.push({ x, y, vx: Math.cos(a) * 9 * s, vy: Math.abs(Math.sin(a)) * 12 * s, life: 0, max: 1.9, col: cols[i % 5], a }); }
  }

  // f: { bikes: [{pose, look, alpha, rider, ghost}], blocks, seesaws, debris, marks }
  draw(f, dt) {
    if (dt && !this.still) this.keepUp();
    const torn = this.track.here?.mode === 'riss'; if (torn !== this.torn) { this.torn = torn; this.cv.classList.toggle('torn', torn); } // the torn world: every colour turned around
    const { c, theme, track } = this, W = this.cv.width, H = this.cv.height, S = H / this.cam.h;
    const left = this.cam.x - W / S / 2, low = this.cam.y - this.cam.h / 2, right = left + W / S;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true;
    const o = this.old; if (o && (o.k -= dt / 0.9) <= 0) this.old = null; const was = this.old, k = was ? was.k * was.k * (3 - 2 * was.k) : 0; // two worlds at once for a moment
    const both = draw => { draw(this.kit, this.x0); if (was) { c.globalAlpha = k; draw(was.kit, was.x0); c.globalAlpha = 1; } };
    both((kit, x0) => kit.far && this.layer(kit.far, left, low, x0)); both((kit, x0) => kit.mid && this.layer(kit.mid, left, low, x0));
    c.setTransform(S, 0, 0, -S, -left * S, H + low * S);
    c.scale(1, -1); // pictures stand upright
    if (low < 1.25) both(({ ground: g }) => { for (let x = Math.floor(left / g.w) * g.w; x < right; x += g.w) c.drawImage(g.img, x, -1.25, g.w + 0.02, g.h); });
    for (const [props, kit, a] of was ? [[was.props, was.kit, k], [this.props, this.kit, 1 - k]] : [[this.props, this.kit, 1]]) { c.globalAlpha = a; for (const p of props) { const s = kit.sprites.get(p.seed); if (!s) continue; const x = p.x + s.x, y = 0.75 + s.y; if (x + s.w > left && x < right && y > low) c.drawImage(s.img, x, -y, s.w, s.h); } } c.globalAlpha = 1;
    c.scale(1, -1);
    const end = track.end.x > left - 2 && track.end.x < right + 2, res = Math.round(H / 9.8), kept = S < res * 1.3 ? res : 0;
    for (const r of this.rocks) if (r.x1 > left && r.x0 < right) { const [k, deep] = ROCK[this.world]; c.fillStyle = k; c.fill(r.mass); c.fillStyle = deep; c.fill(r.deep); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = theme.track.under; c.lineWidth = 0.2; c.stroke(r.edge); }
    if (track.finds) for (const q of track.finds) { const img = this.sky.get(q.id); if (img && q.x + HALF[0] > left && q.x - HALF[0] < right) { c.scale(1, -1); c.drawImage(img, q.x - HALF[0] * AWAY, -q.y - HALF[1] * AWAY, HALF[0] * 2 * AWAY, HALF[1] * 2 * AWAY); c.scale(1, -1); } }
    if (end) this.gate(1); if (track.endless) for (const q of track.gates) if (q.x > left - 1 && q.x < right + 1) this.portal(q, 1);
    if (f.flag > left && f.flag < right) this.flag(f.flag);
    this.line(left, right);
    for (const b of track.boosts) if (b.x1 > left && b.x0 < right) this.boost(b);
    for (const q of track.springs) if (q.x1 > left && q.x0 < right) this.spring(q);
    this.danger(left, right, low, low + H / S); for (const s of f.seesaws || track.seesaws.map(q => ({ x: q.x, y: q.y - 0.06, a: 0.3, len: q.len }))) if (s.x + s.len > left && s.x - s.len < right) this.seesaw(s);
    for (const b of f.blocks || track.blocks.map(q => ({ ...q, a: 0 }))) if (b.x > left - 1 && b.x < right + 1) this.block(b);
    if (this.rush > 0 && f.bikes?.length) this.streaks(f.bikes[f.bikes.length - 1].pose, dt);
    for (const b of f.bikes || []) { c.globalAlpha = b.alpha ?? 1; drawBike(c, b.pose, { ...b.look, rider: b.rider !== false, night: theme.night && !b.ghost, res: kept, edge: EDGES[this.world] }); c.globalAlpha = 1; }
    for (const d of f.debris || []) {
      c.save(); c.translate(d.x, d.y); c.rotate(d.a);
      if (d.k === 'helmet') helmet(c, d.col); else { c.fillStyle = d.suit; c.beginPath(); c.roundRect(-0.14, -0.26, 0.28, 0.52, 0.1); c.fill(); }
      c.restore();
    }
    if (end) this.gate(0); if (track.endless) for (const q of track.gates) if (q.x > left - 1 && q.x < right + 1) this.portal(q, 0);
    if (track.darks.length && f.bikes?.length) this.dark(f.bikes[f.bikes.length - 1].pose);
    if (f.stroke?.length > 1) for (const [col, w] of [[theme.track.under, LINE + 0.1], [theme.track.line, LINE]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const p of f.stroke) c.lineTo(p.x, p.y); c.stroke(); } // the finger draws
    if (f.marks) this.marks(f.marks, S);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; b.life += dt; if (b.life > b.max) { this.bits.splice(i, 1); continue; }
      b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, (1 - b.life / b.max) * 3); c.fillStyle = b.col;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.life * 7); c.fillRect(-0.13, -0.07, 0.26, 0.14); c.restore();
    }
    c.globalAlpha = 1;
  }
  streaks(p, dt) { // the turbo: a few cut strips of paper behind the bike, gone after half a second
    const c = this.c, w = this.was; if (w && Math.hypot(p.x - w.x, p.y - w.y) > 0.02) this.way = Math.atan2(p.y - w.y, p.x - w.x); this.was = { x: p.x, y: p.y }; this.rush -= dt;
    const k = Math.max(0, this.rush / 0.6), s = Math.sin(Math.min(1, k * 1.3) * Math.PI / 2); c.save(); c.translate(p.x, p.y); c.rotate(this.way || 0);
    for (const [y, x, l, light] of [[0.72, -0.5, 1.7], [0.34, -0.9, 2.9, 1], [-0.02, -1, 2.2], [-0.36, -1, 3.2, 1]]) { c.fillStyle = light ? '#fff6dc' : this.theme.track.boost || '#ffe14a'; c.beginPath(); c.moveTo(x, y + 0.055); c.lineTo(x - l * s, y + 0.01); c.lineTo(x - 0.05, y - 0.055); c.fill(); }
    c.restore();
  }
  layer(l, left, low, x0) {
    const D = this.dpr, px = this.h / 10 * D * l.slow, w = l.w * D, h = l.h * D, W = this.cv.width, H = this.cv.height, x = Math.max(W - w, Math.min(0, -(left - x0 + 14) * px)), y = Math.max(H - h, Math.min(0, H - h + (low + 1.6) * px)) + l.top * D;
    for (const t of l.tiles) if (x + t.x * D < W && x + (t.x + t.long) * D > 0) this.c.drawImage(t.img, x + t.x * D, y, t.long * D, h - l.top * D);
  }
  line(left, right) {
    const c = this.c, o = this.old, T = o ? Object.fromEntries(['line', 'top', 'under'].map(k => [k, blend(this.theme.track[k], o.theme.track[k], o.k)])) : this.theme.track, near = this.lines.filter(l => l.x1 > left && l.x0 < right); c.lineJoin = 'round'; c.lineCap = 'round';
    const go = (part, col, w) => { c.strokeStyle = col; c.lineWidth = w; for (const l of near) c.stroke(l[part]); };
    if (this.thin) { c.globalAlpha = 0.6; c.strokeStyle = T.line; c.lineWidth = 0.075; c.stroke(this.thin); c.globalAlpha = 1; }
    if (this.theme.night) { c.globalAlpha = 0.16; go('line', T.line, 0.62); c.globalAlpha = 1; }
    c.globalAlpha = 0.5; go('line', AIR[this.world], LINE + 0.42); c.globalAlpha = 1; // the scenery keeps its distance
    go('line', T.under, LINE + 0.1); go('line', T.line, LINE); go('top', T.top, LINE * 0.3);
    for (const l of near) if (l.ice) { c.fillStyle = c.strokeStyle = '#a9e4f7'; c.fill(l.drops); c.lineWidth = LINE + 0.07; c.stroke(l.ice); c.strokeStyle = '#f2fdff'; c.lineWidth = LINE * 0.5; c.stroke(l.ice); }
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
  danger(left, right, low, high) { // round bumpers in the colour of the track; what hurts is steel with a red heart, in every world
    const c = this.c, t = this.track, T = this.theme.track, near = (q, r) => q.x + r > left && q.x - r < right && q.y + r > low && q.y - r < high, all = (list, k, col) => { c.fillStyle = col; c.beginPath(); for (const q of list) { c.moveTo(q.x + q.r * k, q.y); c.arc(q.x, q.y, q.r * k, 0, TAU); } c.fill(); };
    const pegs = t.pegs.filter(q => near(q, q.r)); if (pegs.length) { all(pegs, 1, T.under); all(pegs, 0.88, T.line); all(pegs, 0.5, T.top); }
    c.lineJoin = 'round'; c.strokeStyle = '#23262e'; c.lineWidth = 0.09;
    const tips = t.thorns.filter(q => near(q, q.s)); if (tips.length) for (const [k, col] of [[1, '#eef1f5'], [0.5, '#e5322d']]) { c.fillStyle = col; c.beginPath(); for (const { x, y, s, a } of tips) { const u = Math.cos(a), v = Math.sin(a), h = (1 - k) * 0.12 * s, p = (d, e) => [x + u * d - v * e, y + v * d + u * e]; c.moveTo(...p(-s * 0.45 * k, h)); c.lineTo(...p(s * 0.45 * k, h)); c.lineTo(...p(0, h + s * 0.95 * k)); c.closePath(); } if (k === 1) c.stroke(); c.fill(); }
    const saws = t.discs.filter(q => near(q, q.r + 0.1)); if (saws.length) { c.fillStyle = '#eef1f5'; c.beginPath(); for (const { x, y, r } of saws) { const n = Math.round(r * 14); for (let i = 0; i < n; i++) { const a = i / n * TAU; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + 0.75 / n * TAU) * r * 0.82, y + Math.sin(a + 0.75 / n * TAU) * r * 0.82); } c.closePath(); } c.stroke(); c.fill(); all(saws, 0.42, '#e5322d'); }
  }
  seesaw(s) {
    const c = this.c, T = this.theme.track, h = s.len / 2;
    c.fillStyle = T.under; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + 0.62, s.y - 1.25); c.lineTo(s.x - 0.62, s.y - 1.25); c.fill();
    c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.lineCap = 'round'; const go = (w, col, y) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-h + 0.08, y); c.lineTo(h - 0.08, y); c.stroke(); };
    go(LINE + 0.07, T.under, -0.025); go(LINE, T.line, -0.025); go(LINE * 0.3, T.top, 0.025); c.restore();
    c.fillStyle = T.top; c.beginPath(); c.arc(s.x, s.y - 0.02, 0.13, 0, TAU); c.fill(); c.fillStyle = T.under; c.beginPath(); c.arc(s.x, s.y - 0.02, 0.05, 0, TAU); c.fill();
  }
  block(b) {
    const c = this.c, col = ['#e2453a', '#ffc233', '#3f6fd0', '#3fa06a'][b.k], h = b.s / 2, edge = EDGES[this.world];
    if (b.round) { c.fillStyle = edge; c.beginPath(); c.arc(b.x, b.y, h + 0.01, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(b.x, b.y, h - 0.05, 0, TAU); c.fill(); c.fillStyle = shade(col, 0.4); c.beginPath(); c.arc(b.x + Math.cos(b.a) * h * 0.45, b.y + Math.sin(b.a) * h * 0.45, h * 0.22, 0, TAU); c.fill(); return; }
    c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = edge; c.beginPath(); c.roundRect(-h - 0.01, -h - 0.01, b.s + 0.02, b.s + 0.02, 0.09); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-h + 0.05, -h + 0.05, b.s - 0.1, b.s - 0.1, 0.05); c.fill();
    c.fillStyle = shade(col, 0.4); c.beginPath(); c.arc(0, 0, h * 0.3, 0, TAU); c.fill(); c.restore();
  }
  gate(back) {
    const c = this.c, e = this.track.end, x = e.x + (back ? 0.5 : -0.35), h = 3.5;
    c.fillStyle = back ? '#b9bdc6' : '#f4f1ea'; c.fillRect(x - 0.07, e.y, 0.14, h);
    if (back) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { c.fillStyle = i + j & 1 ? '#23262e' : '#f4f1ea'; c.fillRect(e.x - 0.35 + i * 0.17, e.y + h - (j + 1) * 0.22, 0.171, 0.221); }
    else { c.fillStyle = '#e5322d'; c.beginPath(); c.moveTo(x, e.y + h + 0.75); c.lineTo(x + 0.95, e.y + h + 0.45); c.lineTo(x, e.y + h + 0.15); c.fill(); c.fillStyle = '#f4f1ea'; c.fillRect(x - 0.04, e.y + h, 0.08, 0.8); }
  }
  portal(q, back) { // the way into the next world, in the colour of its track
    const c = this.c, x = q.x + (back ? 0.55 : -0.4), T = THEMES[q.world].track, h = 4.6;
    c.fillStyle = back ? shade(T.line, -0.3) : T.line; c.fillRect(x - 0.11, q.y - 0.1, 0.22, h); if (back) { c.fillStyle = shade(T.line, -0.16); c.fillRect(q.x - 0.51, q.y + h - 0.75, 1.17, 0.65); } else { c.fillRect(x - 0.11, q.y + h - 0.86, 0.22, 0.86); c.fillStyle = T.top; c.fillRect(x - 0.05, q.y, 0.05, h - 0.1); }
  }
  flag(x) { // the furthest you ever came
    if (this.best?.x !== x) { let y = null; for (const s of this.track.strips) for (const p of s) if (Math.abs(p.x - x) < 0.3 && p.loop < 0) y = p.y; if (y === null) return; this.best = { x, y }; }
    const c = this.c, y = this.best.y; c.fillStyle = '#f4f1ea'; c.fillRect(x - 0.05, y, 0.1, 3.1); c.fillStyle = '#ffc51f'; c.beginPath(); c.moveTo(x, y + 3.05); c.lineTo(x + 1.25, y + 2.68); c.lineTo(x, y + 2.3); c.fill();
  }
  dark(p) { // darkness with the light of the bike in it
    const d = this.track.darks.find(d => p.x > d.x0 - 2 && p.x < d.x1 + 2); if (!d) return;
    if (!this.lamp) { const cv = this.lamp = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = cv.height = 512; const g = c.createRadialGradient(256, 256, 20, 256, 256, 98); for (const [o, a] of [[0, 0], [0.3, 0.06], [0.55, 0.42], [0.8, 0.84], [1, 0.95]]) g.addColorStop(o, `rgba(8,7,16,${a})`); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }
    const c = this.c, R = 33; c.globalAlpha = Math.max(0, Math.min(1, (p.x - d.x0 + 2) / 6, (d.x1 + 2 - p.x) / 6)); c.drawImage(this.lamp, p.x + Math.cos(p.a) * 2.4 - R, p.y + Math.sin(p.a) * 2.4 - R, R * 2, R * 2); c.globalAlpha = 1;
  }
  marks(m, S) { // editor: the chosen piece
    const c = this.c, lo = Math.min(m.y0, m.y1) - 0.9, hi = Math.max(m.y0, m.y1) + (m.up || 1.4);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.strokeStyle = '#fff'; c.lineWidth = 2 * this.dpr / S; c.beginPath(); c.roundRect(m.x0, lo, Math.max(0.6, m.x1 - m.x0), hi - lo, 0.2); c.fill(); c.stroke();
  }
}
