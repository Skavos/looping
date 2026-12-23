// Draws a world: soft back layers, a quiet floor with a few objects, and the track as one clean line.
import { THEMES } from './themes.js';
import { drawBike, helmet, restPose, shade, stamp } from './bikeart.js';
import { AIR } from './inks.js';
import { scatter, WIDE } from './pictures.js';
import { LINE, trace, rock, beside, within, paintTrack } from './trace.js';
import { Cells } from './cells.js';
import * as studio from './studio.js';
import { pictureOf, HALF } from './finds.js';
const AWAY = 0.6; // discoveries are drawn a little smaller, they fly further back

const TAU = Math.PI * 2;
const mix = (a, b, k) => a + (b - a) * k;

const EDGES = AIR.map(a => parseInt(a.slice(3, 5), 16) < 0x90 ? '#f4f1ea' : '#23262e'); // contours: pale in dark worlds, dark in pale ones

export class View {
  constructor(canvas, still) { // still: one small picture, painted once
    this.still = still; this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 5, h: 10.5 }; this.bits = []; this.rush = this.tick = 0; this.sky = new Map(); this.torn = false; if (!still) this.cells = new Cells();
  }
  size(w, h, dpr) { // the screen, and how fine everything is painted for it
    if (this.w === w && this.h === h && this.fine === dpr) return;
    this.w = w; this.h = h; this.fine = dpr; this.res = Math.round(h * dpr / 9.8); this.dpr = 0; this.show(dpr);
    if (!this.still) studio.resize(w, h, dpr); if (this.track) { this.fresh(); this.paint(); }
  }
  show(dpr) { // how fine the ready-made pictures are put together; may change at any time, nothing is painted again
    if (this.dpr === dpr) return; this.dpr = dpr; this.cv.width = Math.round(this.w * dpr); this.cv.height = Math.round(this.h * dpr); this.blank = true;
  }
  fresh() { this.cells?.reset(this, this.res, () => this.track.start.x); }
  load(track, world) {
    this.track = track; this.world = world; this.theme = THEMES[world]; this.bits = []; this.old = null;
    this.x0 = track.endless && track.start.x > 20 ? track.start.x - 12 : 0; this.known = new Map(); this.version = track.version; this.best = null;
    this.lines = track.strips.map(q => { const l = trace(q); this.known.set(q, l); return l; }); this.rocks = track.roofs.map(q => { const l = rock(q); this.known.set(q, l); return l; });
    this.thins = (track.lines || []).map(beside); if (this.w) this.fresh();
    this.props = scatter(world, this.x0, track.endless ? undefined : (track.right || track.end.x) + 24); if (this.w) this.paint();
  }
  paint() { this.kit = this.still ? studio.once(this.world, this, 70) : studio.get(this.world); if (this.track.endless) studio.prepare(this.track.ahead(Math.max(this.x0, this.track.start.x))); }
  warm(look, world = this.world) { // the bike of this world, with and without its rider, is ready before it is needed
    this.look = look; const c = this.aside ||= document.createElement('canvas').getContext('2d'); for (const rider of [true, false]) drawBike(c, restPose(look.bike), { ...look, rider, night: THEMES[world].night, res: this.res, edge: EDGES[world] });
  }
  prepare(...worlds) { studio.prepare(...worlds); } // these will be needed soon
  enter(world, x) { // the endless track: the next world, painted while riding, fades in
    this.old = { world: this.world, kit: this.kit, props: this.props.filter(p => p.x < x + 30), x0: this.x0, k: 1 };
    this.world = world; this.theme = THEMES[world]; this.kit = studio.get(world); this.x0 = x - 12; this.props = scatter(world, this.x0 + 14); studio.prepare(this.track.ahead(x));
  }
  keepUp() { // small jobs, never much in one picture
    const t = this.track, { x, y, h } = this.cam, w = h * this.w / this.h / 2, q = h / 2, gate = t.gates?.find(g => g.x > x - 3 && g.x < x + 90), dot = img => this.c.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1); // browsers prepare a picture only when it is first shown: show one dot of it now, under everything else
    if (++this.tick % 3 === 0) studio.work(dot, this.tick % 4 && !gate);
    else this.cells.ahead(dot, [[this.world, x - w, y - q - 2, x + w + 4, y + q + 2], ...gate ? [[gate.world, gate.x - 13, gate.y - 8, gate.x + 26, gate.y + 9]] : [], [this.world, x - w, y - q - 14, Math.min(x + w + 34, gate ? gate.x + 22 : Infinity), y + q + 8]]);
    if (gate && gate !== this.near && this.look) this.warm(this.look, (this.near = gate).world);
    const find = t.finds?.find(q => !this.sky.has(q.id)); if (find) this.sky.set(find.id, pictureOf(find.id, Math.round(this.h * this.fine / 10.5 * AWAY)));
    if (t.version === this.version) return; const all = [...t.strips, ...t.roofs], next = all.find(q => !this.known.has(q));
    if (next) this.known.set(next, next.line ? rock(next) : trace(next)); else { this.version = t.version; for (const q of this.known.keys()) if (!all.includes(q)) this.known.delete(q); }
    this.lines = t.strips.map(q => this.known.get(q)).filter(Boolean); this.rocks = t.roofs.map(q => this.known.get(q)).filter(Boolean); if (next) { const { x0, x1 } = this.known.get(next); this.cells.stale(x0, x1); }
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
    this.blank = false; if (dt && !this.still) this.keepUp();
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
    const end = track.end.x > left - 2 && track.end.x < right + 2, kept = this.kept = S < this.res * 1.3 ? this.res : 0; // seen from very near, everything is drawn instead of copied
    if (track.finds) for (const q of track.finds) { const img = this.sky.get(q.id); if (img && q.x + HALF[0] > left && q.x - HALF[0] < right) { c.scale(1, -1); c.drawImage(img, q.x - HALF[0] * AWAY, -q.y - HALF[1] * AWAY, HALF[0] * 2 * AWAY, HALF[1] * 2 * AWAY); c.scale(1, -1); } }
    if (end) this.gate(1); if (track.endless) for (const q of track.gates) if (q.x > left - 1 && q.x < right + 1) this.portal(q, 1);
    if (f.flag > left && f.flag < right) this.flag(f.flag);
    if (this.cells && kept && S > this.res * 0.45 && this.cells.lacks(this.world, left, low, left + W / S, low + H / S) < 3) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); this.cells.draw(c, this.world, left, low, S, W, H); if (was) { c.globalAlpha = k; this.cells.draw(c, was.world, left, low, S, W, H, true); } c.restore(); }
    else { const g = within({ x0: left, y0: low, x1: right, y1: low + H / S }, this); if (g) paintTrack(c, this.world, g); }
    for (const s of f.seesaws || track.seesaws.map(q => ({ x: q.x, y: q.y - 0.06, a: 0.3, len: q.len }))) if (s.x + s.len > left && s.x - s.len < right) this.seesaw(s);
    for (const b of f.blocks || track.blocks.map(q => ({ ...q, a: 0 }))) if (b.x > left - 1 && b.x < right + 1) this.block(b);
    if (this.rush > 0 && f.bikes?.length) this.streaks(f.bikes[f.bikes.length - 1].pose, dt);
    for (const b of f.bikes || []) { c.globalAlpha = b.alpha ?? 1; drawBike(c, b.pose, { ...b.look, rider: b.rider !== false, night: theme.night && !b.ghost, res: kept, edge: EDGES[this.world] }); c.globalAlpha = 1; }
    for (const d of f.debris || []) {
      c.save(); c.translate(d.x, d.y); c.rotate(d.a);
      if (d.k === 'helmet') this.put(`helmet ${d.col}`, [-0.3, -0.3, 0.3, 0.3], c => helmet(c, d.col)); else this.put(`suit ${d.suit}`, [-0.2, -0.3, 0.2, 0.3], c => { c.fillStyle = d.suit; c.beginPath(); c.roundRect(-0.14, -0.26, 0.28, 0.52, 0.1); c.fill(); });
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
    for (const [y, x, l, light] of [[0.72, -0.5, 1.7], [0.34, -0.9, 2.9, 1], [-0.02, -1, 2.2], [-0.36, -1, 3.2, 1]]) { const col = light ? '#fff6dc' : this.theme.track.boost || '#ffe14a'; c.save(); c.translate(x, y); c.scale(Math.max(0.01, l * s), 1); this.put(`streak ${col}`, [-1, -0.08, 0.02, 0.08], c => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0.055); c.lineTo(-1, 0.01); c.lineTo(-0.02, -0.055); c.fill(); }); c.restore(); }
    c.restore();
  }
  layer(l, left, low, x0) {
    const D = this.dpr, px = this.h / 10 * D * l.slow, w = l.w * D, h = l.h * D, W = this.cv.width, H = this.cv.height, x = Math.max(W - w, Math.min(0, -(left - x0 + 14) * px)), y = Math.max(H - h, Math.min(0, H - h + (low + 1.6) * px)) + l.top * D;
    for (const t of l.tiles) if (x + t.x * D < W && x + (t.x + t.long) * D > 0) {
      if (this.c.globalAlpha === 1) { this.c.drawImage(t.img, x + t.x * D, y, t.long * D, h - l.top * D); continue; }
      const n = Math.min(WIDE, t.img.width), a = Math.round(x + t.x * D), b = Math.round(x + (t.x + t.long * n / t.img.width) * D); this.c.drawImage(t.img, 0, 0, n, t.img.height, a, y, b - a, h - l.top * D); // see-through: neighbours meet, but never overlap
    }
  }
  put(key, box, paint) { this.kept ? stamp(this.c, `${key} ${this.kept}`, this.kept, box, paint) : paint(this.c); } // a ready-made picture of a small thing
  seesaw(s) { // what it stands on belongs to the track
    const c = this.c, T = this.theme.track, h = s.len / 2; c.save(); c.translate(s.x, s.y); c.rotate(s.a);
    this.put(`beam ${this.world} ${h}`, [-h - 0.2, -0.25, h + 0.2, 0.25], c => {
      c.lineCap = 'round'; for (const [w, col, y] of [[LINE + 0.07, T.under, -0.025], [LINE, T.line, -0.025], [LINE * 0.3, T.top, 0.025]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-h + 0.08, y); c.lineTo(h - 0.08, y); c.stroke(); }
      for (const [col, r] of [[T.top, 0.13], [T.under, 0.05]]) { c.fillStyle = col; c.beginPath(); c.arc(0, -0.02, r, 0, TAU); c.fill(); }
    }); c.restore();
  }
  block(b) {
    const c = this.c, h = b.s / 2, edge = EDGES[this.world]; c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    this.put(`block ${b.k} ${b.s} ${!!b.round} ${edge}`, [-h - 0.04, -h - 0.04, h + 0.04, h + 0.04], c => {
      const col = ['#e2453a', '#ffc233', '#3f6fd0', '#3fa06a'][b.k], disc = (x, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, 0, r, 0, TAU); c.fill(); }, box = (d, r, k) => { c.fillStyle = k; c.beginPath(); c.roundRect(-h + d, -h + d, b.s - d * 2, b.s - d * 2, r); c.fill(); };
      if (b.round) { disc(0, h + 0.01, edge); disc(0, h - 0.05, col); disc(h * 0.45, h * 0.22, shade(col, 0.4)); } else { box(-0.01, 0.09, edge); box(0.05, 0.05, col); disc(0, h * 0.3, shade(col, 0.4)); }
    }); c.restore();
  }
  gate(back) {
    const c = this.c, e = this.track.end, x = back ? 0.5 : -0.35, h = 3.5; c.save(); c.translate(e.x, e.y);
    this.put(`gate ${back}`, [-0.5, -0.02, 0.7, 4.35], c => {
      c.fillStyle = back ? '#b9bdc6' : '#f4f1ea'; c.fillRect(x - 0.07, 0, 0.14, h);
      if (back) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { c.fillStyle = i + j & 1 ? '#23262e' : '#f4f1ea'; c.fillRect(-0.35 + i * 0.17, h - (j + 1) * 0.22, 0.171, 0.221); }
      else { c.fillStyle = '#e5322d'; c.beginPath(); c.moveTo(x, h + 0.75); c.lineTo(x + 0.95, h + 0.45); c.lineTo(x, h + 0.15); c.fill(); c.fillStyle = '#f4f1ea'; c.fillRect(x - 0.04, h, 0.08, 0.8); }
    }); c.restore();
  }
  portal(q, back) { // the way into the next world, in the colour of its track
    const c = this.c, x = q.x + (back ? 0.55 : -0.4), T = THEMES[q.world].track, h = 4.6;
    c.fillStyle = back ? shade(T.line, -0.3) : T.line; c.fillRect(x - 0.11, q.y - 0.1, 0.22, h); if (back) { c.fillStyle = shade(T.line, -0.16); c.fillRect(q.x - 0.51, q.y + h - 0.75, 1.17, 0.65); } else { c.fillRect(x - 0.11, q.y + h - 0.86, 0.22, 0.86); c.fillStyle = T.top; c.fillRect(x - 0.05, q.y, 0.05, h - 0.1); }
  }
  flag(x) { // the furthest you ever came
    if (this.best?.x !== x) { let y = null; for (const s of this.track.strips) for (const p of s) if (Math.abs(p.x - x) < 0.3 && p.loop < 0) y = p.y; if (y === null) return; this.best = { x, y }; }
    const c = this.c; c.save(); c.translate(x, this.best.y); this.put('flag', [-0.1, 0, 1.3, 3.15], c => { c.fillStyle = '#f4f1ea'; c.fillRect(-0.05, 0, 0.1, 3.1); c.fillStyle = '#ffc51f'; c.beginPath(); c.moveTo(0, 3.05); c.lineTo(1.25, 2.68); c.lineTo(0, 2.3); c.fill(); }); c.restore();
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
