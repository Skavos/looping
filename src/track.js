// Track builder: a pen that lays plastic track. It has a position and a heading;
// every call adds pieces. Output is plain data, used by physics and drawing alike.

const STEP = 0.22;
const RAD = Math.PI / 180;

export class Track {
  constructor(height = 3) {
    this.x = 0; this.y = height; this.a = 0;
    this.strips = []; this.loops = []; this.boosts = []; this.blocks = []; this.seesaws = []; this.springs = []; this.darks = []; this.ways = []; this.roofs = [];
    this.cur = null; this.slick = 0;
    this.start = { x: 3, y: height };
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
    const target = deg * RAD, diff = target - this.a;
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
  pit(deg = 40, r = 6, len = 3, dx = 7, dy = 0) {
    const y0 = this.y, up = deg * 0.75; this.to(-deg, r).straight(len).to(0, r).to(up, r);
    this.straight(Math.max(0.4, (y0 - this.y) / Math.sin(up * RAD))).gap(dx, dy - 0.4, -up * 0.6);
    return this.straight(3).to(0, 8).straight(6);
  }
  // jump upon jump, each landing is the run-up to the next one
  hops(deg = 20, dx = 4.4, n = 2, len = 9) { for (let i = 0; i < n; i++) this.kick(deg, 6, 0.2).gap(dx, -0.3, -deg * 0.6).straight(1).to(0, 6).straight(len); return this; }
  // short pieces of line with holes between them
  stones(n = 3, len = 3.4, dx = 3, dy = -0.35) { for (let i = 0; i <= n; i++) this.gap(dx, dy).straight(i < n ? len : 7); return this; }
  // steep up, over a sharp edge, down again: too fast and it flies, too slow and it stays behind
  crest(deg = 45, len = 3) { return this.to(deg, 5).straight(len).to(0, 3).straight(2).to(-deg * 0.75, 5).straight(len).to(0, 7).straight(4); }
  zigzag(deg = 34, n = 2, r = 5) { for (let i = 0; i < n; i++) this.to(deg, r).to(-deg, r); return this.to(0, 6).straight(2); }
  boost(len = 3) {
    const x0 = this.x, y0 = this.y;
    this.straight(len);
    this.boosts.push({ x0, y0, x1: this.x, y1: this.y, a: this.a });
    return this;
  }
  // a trampoline: throws the bike straight up, the speed forward stays
  spring(power = 10, len = 2.4) {
    const x0 = this.x; this.straight(len);
    this.springs.push({ x0, x1: this.x, y: this.y, power });
    return this;
  }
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
    this.low = floor;
    return this;
  }
}
