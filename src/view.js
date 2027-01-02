// Draws a ride through the museum: a painting that hardly moves, the gilded track in front of it, and the toys on it.
import { drawBike, restPose, stamp, loose } from './bikeart.js';
import { part, star, round, box, INK } from './tin.js';
import { GALLERY, CREAM } from './gallery.js';
import { THICK, trace, rock, beside, within, paintTrack } from './trace.js';
import { Cells } from './cells.js';
import * as studio from './studio.js';
import { Paint, LESS } from './ground.js';
import { pictureOf, HALF } from './finds.js';
import { bikeById } from './bikes.js';
import { Rainbow, ribbon } from './rainbow.js';
const spring = (o, k, to, w, dt) => { const v = k + 'v', e = Math.exp(-w * dt), d = o[k] - to, q = (o[v] || 0) + w * d; o[v] = ((o[v] || 0) - w * q * dt) * e; o[k] = to + (d + q * dt) * e; }; // glides to its goal without a jerk and never past it, also when the goal jumps
const AWAY = 0.6; // discoveries are drawn a little smaller, they fly further back
const WALL = -1;  // no painting but the wall of the museum (garage)

const puff = c => { for (const [x, y, r, col] of [[-0.62, 0.12, 0.24, '#d8cfb8'], [-0.6, -0.16, 0.2, '#d8cfb8'], [-0.05, 0, 0.17, '#e9b53c'], [-0.3, 0, 0.27, CREAM]]) part(c, round(x, y, r), col, { d1: 0.03, key: 0.035 }); }; // smoke out of tin
const TAU = Math.PI * 2, NOTHING = { pegs: [], tips: [], seesaws: [] };
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class View {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 5, h: 10.5 }; this.bits = []; this.puffs = []; this.tick = 0; this.sky = new Map(); this.torn = false; this.cells = new Cells(); this.bow = new Rainbow(); studio.piece('rahmen');
  }
  size(w, h, dpr) { // the screen, and how fine everything is painted for it
    if (this.w === w && this.h === h && this.fine === dpr) return;
    this.w = w; this.h = h; this.fine = dpr; this.res = Math.round(h * dpr / 9.8); this.dpr = 0; this.show(dpr); this.sky.clear();
    if (this.track) this.fresh();
  }
  show(dpr) { // how fine the ready-made pictures are put together; may change at any time, nothing is painted again
    if (this.dpr === dpr) return; this.dpr = dpr; this.cv.width = Math.round(this.w * dpr); this.cv.height = Math.round(this.h * dpr); this.blank = true;
  }
  fresh() { this.cells.reset(this, this.res, () => this.track.start.x); }
  load(track, world) {
    this.track = track; this.world = world; this.bits = []; this.puffs = []; this.bow.way = []; this.old = null; this.known = new Map(); this.version = track.version; this.best = null;
    this.lines = [...track.strips, ...track.stars].map(q => { const l = trace(q, track.stars.includes(q), track.bow); this.known.set(q, l); return l; }); this.rocks = track.roofs.map(q => { const l = rock(q); this.known.set(q, l); return l; });
    this.thins = (track.lines || []).map(q => { const l = beside(q); this.known.set(q, l); return l; }); if (this.w) this.fresh();
    this.hang = { x: track.start.x, y: track.start.y + 2, long: Math.max(60, track.end.x - track.start.x) }; if (track.grows || track.hang) Object.assign(this.hang, track.hang || track.here.room); if (world === WALL) { this.kit = null; return; }
    this.hangUp(); if (track.grows) this.prepare(track.ahead(Math.max(track.start.x, 1)));
  }
  hangUp() { this.kit = studio.get(this.world); this.paint = new Paint(this.kit); this.ready = false; } // a painting nobody has painted yet
  anew() { if (this.kit) { const was = this.paint; this.paint = new Paint(this.kit); this.ready = false; was.end(); } } // the same track once more: it begins with the bare ground
  warm(look, world = this.world) { // the vehicle, with and without its rider, is ready before it is needed
    this.look = look; const c = this.aside ||= document.createElement('canvas').getContext('2d'); for (const rider of [true, false]) drawBike(c, restPose(look.bike), { ...look, rider, night: !!GALLERY[world]?.night, res: this.res, edge: CREAM }); if (bikeById(look.bike).salto) ribbon(c, this.res);
  }
  ghost(look) { const c = this.aside ||= document.createElement('canvas').getContext('2d'); drawBike(c, restPose(look.bike), { ...look, res: this.res, edge: INK }); } // the one to race against, ready as well
  prepare(...worlds) { studio.prepare(...worlds); for (const w of worlds) if (w != null) studio.small(w); } // these will be needed soon
  enter(world, x) { // the endless track: the next painting fades in. In front of the torn world it stays the same
    if (world !== this.world) { this.old = { kit: this.kit, paint: this.paint, world: this.world, hang: this.hang, k: 1 }; this.world = world; this.hangUp(); this.hang = { ...this.track.here.room, y: this.cam.y }; } this.prepare(this.track.ahead(x));
  }
  keepUp() { // small jobs, never much in one picture
    const t = this.track, { x, y, h } = this.cam, w = h * this.w / this.h / 2, q = h / 2, gate = t.gates?.find(g => g.x > x - 3 && g.x < x + 90), dot = img => this.c.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1); // browsers prepare a picture only when it is first shown: show one dot of it now, under everything else
    if (++this.tick % 3 || !studio.work(dot)) this.cells.ahead(dot, [[x - w, y - q - 2, x + w + 4, y + q + 2], [x - w, y - q - 14, x + w + 34, y + q + 8]]);
    if (gate && gate !== this.near && this.look) { this.near = gate; if (GALLERY[gate.world].night !== GALLERY[this.world]?.night) this.warm(this.look, gate.world); }
    const find = t.finds?.find(q => !this.sky.has(q.id)); if (find) this.sky.set(find.id, pictureOf(find.id, Math.round(this.h * this.fine / 10.5 * AWAY)));
    if (t.version === this.version) return; const all = [...t.strips, ...t.stars, ...t.roofs, ...t.lines], next = all.find(q => !this.known.has(q));
    if (next) this.known.set(next, next.line ? rock(next) : t.lines.includes(next) ? beside(next) : trace(next, t.stars.includes(next))); else { this.version = t.version; for (const q of this.known.keys()) if (!all.includes(q)) this.known.delete(q); }
    this.lines = [...t.strips, ...t.stars].map(q => this.known.get(q)).filter(Boolean); this.rocks = t.roofs.map(q => this.known.get(q)).filter(Boolean); this.thins = t.lines.map(q => this.known.get(q)).filter(Boolean); if (next) { const { x0, x1 } = this.known.get(next); this.cells.stale(x0, x1); }
  }

  // Before a ride: the whole track for a moment, then the camera comes down to the start, at once if somebody wants to go
  survey(stay) { // stay: it does not come down, one is still choosing. The lower half belongs to the choice then
    this.far = null; if (stay) this.cam.h = 10; const t = this.track, all = [...t.strips, ...t.stars].flat(); if (t.grows || t.bars || !this.w || !stay && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of all) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const h = stay ? Math.max((y1 - y0) * 3.4 + 4, (x1 - x0) * 1.12 * this.h / this.w, 18) : Math.max((y1 - y0) * 1.5 + 4, (x1 - x0) * 1.12 * this.h / this.w); if (h < 18) return; const way = new Path2D(); for (const l of [...this.lines.map(q => q.shape || q.line), ...this.rocks.map(q => q.edge)]) l.forEach((p, i) => i ? way.lineTo(p.x, p.y) : way.moveTo(p.x, p.y)); for (const q of t.pegs) { way.moveTo(q.x + q.r, q.y); way.arc(q.x, q.y, q.r, 0, 7); }
    this.far = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - h * (stay ? 0.14 : 0.04), h, way, t: 0, hold: stay ? Infinity : 1.1, fly: 0.75 };
  }
  hurry() { const f = this.far; if (f && f.t < f.hold) { f.t = f.hold; f.fly = 0.4; } }
  glide(dt) { // where the camera is on its way down to its real place
    const f = this.far, n = this.cam; f.t += dt; const k = clamp((f.t - f.hold) / f.fly, 0, 1), e = k * k * (3 - 2 * k), h = f.h ** (1 - e) * n.h ** e, d = f.h > n.h ? (h - n.h) / (f.h - n.h) : 0; f.d = d; if (k === 1) this.far = null; return { x: mix(n.x, f.x, d), y: mix(n.y, f.y, d), h };
  }
  outline(way, S) { // the track from far away: only its line, never thinner than one can see
    const c = this.c, px = this.dpr / S; c.lineCap = c.lineJoin = 'round'; for (const [col, w] of [['rgba(8,12,10,.75)', 6], ['#e8c573', 2.4]]) { c.strokeStyle = col; c.lineWidth = Math.max(w * px, THICK * w / 5); c.stroke(way); }
  }
  below(x, y) { // how high the line is under this place; null: there is none
    let best = null; for (const s of this.track?.strips || []) { const n = s.length - 1; if (n < 1 || s[0].x > x || s[n].x < x) continue; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (s[m].x <= x) a = m; else b = m; } if (s[a].y < y + 0.4 && (best == null || s[a].y > best)) best = s[a].y; } return best;
  }
  follow(x, y, vx, vy, dt, snap) { // camera: glides, looks ahead, opens up with speed
    const under = this.below(x + vx * 0.45, y) ?? this.below(x + vx, y) ?? this.below(x, y), land = under != null && (vy < 7 || y - under > 8) ? under : null, deep = land == null ? 0 : Math.min(30, y - land); // high up it opens so far that the ground stays in the picture, also on the way up
    const wide = Math.min(1.45, Math.hypot(vx, vy) / 20), shape = this.win ? this.win.w / this.win.h : this.w / this.h, narrow = this.win ? 1 : Math.max(1, 1.9 / shape);
    const two = this.track?.ways?.some(q => x > q.x0 - 16 && x < q.x1) ? 2.4 : 0, h = Math.max((9.8 + Math.max(two, wide * 2.2)) * narrow, deep > 6 ? Math.min(this.track.pegs?.length && !this.track.grows ? 20 : 28, deep + 5.5) : 0), // two ways: show both
      look = Math.max(-3, Math.min(7.5, vx * 0.3)) * (this.win ? 0.35 : 1); // at 100 PS as it always was, the strong ones see further
    const tx = x + look + h * shape * 0.1, ty = Math.max(this.track?.grows ? -Infinity : h * 0.5 - 1.4, y + (two ? -1.1 : 0.5) + Math.max(-1.6, Math.min(1, vy * 0.1)) - Math.max(0, Math.min(4, (-vy - 9) * 0.35))); // falling: show what comes from below
    const aim = deep > 6 ? Math.max(y + 2.6 - h / 2, Math.min(ty, land - 1.6 + h / 2)) : ty;
    const c = this.cam; if (snap) { c.x = tx; c.y = aim; c.h = h; c.xv = c.yv = c.hv = 0; } else { spring(c, 'x', tx, 12, dt); spring(c, 'y', aim, 10, dt); spring(c, 'h', h, h > c.h + 2 ? 6.4 : 3.6, dt); }
  }
  confetti(x, y) {
    const leaf = ['#e0b564', '#f6dfa4', '#a8742a']; // a few flakes of gold leaf
    for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, s = Math.random(); this.bits.push({ x, y, vx: Math.cos(a) * 6 * s, vy: Math.abs(Math.sin(a)) * 8 * s, life: 0, max: 1.5, col: leaf[i % 3], a }); }
  }

  // f: { bikes: [{pose, look, alpha, rider, ghost, bow: how many turns, if it pulls the rainbow right now}], blocks, seesaws, debris, marks }
  draw(f, dt) {
    this.blank = false; if (dt) this.keepUp(); const real = this.cam, far = this.far; if (far) this.cam = this.glide(dt);
    const torn = this.track.here?.mode === 'riss'; if (torn !== this.torn) { this.torn = torn; this.cv.classList.toggle('torn', torn); } // the torn world: every colour turned around
    const win = this.win, D = this.dpr, ox = win ? Math.round(win.x * D) : 0, oy = win ? Math.round(win.y * D) : 0; // win: only this part of the screen shows the ride
    const { c, track } = this, W = win ? Math.round(win.w * D) : this.cv.width, H = win ? Math.round(win.h * D) : this.cv.height, S = H / this.cam.h, night = !!GALLERY[this.world]?.night;
    const left = this.cam.x - W / S / 2, low = this.cam.y - this.cam.h / 2, right = left + W / S, seen = (x, by) => x > left - by && x < right + by;
    c.setTransform(1, 0, 0, 1, ox, oy); c.imageSmoothingEnabled = true; if (win) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); }
    const o = this.old; if (o && (o.k -= dt / 0.9) <= 0) this.old = null; const was = this.old; // two paintings at once for a moment
    const me = f.bikes?.length ? f.bikes[f.bikes.length - 1].pose : null; this.painting(this, S, W, H, me && !f.marks ? me : null); if (was) { c.globalAlpha = was.k * was.k * (3 - 2 * was.k); this.painting(was, S, W, H); c.globalAlpha = 1; } else if (o) o.paint.end();
    c.setTransform(S, 0, 0, -S, ox - left * S, oy + H + low * S);
    if (low < 0 && !win && !this.track.grows && (!far || far.d < 0.25)) { c.globalAlpha = far ? 1 - far.d * 4 : 1; this.edge(left, right, low); c.globalAlpha = 1; } // from far away nothing but the picture. the endless track leads down for ever, its painting has no lower edge
    const kept = this.kept = S < this.res * 1.3 ? this.res : 0; // seen from very near, everything is drawn instead of copied
    if (track.finds) for (const q of track.finds) { const img = this.sky.get(q.id); if (img && seen(q.x, HALF[0])) { c.scale(1, -1); c.drawImage(img, q.x - HALF[0] * AWAY, -q.y - HALF[1] * AWAY, HALF[0] * 2 * AWAY, HALF[1] * 2 * AWAY); c.scale(1, -1); } }
    if (this.world !== WALL && !f.marks && !f.stroke && seen(track.end.x, 4) && !track.endless) this.frame(track.end.x, track.end.y, this.world, 'Ziel'); if (track.endless) for (const q of track.gates) if (seen(q.x, 4)) this.frame(q.x, q.y, q.world); // out of this painting, or into the next one
    if (f.flag && seen(f.flag, 2)) this.flag(f.flag);
    const own = f.bikes?.[f.bikes.length - 1]; if (own) { this.bow.follow(own.pose, dt, own.bow != null, own.bow); this.bow.draw(c, kept); } // behind the track, so that it never hides anything
    for (let i = this.puffs.length - 1; i >= 0; i--) { const q = this.puffs[i], k = (q.age += dt) / 0.7; if (k >= 1) { this.puffs.splice(i, 1); continue; } c.save(); c.translate(q.x, q.y); c.rotate(q.a); const s = 0.7 + 0.5 * Math.sqrt(k); c.scale(s, s); c.globalAlpha = Math.min(1, (1 - k) * 2); this.put('puff', [-1, -0.45, 0.35, 0.5], puff, CREAM); c.restore(); } // where the cannon fired
    if (kept && S > this.res * 0.45 && this.cells.lacks(left, low, right, low + H / S) < 3) { c.save(); c.setTransform(1, 0, 0, 1, ox, oy); this.cells.draw(c, left, low, S, W, H); c.restore(); }
    else if (far) this.outline(far.way, S); else { const g = within({ x0: left, y0: low, x1: right, y1: low + H / S }, this); if (g) paintTrack(c, g); }
    if (track.bars) for (const b of track.bars(left - 2, right + 2, f.t)) this.bar(b);
    for (const h of track.hearts) if (!h.got && seen(h.x, 1)) this.heart(h);
    for (const s of f.seesaws || track.seesaws.map(q => ({ x: q.x, y: q.y - 0.06, a: 0.3, len: q.len }))) if (seen(s.x, s.len)) this.seesaw(s);
    for (const b of f.blocks || track.blocks.map(q => ({ ...q, a: 0 }))) if (seen(b.x, 1)) this.block(b);
    for (const b of f.bikes || []) { c.globalAlpha = b.alpha ?? 1; drawBike(c, b.pose, { ...b.look, rider: b.rider !== false, night: night && !b.ghost, res: kept, edge: b.ghost ? INK : CREAM }); c.globalAlpha = 1; }
    for (const d of f.debris || []) { c.save(); c.translate(d.x, d.y); c.rotate(d.a); this.put(`loose ${d.k} ${d.look.bike} ${d.look.design}`, [-0.75, -0.6, 0.6, 0.65], c => loose(c, d.k, d.look), CREAM); c.restore(); }
    if (track.darks.length && f.bikes?.length) this.dark(f.bikes[f.bikes.length - 1].pose);
    if (f.stroke?.length > 1) for (const [col, w] of [['#2a1706', THICK + 0.1], ['#b9802a', THICK], ['#f8d680', 0.14]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const p of f.stroke) c.lineTo(p.x, p.y); c.stroke(); } // the finger draws
    if (f.marks) this.marks(f.marks, S);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; b.life += dt; if (b.life > b.max) { this.bits.splice(i, 1); continue; }
      b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, (1 - b.life / b.max) * 3); c.fillStyle = b.col;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.life * 7); c.fillRect(-0.08, -0.05 * Math.abs(Math.cos(b.life * 6 + b.a)), 0.16, 0.1 * Math.abs(Math.cos(b.life * 6 + b.a))); c.restore();
    }
    c.globalAlpha = 1; this.cam = real; if (win) c.restore();
  }
  smoke({ x, y, a }) { this.puffs.push({ x, y, a, age: 0 }); }
  painting({ kit, world, hang, paint }, S, W, H, me) { // fills the screen; wanders slowly from one part of the picture to another while the track goes by. me: whoever rides, and by that paints it
    const { c } = this;
    if (world === WALL) { c.fillStyle = '#0b100e'; c.fillRect(0, 0, W, H); return; }
    const g = GALLERY[world], n = kit.ground; if (!n || !kit.w) { c.fillStyle = '#131412'; c.fillRect(0, 0, W, H); } if (!kit.w && !n) return; const kw = kit.w || n.width * LESS, kh = kit.h || n.height * LESS;
    const s = Math.max(W / (g.part * kw), H / kh * 1.02), p = clamp((this.cam.x - hang.x) / hang.long, 0, 1), at = (a, b, n, d) => Math.round(clamp(d / 2 - mix(a, b, p) * n * s, d - n * s, 0));
    const x = at(g.a[0], g.b[0], kw, W), y = Math.round(clamp(H / 2 - mix(g.a[1], g.b[1], p) * kh * s + (this.cam.y - hang.y) * S * 0.05, H - kh * s, 0));
    if (me && paint) { const px = W / 2 + (me.x + 1.3 - this.cam.x) * S, py = H / 2 - (me.y - this.cam.y) * S; paint.reach((px - x) / s, (py - y) / s, -x / s, -y / s, (W - x) / s, (H - y) / s, this.ready); }
    if (n && !kit.full) c.drawImage(n, x, y, n.width * LESS * s, n.height * LESS * s);
    for (const t of kit.tiles) { const a = Math.round(x + t.x * s), b = Math.round(y + t.y * s), r = Math.round(x + (t.x + t.w) * s), u = Math.round(y + (t.y + t.h) * s); if (r <= 0 || a >= W || u <= 0 || b >= H) continue;
      const q = paint ? paint.look(t) : t.img; if (q) c.drawImage(q, a, b, r - a, u - b); else if (n && kit.full) c.drawImage(n, t.x / LESS, t.y / LESS, t.w / LESS, t.h / LESS, a, b, r - a, u - b); } // every place is filled once, not first with the ground and then with the painting
  }
  stand({ pose, look, alpha, tall }) { // the garage: one vehicle on the stand, in the light
    this.blank = false; const { c } = this, W = this.cv.width, H = this.cv.height, D = this.dpr, q = studio.piece('buehne'), floor = Math.round(H * 0.655), mid = Math.round(Math.max(W / 2, 250 * D + H * 0.38)), key = `${W} ${H} ${q.ready}`; /* mid: beside the text, also on a small phone */
    if (this.stage?.key !== key) { const cv = document.createElement('canvas'), b = cv.getContext('2d'); cv.width = W; cv.height = H; cv.key = key; b.fillStyle = '#080c0a'; b.fillRect(0, 0, W, H); // kept ready, as it never changes
      if (q.ready) { const k = Math.max(W / q.width, H / q.height), y = floor - 0.7366 * q.height * k; b.drawImage(q, mid - q.width * k / 2, y, q.width * k, q.height * k); for (const [a, e] of [[y + q.height * k, y + q.height * k - H * 0.14], [Math.max(0, y), Math.max(0, y) + H * 0.1]]) { const g = b.createLinearGradient(0, a, 0, e); g.addColorStop(0, '#080c0a'); g.addColorStop(1, 'rgba(8,12,10,0)'); b.fillStyle = g; b.fillRect(0, Math.min(a, e), W, Math.abs(e - a)); } } this.stage = cv; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(this.stage, 0, 0);
    const S = Math.min(H * 0.38, (floor - 22 * D) / (tall + 0.06)); c.globalAlpha = alpha;
    for (const [x, w, a] of [[pose.x, 1.15, 0.5], [pose.rear.x, 0.3, 0.75], [pose.front.x, 0.3, 0.75]]) { c.save(); c.translate(mid + x * S, floor + S * 0.012); c.scale(w * S, S * (w > 1 ? 0.13 : 0.045)); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(3,6,4,${a})`); g.addColorStop(0.5, `rgba(3,6,4,${a * 0.55})`); g.addColorStop(1, 'rgba(3,6,4,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } // where it touches the ground
    c.setTransform(S, 0, 0, -S, mid, floor); drawBike(c, pose, { ...look, res: Math.round(S), edge: null }); c.globalAlpha = 1;
  }
  edge(left, right, low) { // the sill of the picture: whoever falls, falls onto it
    const c = this.c; c.fillStyle = '#0b100e'; c.fillRect(left, low - 1, right - left, 1 - low); c.fillStyle = '#7d5620'; c.fillRect(left, -0.07, right - left, 0.07); c.fillStyle = '#e8c573'; c.fillRect(left, -0.03, right - left, 0.03);
  }
  frame(x, y, world, plate) { // a real frame of the 17th century with a painting in it
    const c = this.c, f = studio.piece('rahmen'), q = studio.small(world), ok = f.ready && q.ready, w = 5.3, h = w * 734 / 900, k = w / 900; c.save(); c.translate(x, y - 0.5);
    const go = c => { c.scale(1, -1); c.fillStyle = GALLERY[world].tone; c.fillRect(-w / 2 + 40 * k, -h + 40 * k, w - 80 * k, h - 80 * k);
      if (q.ready) { const a = 808 / 642, r = q.width / q.height, sw = r > a ? q.height * a : q.width, sh = r > a ? q.height : q.width / a; c.drawImage(q, (q.width - sw) / 2, (q.height - sh) / 2, sw, sh, -w / 2 + 46 * k, -h + 46 * k, 808 * k, 642 * k); } if (f.ready) c.drawImage(f, -w / 2, -h, w, h); c.scale(1, -1);
      if (plate) { part(c, box(-0.62, h - 0.2, 1.24, 0.44, 0.03), '#e0b564', { d1: 0.03 }); c.save(); c.translate(0, h + 0.03); c.scale(0.01, -0.01); c.fillStyle = '#1b1206'; c.font = '600 32px "Source Serif 4", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(plate, 0, 2); c.restore(); } };
    if (ok) this.put(`frame ${world} ${plate}`, [-w / 2 - 0.05, -0.05, w / 2 + 0.05, h + 0.4], go); else go(c); c.restore();
  }
  put(key, box, paint, edge) { this.kept ? stamp(this.c, `${key} ${this.kept}`, this.kept, box, paint, edge) : paint(this.c); } // a ready-made picture of a small thing
  bar(b) { // one note of a ride made of music: a short piece of moulding. Hit, it gives way for a moment and shines
    const c = this.c, h = b.long / 2, box = [-h - 0.4, -0.75, h + 0.4, 0.35], line = () => trace([{ x: -h, y: 0 }, { x: h, y: 0 }], false); c.save(); c.globalAlpha = b.seen ?? 1; c.translate(b.x, b.y); c.rotate(b.a); c.translate(0, -(b.down || 0));
    this.put(`bar ${b.long}`, box, c => paintTrack(c, { ...within({ x0: -9, y0: -9, x1: 9, y1: 9 }, { lines: [line()], rocks: [], thins: [], track: NOTHING }), edge: CREAM }));
    if (b.lit > 0.02) { c.globalAlpha *= b.lit; this.put(`bar ${b.long} lit`, box, c => { const y = -THICK / 2; c.lineCap = 'round'; for (const [w, col, d] of [[THICK + 0.2, '#fffbe6', 0], [THICK + 0.1, '#7a4a10', 0], [THICK, '#ffd867', 0], [0.2, '#fff3c4', 0.07], [0.08, '#ffffff', 0.11]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-h, y + d); c.lineTo(h, y + d); c.stroke(); } }); } c.restore();
  }
  seesaw(s) { // what it stands on belongs to the track
    const c = this.c, h = s.len / 2; c.save(); c.translate(s.x, s.y); c.rotate(s.a);
    this.put(`beam ${h}`, [-h - 0.2, -0.3, h + 0.2, 0.3], c => {
      c.lineCap = 'round'; for (const [w, col, y] of [[0.32, '#2a1706', -0.03], [0.23, '#b9802a', -0.03], [0.1, '#f8d680', 0.02], [0.035, '#fff6cf', 0.035]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-h + 0.12, y); c.lineTo(h - 0.12, y); c.stroke(); }
      part(c, round(0, -0.03, 0.17), '#8f2a1c', { d1: 0.03 }); star(c, 0, -0.03, 0.1, '#e9b53c');
    }); c.restore();
  }
  block(b) { // wooden bricks with letters, tin balls
    const c = this.c, h = b.s / 2; c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    this.put(`block ${b.k} ${b.s} ${!!b.round}`, [-h - 0.06, -h - 0.06, h + 0.06, h + 0.06], c => {
      const col = ['#c5341f', '#e9b53c', '#22395c', '#4b8a4a'][b.k], r = h - 0.02;
      if (b.round) part(c, round(0, 0, r), col, { d1: 0.06, inside: c => { c.fillStyle = CREAM; c.fillRect(-h, -h * 0.34, b.s, h * 0.68); star(c, 0, 0, h * 0.34, col === '#e9b53c' ? '#c5341f' : col); } });
      else part(c, box(-r, -r, r * 2, r * 2, 0.05), '#ecd2a0', { d1: 0.05, inside: c => { c.strokeStyle = col; c.lineWidth = h * 0.24; c.strokeRect(-h * 0.72, -h * 0.72, h * 1.44, h * 1.44); c.scale(h * 0.02, -h * 0.02); c.fillStyle = col; c.font = '700 54px "Source Serif 4", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCD'[b.k], 0, 3); } });
    }, CREAM); c.restore();
  }
  heart(h) { // one more life
    const c = this.c; c.save(); c.translate(h.x, h.y); this.put('heart', [-0.6, -0.6, 0.6, 0.6], c => part(c, new Path2D('M0 -.46 C-.2 -.26 -.5 -.06 -.5 .18 C-.5 .5 -.12 .54 0 .26 C.12 .54 .5 .5 .5 .18 C.5 -.06 .2 -.26 0 -.46 Z'), '#e8573d', { d1: 0.05 }), CREAM); c.restore();
  }
  flag(x) { // the furthest you ever came
    if (this.best?.x !== x) { let y = null; for (const s of this.track.strips) for (const p of s) if (Math.abs(p.x - x) < 0.3 && p.loop < 0) y = p.y; if (y === null) return; this.best = { x, y }; }
    const c = this.c; c.save(); c.translate(x, this.best.y); this.put('flag', [-0.15, -0.05, 1.45, 3.35], c => { part(c, box(-0.05, 0, 0.1, 3.1, 0.03), '#dba53a', { d1: 0.02 }); part(c, round(0, 3.17, 0.1), '#dba53a', { d1: 0.03 }); part(c, new Path2D('M.05 3 L1.3 2.62 L.05 2.24 Z'), '#c5341f', { d1: 0.05 }); }, CREAM); c.restore();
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
