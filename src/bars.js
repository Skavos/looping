// A ride made of music: every note is a golden bar, hit exactly on the beat. Between two bars the vehicle flies, so where the bars stand decides everything else.
// Nobody steers here. The places are worked out so that every flight is a true throw: only as much gravity and as hard a kick as the tempo of the piece allows.
import { Track } from './track.js';
import { hits, LEDGER } from './notes.js';
import { LENGTH } from './scores.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TURN = 2 * Math.PI;
const LONG = 1.9, HALL = { g: 14, rush: 1.5, step: 2.9, kick: 1.6, hard: 11 }; // metres of a bar; gravity at the tempo of the hall of the mountain king, how it grows with the tempo, metres from beat to beat, softest and hardest kick (m/s)
const HELD = 0.85, OFF = 0.5; // a note held longer than this is a line one rolls along, and so long before the next note it ends
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
const tempo = q => q.map((_, i) => { const l = []; for (let k = Math.max(0, i - 12); k < Math.min(q.length - 1, i + 12); k++) l.push(q[k + 1].t - q[k].t); l.sort((a, b) => a - b); return l[Math.floor(l.length * 0.35)]; }); // the short distances around a note

// Which figure belongs to which notes: loops and shafts where they come evenly, somersaults where there is time, in between the line follows the melody
export function invent(notes, seed) {
  const D = dice(seed), q = []; for (const [i, o] of notes.entries()) { const T = notes[i + 1]?.t - o.t; if (T > HELD) q.push({ ...o, held: true }, { ...o, t: notes[i + 1].t - OFF, off: true }); else q.push({ ...o }); }
  const beat = tempo(q), n = q.length, T = i => q[i + 1].t - q[i].t, forms = [], even = (i, m) => { let a = 9, b = 0; for (let k = i; k < i + m; k++) { if (k > n - 3 || q[k].held || q[k].off) return 9; a = Math.min(a, T(k)); b = Math.max(b, T(k)); } return b / a; };
  let i = 2 + Math.floor(D() * 3), last = '', side = D() < 0.5 ? 1 : -1, deep = 0, rest = 0;
  while (i < n - 6) {
    const t = T(i), free = !q[i].held && !q[i].off; if (free && t > 0.4 && t > beat[i] * 1.25 && D() < 0.8) { side = D() < 0.7 ? -side : side; forms.push({ k: 'jump', at: i, spin: side, ...t > 0.5 ? { fall: 3 + D() * 9 * t } : {} }); i++; rest = 1; continue; }
    if (rest-- > 0 || !free) { i++; continue; }
    const loud = q[i].l, pick = [['loop', even(i, 8) < 1.75 ? 3 + loud * 2 : 0], ['long', even(i, 11) < 1.6 ? 0.6 + loud : 0], ['shaft', even(i, 5) < 1.9 ? 2.2 : 0], ['steps', even(i, 6) < 1.9 ? 1.6 : 0], ['free', 1.6]].filter(p => p[0] !== last || p[0] === 'free'); let z = D() * pick.reduce((s, p) => s + p[1], 0); const kind = pick.find(p => (z -= p[1]) <= 0)?.[0] || 'free'; last = kind;
    if (kind === 'loop') { const m = 7 + Math.floor(D() * 3); forms.push({ k: 'loop', at: i, n: m, drift: 0.35 + D() * 0.35 }); i += m; rest = 1 + Math.floor(D() * 3); }
    else if (kind === 'long') { forms.push({ k: 'loop', at: i, n: 11, soft: 4, fast: 1.3 }); i += 11; rest = 2 + Math.floor(D() * 2); }
    else if (kind === 'shaft') { const m = 4 + Math.floor(D() * 3); forms.push({ k: 'shaft', at: i, n: m, w: 3 + D() * 0.6, fall: 3.2, deep: 9, drift: 0.1 }); i += m; deep += m; rest = 2 + Math.floor(D() * 3); }
    else if (kind === 'steps') { const m = 5 + Math.floor(D() * 4), up = D() < 0.35 + deep * 0.05; if (up) deep = 0; forms.push({ k: 'steps', at: i, n: m, h: up ? 0.35 + D() * 0.25 : -0.45 - D() * 0.35 }); i += m; rest = 1 + Math.floor(D() * 2); }
    else { i += 3 + Math.floor(D() * 5); }
  }
  return { notes: q, plan: { ...HALL, k: () => 0.3, level: -0.22 * n, forms } };
}
const FORMS = {
  // all the way round, one bar for every note: slower at the top, as in a real loop
  loop({ f, dx, dy, fixed, T, V, beat }) { const m = f.n || 8; let h = 0; const drift = f.drift ?? 0.45; for (let k = 0; k < m; k++) { const i = f.at + k, a = (k + 0.5) / m * TURN, v = V(i) * (f.fast || 1) * Math.max(1, beat[i] / 0.25) ** 0.7, s = T(i) * Math.sqrt(Math.max(v * v * 0.35, v * v - 2 * (f.soft ?? 9.6) * Math.max(0, h))); dx[i] = Math.cos(a) * s + drift; dy[i] = Math.sin(a) * s; h += dy[i]; fixed[i] = true; } },
  // down between two walls, from one to the other
  shaft({ f, dx, dy, fixed, T }) { for (let k = 0; k < f.n; k++) { const i = f.at + k; dx[i] = (k % 2 ? 1 : -1) * f.w + f.drift; dy[i] = -f.fall * T(i) - f.deep * T(i) * T(i); fixed[i] = true; } },
  steps({ f, dy, fixed }) { for (let k = 0; k < f.n; k++) { dy[f.at + k] = f.h; fixed[f.at + k] = true; } }, // all the same
  jump({ f, dy, fixed, q }) { if (f.fall != null) { dy[f.at] = -f.fall; fixed[f.at] = true; } if (f.spin) q[f.at].spin = f.spin; },
};
export function compose(notes, plan, spec) {
  const n = notes.length, T = i => notes[i + 1].t - notes[i].t, high = spec.r - spec.ay, q = notes.map(o => ({ ...o })), beat = tempo(q);
  const G = q.map((o, i) => o.held ? 0 : plan.g * (0.292 / beat[i]) ** plan.rush), V = i => plan.step / beat[i], dx = [], dy = [], fixed = [];
  for (let i = 0; i < n - 1; i++) { const t = T(i); dx[i] = V(i) * Math.min(t, 1.2) * (t > 0.6 ? 0.92 : 1); dy[i] = 0; fixed[i] = false; }
  for (const f of plan.forms) FORMS[f.k]({ f, dx, dy, fixed, T, V, q, beat });
  for (let i = 0; i < n - 2; i++) if (q[i].held) { const v = V(i) * 0.75; dx[i] = v * T(i); dy[i] = -0.06 * dx[i]; dx[i + 1] = v * T(i + 1); dy[i + 1] = -0.06 * dx[i + 1] - G[i + 1] * T(i + 1) ** 2 / 2; fixed[i] = fixed[i + 1] = true; }
  const x = [0]; for (let i = 0; i < n - 1; i++) x[i + 1] = x[i] + dx[i];
  let sum = 0, loose = 0; for (let i = 0; i < n - 1; i++) if (fixed[i]) sum += dy[i]; else loose++; const rise = plan.level == null ? null : clamp((plan.level - sum) / Math.max(1, loose), -0.5, 0.6), drop = i => rise ?? (T(i - 1) > 0.6 ? -1.2 : 0); // what the figures take in height the melody gives back
  // figures hang together; everything else finds its height by the melody, as near to it as gravity allows
  const at = [0], off = [0]; let m = 0; for (let i = 0; i < n - 1; i++) { if (fixed[i]) { at[i + 1] = m; off[i + 1] = off[i] + dy[i]; } else { at[i + 1] = ++m; off[i + 1] = 0; } } m++;
  let base = 0; const want = Array(m).fill(0), count = Array(m).fill(0); for (let i = 0; i < n; i++) { if (i) base += fixed[i - 1] ? dy[i - 1] : drop(i); if (i && fixed[i - 1]) continue; want[at[i]] += plan.k(i) * q[i].p + base - off[i]; count[at[i]]++; }
  const Y = Float64Array.from(want, (w, i) => w / count[i]), J = [], S = [], lo = [], hi = [], size = [];
  for (let i = 1; i < n - 1; i++) { if (fixed[i] && fixed[i - 1]) continue; const a = T(i - 1), b = T(i), g = (G[i - 1] * a + G[i] * b) / 2, c = new Map(), add = (k, s) => c.set(at[k], (c.get(at[k]) || 0) + s);
    add(i + 1, 1 / b); add(i, -1 / b - 1 / a); add(i - 1, 1 / a); const con = off[i + 1] / b - off[i] * (1 / b + 1 / a) + off[i - 1] / a, l = [...c].filter(z => Math.abs(z[1]) > 1e-9); if (!l.length) continue;
    while (l.length < 3) l.push([0, 0]); for (const [j, s] of l) { J.push(j); S.push(s); } lo.push(Math.min(g * 0.55, plan.kick) - g - con); hi.push(plan.hard - con); size.push(l.reduce((u, z) => u + z[1] * z[1], 0)); }
  const R = size.length, L = new Float64Array(R), j = Int32Array.from(J), s = Float64Array.from(S);
  for (let k = 0; k < 3000; k++) { let worst = 0; for (let r = 0, e = 0; r < R; r++, e += 3) { const v = s[e] * Y[j[e]] + s[e + 1] * Y[j[e + 1]] + s[e + 2] * Y[j[e + 2]], a = L[r] + (lo[r] - v) / size[r], b = L[r] + (hi[r] - v) / size[r], d = (a > 0 ? a : b < 0 ? b : 0) - L[r]; if (d) { L[r] += d; Y[j[e]] += s[e] * d; Y[j[e + 1]] += s[e + 1] * d; Y[j[e + 2]] += s[e + 2] * d; worst = Math.max(worst, Math.abs(d) * size[r]); } } if (worst < 2e-3) break; }
  const y = q.map((_, i) => Y[at[i]] + off[i]), out = []; let turn = 0;
  for (let i = 0; i < n; i++) { // the bars: across the change of direction
    const a = i && T(i - 1), b = i < n - 1 && T(i), vin = i ? { x: dx[i - 1] / a, y: (y[i] - y[i - 1]) / a - G[i - 1] * a / 2 } : { x: V(0), y: -2 }, vout = i < n - 1 ? { x: dx[i] / b, y: (y[i + 1] - y[i]) / b + G[i] * b / 2 } : { x: V(n - 1), y: 0 };
    const jx = vout.x - vin.x, jy = vout.y - vin.y, li = Math.hypot(vin.x, vin.y), lo = Math.hypot(vout.x, vout.y), bend = Math.acos(clamp((vin.x * vout.x + vin.y * vout.y) / li / lo, -1, 1));
    const tx = vin.x / li + vout.x / lo, ty = vin.y / li + vout.y / lo; let nx = -ty, ny = tx; if (nx * jx + ny * jy < 0) { nx = -nx; ny = -ny; } let l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = clamp((bend - 0.9) / 0.6, 0, 1), h = Math.hypot(jx, jy) || 1; nx = nx * (1 - w) + jx / h * w; ny = ny * (1 - w) + jy / h * w; l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (q[i].held || q[i].off) { nx = -vout.y / lo; ny = vout.x / lo; if (q[i].off) { nx = out[i - 1].nx; ny = out[i - 1].ny; } } // along the line one rolls on
    let ang = Math.atan2(-nx, ny); const near = turn + (i && q[i - 1].spin || 0) * TURN; ang += Math.round((near - ang) / TURN) * TURN; turn = ang;
    out.push({ ...q[i], i, x: x[i], y: y[i], a: ang, nx, ny, vin, vout, g: G[i], hit: -(vin.x * nx + vin.y * ny), go: vout.x * nx + vout.y * ny, bx: x[i] - nx * high, by: y[i] - ny * high });
  }
  const d = out.map((o, i) => i < n - 1 ? (out[i + 1].a - o.a) / T(i) : 0); for (let i = 0; i < n; i++) { const p = i ? d[i - 1] : 0, s = d[i]; out[i].w = p * s <= 0 ? 0 : 2 * p * s / (p + s); } // how fast it turns at every bar: never past the next angle
  return out;
}
const between = (o, t) => { // where the vehicle is at this moment
  let a = 0, b = o.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (o[m].t <= t) a = m; else b = m; }
  const p = o[a], q = o[a + 1], T = q.t - p.t, s = t - p.t, k = s / T, h = k * k * (3 - 2 * k); return { x: p.x + p.vout.x * s, y: p.y + p.vout.y * s - p.g * s * s / 2, a: p.a + (q.a - p.a) * h + T * (k * (1 - k) ** 2 * p.w - k * k * (1 - k) * q.w), i: a };
};

