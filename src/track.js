// Track builder: a pen that lays plastic track. It has a position and a heading;
// every call adds pieces. Output is plain data, used by physics and drawing alike.

const STEP = 0.22;
const RAD = Math.PI / 180;

export class Track {
  constructor(height = 3, x = 0) { // x: where it begins, for tracks that lead to the left as well
    this.x = x; this.y = height; this.a = 0;
    this.strips = []; this.loops = []; this.blocks = []; this.seesaws = []; this.darks = []; this.ways = []; this.roofs = []; this.stars = []; this.tips = []; this.pegs = []; this.lines = []; this.hearts = [];
    this.cur = null; this.slick = 0;
    this.start = { x: x + 3, y: height };
    this.straight(6);
  }
  open() {
    if (!this.cur) { this.cur = []; this.strips.push(this.cur); this.put(-1, 0); }
  }
  put(loop, half) {
    this.cur.push({ x: this.x, y: this.y, loop, half, ice: this.slick });
  }
  straight(len) {
    this.open();
    const n = Math.max(1, Math.round(len / STEP)), d = len / n;
    for (let i = 0; i < n; i++) {
      this.x += Math.cos(this.a) * d; this.y += Math.sin(this.a) * d;
      this.put(-1, 0);
    }
    return this;
  }
  // turn to an absolute heading in degrees along a curve of radius r
  to(deg, r = 5) {
    this.open();
    const target = deg * RAD, diff = Math.atan2(Math.sin(target - this.a), Math.cos(target - this.a)); // the short way round
    const len = Math.abs(diff) * r, n = Math.max(1, Math.ceil(len / STEP));
    const da = diff / n, d = 2 * r * Math.sin(Math.abs(da) / 2);
    for (let i = 0; i < n; i++) {
      this.a += da / 2; this.x += Math.cos(this.a) * d; this.y += Math.sin(this.a) * d; this.a += da / 2;
      this.put(-1, 0);
    }
    this.a = target;
    return this;
  }
  // up or down a slope and level out again; h is the total height change
  slope(h, deg = 25, r = 5) {
    const s = Math.sign(h), t = deg * RAD, curve = 2 * r * (1 - Math.cos(t));
    this.to(s * deg, r);
    const rest = (Math.abs(h) - curve) / Math.sin(t);
    if (rest > 0) this.straight(rest);
    return this.to(0, r);
  }
  // take-off: curve up to an angle and stop there
  kick(deg = 25, r = 6, extra = 0.4) { this.to(deg, r); return this.straight(extra); }
  // smooth hills: n waves, each w long and h high
  waves(n, w, h) {
    this.open();
    const x0 = this.x, y0 = this.y, total = n * w, c = Math.ceil(total * 1.15 / STEP);
    for (let i = 1; i <= c; i++) {
      const t = i / c * total;
      this.x = x0 + t; this.y = y0 + h * (1 - Math.cos(t / w * 2 * Math.PI)) / 2;
      this.put(-1, 0);
    }
    this.a = 0;
    return this;
  }
  // leave a gap: the next piece begins dx further and dy higher, at heading deg
  gap(dx, dy = 0, deg = 0) {
    this.cur = null; this.x += dx; this.y += dy; this.a = deg * RAD;
    return this;
  }
  // the same jump with ground below: the line goes on over a round back and comes down where the hole would end
  over(dx, dy = 0, deg = 0) {
    this.open(); const x0 = this.x, y0 = this.y, m0 = Math.tan(this.a), m1 = Math.tan(deg * RAD), flat = Math.abs(m0) < 0.05 ? 0.32 : 0, n = Math.ceil(dx * 1.12 / STEP);
    for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; this.x = x0 + dx * t; this.y = y0 + dy * t * t * (3 - 2 * t) + dx * (m0 * t * u * u - m1 * t * t * u) + flat * Math.sin(Math.PI * t) ** 2; this.put(-1, 0); }
    this.a = deg * RAD; return this;
  }
  loop(r = 2.8) {
    this.open();
    const id = this.loops.length, cx = this.x, y0 = this.y, cy = y0 + r;
    this.loops.push({ cx, cy, r });
    const n = Math.ceil(2 * Math.PI * r / STEP / 2) * 2;
    for (let i = 1; i <= n; i++) {
      const t = i / n * 2 * Math.PI;
      this.x = cx + Math.sin(t) * r; this.y = cy - Math.cos(t) * r;
      this.put(id, i <= n / 2 ? 1 : 2);
    }
    this.x = cx; this.y = y0; this.a = 0;
    this.put(-1, 0);
    return this;
  }
  // down into a pit and up again: the far side throws the bike over a hole
  pit(deg = 40, r = 6, len = 3, dx = 7, dy = 0, hole = true) {
    const y0 = this.y, up = deg * 0.75; this.to(-deg, r).straight(len).to(0, r).to(up, r);
    this.straight(Math.max(0.4, (y0 - this.y) / Math.sin(up * RAD)))[hole ? 'gap' : 'over'](dx, dy - 0.4, -up * 0.6);
    return this.straight(3).to(0, 8).straight(6);
  }
  // jump upon jump, each landing is the run-up to the next one
  hops(deg = 20, dx = 4.4, n = 2, len = 9, hole = true) { for (let i = 0; i < n; i++) this.kick(deg, 6, 0.2)[hole ? 'gap' : 'over'](dx, -0.3, -deg * 0.6).straight(1).to(0, 6).straight(len); return this; }
  // short pieces of line with holes between them
  stones(n = 3, len = 3.4, dx = 3, dy = -0.35, hole = true) { for (let i = 0; i <= n; i++) this[hole ? 'gap' : 'over'](dx, dy).straight(i < n ? len : 7); return this; }
  // steep up, over a sharp edge, down again: too fast and it flies, too slow and it stays behind
  crest(deg = 45, len = 3) { return this.to(deg, 5).straight(len).to(0, 3).straight(2).to(-deg * 0.75, 5).straight(len).to(0, 7).straight(4); }
  zigzag(deg = 34, n = 2, r = 5) { for (let i = 0; i < n; i++) this.to(deg, r).to(-deg, r); return this.to(0, 6).straight(2); }
  // speed from height: down a slope and on along the level, for the big jumps and walls
  dive(h = 3, deg = 32) { return this.slope(-h, deg, 8).straight(5); }
  // toy bricks on the track, cols wide and rows high
  bricks(cols = 1, rows = 3, size = 0.55) {
    this.straight(1.2);
    const x0 = this.x;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
      this.blocks.push({ x: x0 + c * (size + 0.04), y: this.y + size * (r + 0.5) + 0.01, s: size, k: (c * 2 + r) % 4 });
    return this.straight(cols * size + 1.6);
  }
  seesaw(len = 6) {
    this.x += 0.35; // both ends come down to the level of the line, or a slow bike would stand before a step
    this.seesaws.push({ x: this.x + len / 2, y: this.y + Math.sin(0.3) * len / 2 - 0.02, len });
    this.x += len + 0.35; this.y -= 0.1; this.cur = null; this.a = 0;
    return this;
  }
  // a second way that begins here; afterwards the pen is back at the fork
  way(build) { const { x, y, a } = this; build(this); this.ways.push({ x0: x, x1: this.x }); this.cur = null; this.x = x; this.y = y; this.a = a; return this; }
  // ---- lines that run to a point: the wheels roll off, but a point that meets the frame or the rider ends the ride. Ghosts only touch with their wheels ----
  tip(l, i, line) { // the point is l[i]; what is drawn sharp reaches down to where both sides lie side by side
    const n = l.length, at = k => l[((i + k) % (n - 1) + n - 1) % (n - 1)], p = [at(0)]; for (let k = 1; k < 9; k++) { p.unshift(at(-k)); p.push(at(k)); if (Math.hypot(at(k).x - at(-k).x, at(k).y - at(-k).y) > 0.3) break; }
    const a = p[0], b = p[p.length - 1], x = l[i].x - (a.x + b.x) / 2, y = l[i].y - (a.y + b.y) / 2, d = Math.hypot(x, y) || 1; this.tips.push({ x: l[i].x, y: l[i].y, u: x / d, v: y / d, p: p.map(q => ({ x: q.x, y: q.y })), line }); return this;
  }
  // the line itself runs up to a point and down again, w wide and h high
  peak(h = 0.8, w = 3.2, sharp = 2.6) {
    this.open(); const x0 = this.x, y0 = this.y, n = Math.ceil(w / 0.16) * 2; let i = 1; for (; i <= n; i++) { const u = i / n * 2 - 1; this.x = x0 + w * i / n; this.y = y0 + h * (1 - Math.abs(u)) ** sharp; this.put(-1, 0); }
    this.a = 0; return this.tip(this.cur, this.cur.length - 1 - n / 2, true);
  }
  // an outline with n points in the air, seen from the pen. r: from its middle to a point, deg: where the first one looks, in: how far the sides are drawn in
  star(dx, dy, r = 1.2, n = 3, deg = 90, inner = 0.45) {
    const cx = this.x + dx, cy = this.y + dy, l = [], corner = [], P = k => { const a = deg * RAD - k / n * 2 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r]; };
    for (let k = 0; k < n; k++) { const [ax, ay] = P(k), [bx, by] = P(k + 1), mx = (ax + bx) / 2 * (1 - inner), my = (ay + by) / 2 * (1 - inner), m = Math.max(6, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.1)); corner.push(l.length); for (let i = 0; i < m; i++) { const t = i / m, u = 1 - t; l.push({ x: cx + ax * u * u + 2 * mx * u * t + bx * t * t, y: cy + ay * u * u + 2 * my * u * t + by * t * t, loop: -1, half: 0, ice: 0 }); } }
    l.push({ ...l[0] }); this.stars.push(l); for (const i of corner) this.tip(l, i); return this;
  }
  // a circle in the air: the line, bent round
  peg(dx, dy, r = 0.6) { this.pegs.push({ x: this.x + dx, y: this.y + dy, r }); return this; }
  // one more life, hanging where only a good rider comes
  heart(dx, dy) { this.hearts.push({ x: this.x + dx, y: this.y + dy }); return this; }
  // a ball lying there, light enough to push
  ball(dx, dy, r = 0.5) { this.blocks.push({ x: this.x + dx, y: this.y + dy + r, s: r * 2, k: this.blocks.length % 4, round: true }); return this; }
  // a line through points, seen from the pen; soft: with round corners. Whatever a finger can draw
  curve(points, soft = true) {
    this.open(); const x0 = this.x, y0 = this.y, P = [[0, 0], ...points], at = i => P[Math.max(0, Math.min(P.length - 1, i))]; let last = [x0, y0], before = last;
    const go = (x, y) => { if (Math.hypot(x - last[0], y - last[1]) < STEP * 0.6) return; before = last; last = [x, y]; this.x = x; this.y = y; this.put(-1, 0); };
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
      for (let k = 1; k <= n; k++) { const t = k / n, f = j => soft ? 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) : b[j] + (c[j] - b[j]) * t; go(x0 + f(0), y0 + f(1)); }
    }
    this.a = Math.atan2(last[1] - before[1], last[0] - before[0]); return this;
  }
  sketch(points, soft = true) { // thin strokes that belong to the picture, nobody rides on them
    const t = new Track(0); t.strips = []; t.cur = null; t.x = this.x + points[0][0]; t.y = this.y + points[0][1]; t.curve(points.slice(1).map(p => [p[0] - points[0][0], p[1] - points[0][1]]), soft); this.lines.push(t.strips[0]); return this;
  }
  // free ground: rise(0..1) is the height above here, flat at both ends
  land(len, rise) {
    this.open();
    const x0 = this.x, y0 = this.y, n = Math.ceil(len * 1.15 / STEP);
    for (let i = 1; i <= n; i++) { this.x = x0 + len * i / n; this.y = y0 + rise(i / n); this.put(-1, 0); }
    this.a = 0;
    return this;
  }
  // everything built in here is ice: hardly any grip, so what counts is the speed you bring along
  ice(build) { this.slick = 1; build(this); this.slick = 0; return this; }
  // everything built in here lies in the dark, only a circle around the bike is lit
  dark(build) { const x0 = this.x; build(this); this.darks.push({ x0, x1: this.x }); return this; }
  // a cave: rock above everything built in here, high metres over the ground, with spikes hanging down
  cave(build, high = 3.8, spikes = 0.6, seed = 1) {
    this.open(); const x0 = this.x, from = this.strips.length - 1, skip = this.cur.length - 1; build(this);
    const pts = this.strips.slice(from).flatMap((s, i) => i ? s : s.slice(skip)), D = 0.7, n = Math.round((this.x - x0) / D), tops = [];
    let at = 0; for (let i = 0; i <= n; i++) { const x = x0 + i * D; let top = -Infinity; while (at < pts.length && pts[at].x < x - 4) at++; /* room to fly over a crest */ for (let k = at; k < pts.length && pts[k].x < x + 1.2; k++) top = Math.max(top, pts[k].y); tops.push(top > -Infinity ? top : tops[i - 1] ?? this.y); }
    let next = 5, line = tops.map((top, i) => { let sum = 0, c = 0; for (let k = i - 4; k <= i + 4; k++) if (tops[k] != null) { sum += tops[k]; c++; } const rough = ((i * 37 + seed * 13) % 7 - 3) * 0.035; return { x: x0 + i * D, y: Math.max(sum / c + high + rough, top + 2.9), top }; });
    for (let r = seed; next < n - 4;) { // no spike where the wheels leave the ground: on a crest and just behind it
      if (tops[next] > tops[next + 2] + 0.15 || tops[next - 3] > tops[next] + 0.15) { next++; continue; } r = (r * 16807 + 7) % 2147483647; const q = line[next]; q.y = Math.max(q.top + 2.75, q.y - (high - 2.6) * spikes * (0.5 + (r % 100) / 200)); next += 6 + r % 8; }
    line = line.map(({ x, y }) => ({ x, y })); line.unshift({ x: x0 - 1.4, y: line[0].y + 7 }, { x: x0 - 0.7, y: line[0].y + 1.6 }); line.push({ x: this.x + 0.7, y: line[line.length - 1].y + 1.6 }, { x: this.x + 1.4, y: line[line.length - 1].y + 7 });
    this.roofs.push({ x0: x0 - 1.4, x1: this.x + 1.4, line }); return this;
  }
  finish() {
    this.straight(3);
    this.end = { x: this.x, y: this.y };
    this.straight(9).to(30, 5);
    let floor = Infinity;
    for (const s of this.strips) for (const p of s) floor = Math.min(floor, p.y);
    this.low = floor; this.right = Math.max(...this.strips.flat().map(p => p.x));
    return this;
  }
  flag() { // the goal is right here, from whichever side one comes. round: the way itself leads past above it first
    this.goal = true; this.end = { x: this.x, y: this.y }; this.round = this.strips.flat().some(p => p.x > this.x - 0.8 && p.y > this.y - 0.4 && Math.hypot(p.x - this.x, p.y - this.y) > 6); this.low = Math.min(...this.strips.flat().map(p => p.y)); this.right = Math.max(...this.strips.flat().map(p => p.x)); return this;
  }
}
