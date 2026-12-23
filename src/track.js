// Track builder: a pen that lays plastic track. It has a position and a heading;
// every call adds pieces. Output is plain data, used by physics and drawing alike.

const STEP = 0.22;
const RAD = Math.PI / 180;

export class Track {
  constructor(height = 3) {
    this.x = 0; this.y = height; this.a = 0;
    this.strips = []; this.loops = []; this.boosts = []; this.blocks = []; this.seesaws = []; this.springs = [];
    this.cur = null;
    this.start = { x: 3, y: height };
    this.straight(6);
  }
  open() {
    if (!this.cur) { this.cur = []; this.strips.push(this.cur); this.put(-1, 0); }
  }
  put(loop, half) {
    this.cur.push({ x: this.x, y: this.y, loop, half });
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
    this.x += 0.35;
    this.seesaws.push({ x: this.x + len / 2, y: this.y, len });
    this.x += len + 0.35; this.cur = null; this.a = 0;
    return this;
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