// What stands around the ride: the line it starts from, the bars, the last line, the camera, and the clock of the piece
export class Bars {
  constructor(name, world, spec, seed) {
    const own = LEDGER[name], notes = hits(name), made = own.forms ? { notes, plan: { ...HALL, k: i => i >= own.end ? 0.2 : 0.32, forms: own.forms } } : invent(notes, seed ?? own.seeds[Math.floor(Math.random() * own.seeds.length)]);
    this.name = name; this.world = world; this.spec = spec; this.clock = 0; const o = this.notes = compose(made.notes, made.plan, spec), n = o.length, e = o[n - 1]; this.flips = made.plan.forms.filter(f => f.spin).reduce((s, f) => s + Math.abs(f.spin), 0); this.beats = notes.length; this.forms = made.plan.forms;
    const high = spec.r - spec.ay, first = o[0], t0 = Math.max(1.8, first.t), fall = 0.22, go = 0.15; this.wait = t0 - first.t; // the run-up: seconds before the piece begins to sound
    const v0 = first.vin.x, top = first.y + first.vin.y * -fall - first.g * fall * fall / 2, x0 = first.x - v0 * fall, up = 14 - Math.min(...o.map(q => q.y)), acc = v0 / (t0 - fall - go - 0.4), roll = t => { const s = Math.max(0, t - go), T = v0 / acc; return s < T ? acc * s * s / 2 : v0 * T / 2 + v0 * (s - T); }, back = roll(t0 - fall);
    e.a = Math.round(e.a / TURN) * TURN; e.w = 0; o[n - 2].w = Math.min(Math.abs(o[n - 2].w), 0); const halt = Math.max(1.5, LENGTH[name] - e.t - 0.6), vz = Math.min(e.vin.x, 14), out = s => s < halt ? vz * s - vz / halt * s * s / 2 : vz * halt / 2;
    Object.assign(this, { up, v0, x0, y0: top, back, roll, fall, out, t0: first.t, last: e, falls: own.falls ?? 1e9, stop: e.t + halt });
    const t = new Track(3); Object.assign(this, { strips: [], stars: t.stars, roofs: t.roofs, lines: t.lines, pegs: t.pegs, tips: t.tips, blocks: t.blocks, seesaws: t.seesaws, hearts: t.hearts, darks: t.darks, ways: t.ways, finds: [], version: 1 });
    const strip = (a, b, y, rise = 0) => { const l = [], m = Math.ceil((b - a) / 0.4); for (let k = 0; k <= m; k++) { const u = (b - a) * k / m; l.push({ x: a + u, y: y + rise * u, loop: -1, half: 0, ice: 0 }); } this.strips.push(l); };
    strip(x0 - back - 9, x0 + 0.5, top - high + up); strip(e.x - 1.6, e.x + out(99) + 13, e.y - high + up); this.start = { x: x0 - back, y: top - high + up }; this.end = { x: e.x + out(99) + 4.5, y: e.y - high + up }; this.hang = { x: x0 - back, y: this.start.y, long: this.end.x };
    this.set = []; for (let i = 0; i < n - 1; i++) { const q = o[i]; if (q.off) continue; const h = q.held ? (o[i + 1].x - q.x) / Math.cos(Math.atan2(q.vout.y, q.vout.x)) : 0, b = { i, t: q.t, x: q.bx, y: q.by + up, a: q.a, long: LONG, from: -9, to: 1e9, hit: q.hit }; if (h) { const s = q.vout.y / q.vout.x; strip(q.bx - 1, o[i + 1].bx - 0.3, q.by + up - s, s); b.x += (h - 0.3 - 0.95) / 2; b.y += (h - 1.25) / 2 * s; b.long = h + 0.65; b.line = true; b.till = o[i + 1].t; } this.set.push(b); }
    this.clear(); this.set.sort((a, b) => a.x - b.x);
  }
  clear() { // a bar that would stand in the way before or after its note is only there in between
    const { spec, set, notes: o } = this, cell = new Map(), key = (a, b) => a * 65536 + b, at = v => Math.floor(v / 4), near = 0.95 + 0.2 + spec.r;
    for (const b of set) { const h = b.long / 2, c = Math.cos(b.a), s = Math.sin(b.a), seen = new Set(); for (let u = -h; u <= h + 0.01; u += Math.min(2, h)) for (const ex of [-near, near]) for (const ey of [-near, near]) seen.add(key(at(b.x + c * u + ex), at(b.y + s * u + ey))); for (const k of seen) (cell.get(k) || cell.set(k, []).get(k)).push(b); b.c = c; b.s = s; b.deep = 0; }
    for (let t = this.t0 - 0.3; t < this.last.t; t += 1 / 90) { const p = this.pose(t), dots = [p.rear, p.front, { x: p.x, y: p.y }, { x: p.x - Math.sin(p.a) * 0.75, y: p.y + Math.cos(p.a) * 0.75 }], R = [spec.r - 0.06, spec.r - 0.06, 0.25, 0.2];
      for (let k = 0; k < 4; k++) { const { x, y } = dots[k], l = cell.get(key(at(x), at(y))); if (l) for (const b of l) {
        const u = (x - b.x) * b.c + (y - b.y) * b.s, v = -(x - b.x) * b.s + (y - b.y) * b.c, h = b.long / 2; if (t > (o[b.i - 1]?.t ?? -9) && t < (o[b.i + (b.line ? 2 : 1)]?.t ?? 1e9)) { if (k < 2 && Math.abs(u) < h && v > -0.3) b.deep = Math.max(b.deep, spec.r - v); continue; }
        const du = Math.max(0, Math.abs(u) - h - 0.2), dv = v > 0 ? v : v < -0.4 ? -0.4 - v : 0; if (Math.hypot(du, dv) < R[k]) { if (t < b.t) b.from = t; else b.to = Math.min(b.to, t); } } } }
  }
  pose(t) { // t: seconds into the piece; before it begins they are negative
    const { t0, fall, x0, y0, v0, back, notes: o, last, spec, up } = this; let q; const s = t - t0 + fall;
    if (s < 0) q = { x: x0 - back + this.roll(t + this.wait), y: y0, a: 0, i: -1 }; else if (t < t0) q = { x: x0 + v0 * s, y: y0 - o[0].g * s * s / 2, a: o[0].a * (s / fall) ** 2, i: -1 }; else if (t >= last.t) q = { x: last.x + this.out(t - last.t), y: last.y, a: last.a, i: last.i }; else q = between(o, t);
    const { x, a } = q, y = q.y + up, c = Math.cos(a), n = Math.sin(a), w = d => ({ x: x + c * d - n * spec.ay, y: y + n * d + c * spec.ay, a: -(x - x0) / spec.r }); let sunk = null; for (const i of [q.i, q.i + 1]) { const b = o[i]; if (!b || b.off) continue; const d = t - b.t; if (d > -0.02 && d < 0.13) sunk = { d: clamp(b.hit * 0.022 + 0.015, 0, 0.17) * Math.sin((d + 0.02) / 0.15 * Math.PI), n: { x: b.nx, y: b.ny }, on: 3 }; }
    return { x, y, a, rear: w(-spec.ax), front: w(spec.ax), i: q.i, sunk };
  }
  bars(x0, x1, t) { // those in the picture: hit, they give way for a moment and shine. Behind it the hall caves in, if the piece ends that way
    const l = [], set = this.set; let a = 0, b = set.length; while (a < b) { const m = (a + b) >> 1; if (set[m].x < x0) a = m + 1; else b = m; }
    for (; a < set.length && set[a].x <= x1; a++) { const b = set[a]; if (b.line) continue; const s = t - b.t, seen = clamp((t - b.from - 0.03) / 0.14, 0, 1) * clamp((b.to - 0.03 - t) / 0.14, 0, 1), gone = b.t > this.falls ? Math.max(0, s - 0.12) : 0; if (seen > 0 && gone < 1.6) l.push({ x: b.x + (b.i % 3 - 1) * gone * 0.8, y: b.y - 9 * gone * gone, a: b.a + (b.i % 2 ? 1 : -1) * gone * (0.8 + b.i % 5 * 0.3), long: b.long, seen, lit: s < 0 ? 0 : Math.exp(-s * 3.2), down: s < 0 ? 0 : clamp(b.hit * 0.045, 0, 0.22) * Math.exp(-s * 9) * Math.sin(Math.min(Math.PI, s * 26)) }); } return l;
  }
  camera(t) { // the middle of what comes next, from half a second ago to one second ahead; the higher and lower it goes around there, the wider
    let x = 0, y = 0, w = 0, m = 0, z = 0, u = 0; for (let k = -14; k <= 22; k++) { const p = this.pose(t + k * 0.08), a = Math.cos((k - 4) / 37 * Math.PI) ** 2, g = k < -6 || k > 14 ? 0 : Math.cos((k - 4) / 21 * Math.PI) ** 2; x += p.x * g; y += p.y * g; w += g; m += p.y * a; z += p.y * p.y * a; u += a; }
    m /= u; const h = 11.6 + 6 * Math.tanh(Math.sqrt(Math.max(0, z / u - m * m)) * 0.3); return { x: x / w + 1.5, y: y / w + 0.3 + (h - 11.6) * 0.06, h };
  }
  hear(now) { const d = now - this.clock; this.clock += Math.abs(d) > 0.25 ? d : d * 0.08; } // seconds into the piece, as it is heard right now
}
