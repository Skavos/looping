// A ride made of music: every note is a golden bar, hit exactly on the beat. Between two bars the vehicle flies, so where the bars stand decides everything else.
// Nobody steers here. The places are worked out so that every flight is a true throw: only as much gravity and as hard a kick as the tempo of the piece allows.
import { Track } from './track.js';
import { again, hits, LEDGER } from './notes.js';
import { LENGTH } from './scores.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TURN = 2 * Math.PI;
const LONG = 1.9, HALL = { g: 14, rush: 1.5, step: 2.9, kick: 1.6, hard: 11 }; // metres of a bar; gravity at the tempo of the hall of the mountain king, how it grows with the tempo, metres from beat to beat, softest and hardest kick (m/s)
const HELD = 0.85, OFF = 0.5; // a note held longer than this is a line one rolls along, and so long before the next note it ends
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
const tempo = q => q.map((_, i) => { const l = []; for (let k = Math.max(0, i - 12); k < Math.min(q.length - 1, i + 12); k++) l.push(q[k + 1].t - q[k].t); l.sort((a, b) => a - b); return l[Math.floor(l.length * 0.35)]; }); // the short distances around a note

// The figures: how many notes one needs at least, how unevenly they may come (longest to shortest), how short a beat may be, and what a ride draws once for all of its kind
const KINDS = {
  loop: [7, 1.75, 0, D => ({ n: 7 + D(3), drift: 0.35 + D() * 0.35 })],
  wheel: [13, 1.6, 0, () => ({ k: 'chain', n: 13, one: 11, soft: 4, fast: 1.3 })], // the big one
  chain: [14, 1.5, 0.2, D => ({ n: D(2) ? 14 : 22, one: 6, fast: 1.05, drift: 0.55 })], // small loops, one after the other
  spiral: [15, 1.45, 0, D => ({ n: 15 + D(2) })], // from the inside to the outside, twice around
  shaft: [4, 1.9, 0, D => { const w = 3 + D() * 0.6, n = 4 + D(4); return { n, w, fall: 3.2, deep: 9, drift: 0.1, slim: n > 5 && D(2) ? 0.3 : 0 }; }], // slim: a funnel
  chimney: [5, 1.9, 0, D => ({ k: 'shaft', n: 5 + D(3), w: 3 + D() * 0.5, up: 1 + D() * 0.5, drift: 0.1 })], // from wall to wall and up
  tower: [15, 1.7, 0, D => ({ floor: 3, n: (3 + D(2)) * 5 })], // down floor by floor, there and back
  tunnel: [6, 1.6, 0.2, D => ({ n: 6 + 2 * D(3), h: 2.7 + D() * 0.4, way: D(4) ? 1 : -1 })], // from the floor to the ceiling and back
  keys: [6, 1.8, 0, D => ({ n: 6 + D(5), from: -0.1 - D() * 0.4, to: D() * 0.75 - 0.25 })], // the bars lie side by side and one rolls over them
  climb: [5, 1.9, 0, D => ({ k: 'steps', n: 5 + D(4), h: 0.35 + D() * 0.25 })],
  steps: [5, 1.9, 0, D => ({ n: 5 + D(4), h: -0.45 - D() * 0.35 })],
};
// What sounds alike looks alike. A melody that rises climbs, one that falls goes down, to and fro is a tunnel or a row of loops, loud turns over, soft rolls. Every ride picks for each of them its own figure.
const MEANS = { up: ['chimney', 'climb', 'spiral'], down: ['shaft', 'tower', 'steps'], fro: ['tunnel', 'chain', 'spiral'], loud: ['loop', 'wheel', 'chain'], soft: ['keys', 'spiral', 'loop', 'keys'] };
const mood = (q, i) => { let up = 0, turns = 0, far = 0, l = 0; const m = Math.min(8, q.length - i - 1), d = k => q[i + k + 1].p - q[i + k].p; for (let k = 0; k < m; k++) { up += (k - (m - 1) / 2) * q[i + k].p; far += Math.abs(d(k)); l += q[i + k].l; if (k && d(k) * d(k - 1) < 0) turns++; } up /= m * (m * m - 1) / 12; return turns > 4 && far > 3 * m ? 'fro' : up > 0.8 ? 'up' : up < -0.8 ? 'down' : l > 0.55 * m ? 'loud' : 'soft'; }; // of the next eight notes
// Which figure belongs to which notes. What comes back (src: the earlier note every note repeats, or -1) gets the figure it had before, and so does the same run of steps on another pitch
export function invent(notes, seed, src = []) {
  const R = dice(seed), D = m => m ? Math.floor(R() * m) : R(), q = [], back = notes.map((_, i) => src[i] ?? -1), cut = new Set(), jumps = i => back[i] >= 0 && !(back[i - 1] >= 0 && back[i] >= back[i - 1] && back[i] < back[i - 1] + 8);
  for (let i = 1; i < back.length; i++) if (back[i] < 0 && back[i - 1] >= 0) { let k = i; while (k < i + 5 && back[k] === -1) k++; if (back[k] >= back[i - 1] && back[k] < back[i - 1] + 8) while (i < k) { back[i] = back[i - 1]; i++; } } // a note more or less does not matter
  for (let i = 0; i < back.length; i++) { if (jumps(i)) { cut.add(i); cut.add(back[i]); } if (back[i] < 0 && back[i - 1] >= 0) { cut.add(i); cut.add(back[i - 1] + 1); } } // where a phrase begins
  const tone = []; for (const [i, o] of notes.entries()) { const T = notes[i + 1]?.t - o.t, p = tone[i] = back[i] >= 0 && src[i] >= 0 ? tone[back[i]] : o.p, e = { ...o, p, o: i }; if (T > HELD) q.push({ ...e, held: true }, { ...e, t: notes[i + 1].t - OFF, off: true }); else q.push(e); }
  const beat = tempo(q), n = q.length, T = i => q[i + 1].t - q[i].t, even = (i, m, whole) => { let a = 9, b = 0; for (let k = i; k < i + m; k++) { if (k > n - 3 || q[k].held || q[k].off || whole && k > i && cut.has(q[k].o)) return 9; a = Math.min(a, T(k)); b = Math.max(b, T(k)); } return b / a; };
  const own = {}, means = {}, hint = new Map(), from = 2 + D(3), fall = 3 + D() * 9; let forms, begun, first, busy; for (const k in KINDS) own[k] = KINDS[k][3](D); for (const m in MEANS) means[m] = MEANS[m].map(k => [R(), k]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const fits = (k, i, whole) => { const [m, odd, quick] = KINDS[k], f = { kind: k, k, at: i, ...own[k] }; if (beat[i] < quick) return; if (even(i, f.n, whole) <= odd) return f; for (let c = k === 'tower' ? f.n - 5 : k === 'chain' ? 14 : k === 'tunnel' ? f.n - 2 : f.n - 1; c >= m && !(k === 'chain' && f.n === 14); c -= k === 'tower' ? 5 : k === 'tunnel' ? 2 : 1) if (even(i, c, whole) <= odd) return { ...f, n: c }; };
  const flip = i => ({ k: 'jump', at: i, spin: q[i + 1].p >= q[i].p ? 1 : -1, ...T(i) > 0.5 ? { fall: 3 + fall * T(i) } : {} }), put = f => { forms.push(f); begun.set(q[f.at].o, f); for (let k = 0; f.n && k < f.n; k++) busy.add(q[f.at + k].o); return f.n || 1; };
  const alike = i => { let best = 1.1, f; for (const g of first) { const m = Math.min(8, g.n); if (i + m > n - 3) continue; let d = 0; for (let k = 1; k < m; k++) d += Math.min(6, Math.abs(q[i + k].p - q[i].p - q[g.at + k].p + q[g.at].p)) + 4 * Math.min(1, Math.abs(Math.log(T(i + k - 1) / beat[i] / T(g.at + k - 1) * beat[g.at]))); d /= m - 1; if (d < best) { best = d; f = g; } } return f; };
  for (let turn = 0; turn < 3; turn++) { // what a repetition adds, the first time gets as well: so go through it three times
    let i = from, last = '', used = -1, rest = 0, idle = 0; forms = []; begun = new Map(); first = []; busy = new Set();
    while (i < n - 6) {
      const t = T(i), free = !q[i].held && !q[i].off, j = q[i].off ? -1 : back[q[i].o];
      if (j >= 0) { // the figure it had before, at the same place or up to three notes later
        if (jumps(q[i].o) || used > j) used = j - 2; let g, at; for (let k = Math.max(used + 1, j - 3); k <= j && !g; k++) if (begun.has(k)) { g = begun.get(k); at = k; }
        const f = g && free && forms.at(-1)?.at + (forms.at(-1)?.n || 1) !== i && (g.k === 'jump' ? t > 0.36 && { ...g, at: i } : even(i, g.n) <= KINDS[g.kind][1] * 1.3 ? { ...g, at: i } : fits(g.kind, i));
        if (f) { used = at; i += put(f); idle = 0; if (f.kind) last = f.kind; rest = 1; continue; } if (g && j - at > 2) { used = at; begun.set(q[i].o, g); }
        if (g || ++idle < 9 || [-3, 0, 3, 6].some(d => busy.has(j + d))) { i++; continue; } // where nothing happened for long something new may begin
      }
      if (free && t > 0.42 && t > beat[i] * 1.5) { i += put(flip(i)); rest = 1; continue; }
      if (rest-- > 0 || !free) { i++; continue; }
      if (rest > -3 && !cut.has(q[i].o) && !hint.has(q[i].o) && Math.max(q[i + 1].s, q[i + 2].s) > q[i].s + 0.1) { i++; continue; } // a figure begins on a strong note
      const known = hint.get(q[i].o), same = known && fits(known.kind, i, true) ? known : alike(i), k = same ? same.kind : means[mood(q, i)].find(k => k !== last && fits(k, i, true)), f = k && fits(k, i, true); if (!f) { i++; continue; }
      if (!same || same === known) first.push(f); if (j >= 0 && !hint.has(j)) hint.set(j, f); i += put(f); last = k; rest = 2; idle = 0;
    }
  }
  return { notes: q, plan: { ...HALL, k: () => 0.3, level: -0.22 * n, forms } };
}
const FORMS = {
  // all the way round, one bar for every note: slower at the top, as in a real loop
  loop({ f, dx, dy, fixed, T, V, beat }) { const m = f.n || 8; let h = 0; const drift = f.drift ?? 0.45; for (let k = 0; k < m; k++) { const i = f.at + k, a = (k + 0.5) / m * TURN, v = V(i) * (f.fast || 1) * Math.max(1, beat[i] / 0.25) ** 0.7, s = T(i) * Math.sqrt(Math.max(v * v * 0.35, v * v - 2 * (f.soft ?? 9.6) * Math.max(0, h))); dx[i] = Math.cos(a) * s + drift; dy[i] = Math.sin(a) * s; h += dy[i]; fixed[i] = true; } },
  chain(o) { const { f, dx, dy, fixed } = o; for (let at = f.at; at < f.at + f.n; at += f.one + 2) { FORMS.loop({ ...o, f: { ...f, at, n: f.one } }); for (const i of [at + f.one, at + f.one + 1]) if (i < f.at + f.n) { dy[i] = 0; fixed[i] = true; } } },
  spiral({ f, dx, dy, fixed, T, V, beat }) { const m = f.n, turn = []; for (let k = 0; k < m; k++) turn.push(1 / (5.2 + 5 * k / m)); const all = turn.reduce((a, b) => a + b, 0); let a = 0, h = 0; for (let k = 0; k < m; k++) { const i = f.at + k, d = turn[k] / all * 2 * TURN, v = V(i) * Math.max(1, beat[i] / 0.25) ** 0.7, s = T(i) * Math.sqrt(Math.max(v * v * 0.5, v * v - 2 * 6 * Math.max(0, h))); a += d / 2; dx[i] = Math.cos(a) * s + 0.1; dy[i] = Math.sin(a) * s; a += d / 2; h += dy[i]; fixed[i] = true; } },
  // between two walls, from one to the other, down or up
  shaft({ f, dx, dy, fixed, T }) { for (let k = 0; k < f.n; k++) { const i = f.at + k; dx[i] = (k % 2 ? 1 : -1) * (f.w - (f.slim || 0) * (k - f.n / 2)) + f.drift; dy[i] = f.up || -f.fall * T(i) - f.deep * T(i) * T(i); fixed[i] = true; } },
  tower({ f, dx, dy, fixed, T, V }) { for (let k = 0; k < f.n; k++) { const i = f.at + k, m = f.floor + 2, side = Math.floor(k / m) % 2 ? -1 : 1, j = k % m, s = V(i) * T(i); dx[i] = side * (j < f.floor ? s : j === f.floor ? -0.55 * s : 0.4 * s); dy[i] = j < f.floor ? -0.15 : -2.1; fixed[i] = true; } },
  tunnel({ f, dx, dy, fixed, T, V, q }) { for (let k = 0; k < f.n; k++) { const i = f.at + k; dx[i] = V(i) * T(i) * 0.8; dy[i] = k % 2 ? -f.h : f.h; fixed[i] = true; q[i].spin = f.way / 2; q[i].calm = true; } q[f.at + f.n].calm = true; },
  keys({ f, dx, dy, fixed, T, V, q }) { for (let k = 0; k < f.n; k++) { const i = f.at + k, a = f.from + (f.to - f.from) * k / (f.n - 1), s = V(i) * T(i); dx[i] = Math.cos(a) * s; dy[i] = Math.sin(a) * s; fixed[i] = true; q[i].roll = true; } },
  steps({ f, dy, fixed }) { for (let k = 0; k < f.n; k++) { dy[f.at + k] = f.h; fixed[f.at + k] = true; } }, // all the same
  jump({ f, dy, fixed, q }) { if (f.fall != null) { dy[f.at] = -f.fall; fixed[f.at] = true; } if (f.spin) q[f.at].spin = f.spin; },
};
export function compose(notes, plan, spec) {
  const n = notes.length, T = i => notes[i + 1].t - notes[i].t, high = spec.r - spec.ay, q = notes.map(o => ({ ...o })), beat = tempo(q);
  const G = q.map((o, i) => o.held ? 0 : plan.g * (0.292 / beat[i]) ** plan.rush), V = i => plan.step / beat[i], dx = [], dy = [], fixed = [];
  for (let i = 0; i < n - 1; i++) { const t = T(i); dx[i] = V(i) * Math.min(t, 1.2) * (t > 0.6 ? 0.92 : 1); dy[i] = 0; fixed[i] = false; }
  for (const f of plan.forms) FORMS[f.k]({ f, dx, dy, fixed, T, V, q, beat }); for (let i = 0; i < n; i++) if (q[i].roll) G[i] = 0;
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
    if (q[i].roll) { const k = q[i - 1]?.roll ? 1 : 0, ux = vout.x / lo + k * vin.x / li, uy = vout.y / lo + k * vin.y / li, u = Math.hypot(ux, uy); nx = -uy / u; ny = ux / u; }
    if (q[i].held || q[i].off) { nx = -vout.y / lo; ny = vout.x / lo; if (q[i].off) { nx = out[i - 1].nx; ny = out[i - 1].ny; } } // along the line one rolls on
    let ang = Math.atan2(-nx, ny); const near = turn + (i && q[i - 1].spin || 0) * TURN; ang += Math.round((near - ang) / TURN) * TURN; turn = ang;
    out.push({ ...q[i], i, x: x[i], y: y[i], a: ang, nx, ny, vin, vout, g: G[i], hit: -(vin.x * nx + vin.y * ny), go: vout.x * nx + vout.y * ny, bx: x[i] - nx * high, by: y[i] - ny * high });
  }
  const d = out.map((o, i) => i < n - 1 ? (out[i + 1].a - o.a) / T(i) : 0); for (let i = 0; i < n; i++) { const p = i ? d[i - 1] : 0, s = d[i]; out[i].w = p * s <= 0 ? 0 : 2 * p * s / (p + s) * (out[i].calm ? 0.35 : 1); } // how fast it turns at every bar: never past the next angle
  return out;
}
const between = (o, t) => { // where the vehicle is at this moment
  let a = 0, b = o.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (o[m].t <= t) a = m; else b = m; }
  const p = o[a], q = o[a + 1], T = q.t - p.t, s = t - p.t, k = s / T, h = k * k * (3 - 2 * k); return { x: p.x + p.vout.x * s, y: p.y + p.vout.y * s - p.g * s * s / 2, a: p.a + (q.a - p.a) * h + T * (k * (1 - k) ** 2 * p.w - k * k * (1 - k) * q.w), i: a };
};

// What stands around the ride: the line it starts from, the bars, the last line, the camera, and the clock of the piece
export class Bars {
  constructor(name, world, spec, seed) {
    const own = LEDGER[name], notes = hits(name), made = own.forms ? { notes, plan: { ...HALL, k: i => i >= own.end ? 0.2 : 0.32, forms: own.forms } } : invent(notes, seed ?? own.seeds[Math.floor(Math.random() * own.seeds.length)], again(name));
    this.name = name; this.world = world; this.spec = spec; this.clock = 0; const o = this.notes = compose(made.notes, made.plan, spec), n = o.length, e = o[n - 1]; this.flips = made.plan.forms.filter(f => f.k === 'jump' && f.spin).reduce((s, f) => s + Math.abs(f.spin), 0); this.beats = notes.length; this.forms = made.plan.forms;
    const high = spec.r - spec.ay, first = o[0], t0 = Math.max(1.8, first.t), fall = 0.22, go = 0.15; this.wait = t0 - first.t; // the run-up: seconds before the piece begins to sound
    const v0 = first.vin.x, top = first.y + first.vin.y * -fall - first.g * fall * fall / 2, x0 = first.x - v0 * fall, up = 14 - Math.min(...o.map(q => q.y)), acc = v0 / (t0 - fall - go - 0.4), roll = t => { const s = Math.max(0, t - go), T = v0 / acc; return s < T ? acc * s * s / 2 : v0 * T / 2 + v0 * (s - T); }, back = roll(t0 - fall);
    e.a = Math.round(e.a / TURN) * TURN; e.w = 0; o[n - 2].w = Math.min(Math.abs(o[n - 2].w), 0); const halt = Math.max(1.5, LENGTH[name] - e.t - 0.6), vz = Math.min(e.vin.x, 14), out = s => s < halt ? vz * s - vz / halt * s * s / 2 : vz * halt / 2;
    Object.assign(this, { up, v0, x0, y0: top, back, roll, fall, out, t0: first.t, last: e, falls: own.falls ?? 1e9, stop: e.t + halt });
    const t = new Track(3); Object.assign(this, { strips: [], stars: t.stars, roofs: t.roofs, lines: t.lines, pegs: t.pegs, tips: t.tips, blocks: t.blocks, seesaws: t.seesaws, hearts: t.hearts, darks: t.darks, ways: t.ways, finds: [], version: 1 });
    const strip = (a, b, y, rise = 0) => { const l = [], m = Math.ceil((b - a) / 0.4); for (let k = 0; k <= m; k++) { const u = (b - a) * k / m; l.push({ x: a + u, y: y + rise * u, loop: -1, half: 0, ice: 0 }); } this.strips.push(l); };
    strip(x0 - back - 9, x0 + 0.5, top - high + up); strip(e.x - 1.6, e.x + out(99) + 13, e.y - high + up); this.start = { x: x0 - back, y: top - high + up }; this.end = { x: e.x + out(99) + 4.5, y: e.y - high + up }; this.hang = { x: x0 - back, y: this.start.y, long: this.end.x };
    this.set = []; for (let i = 0; i < n - 1; i++) { const q = o[i]; if (q.off) continue; const h = q.held ? (o[i + 1].x - q.x) / Math.cos(Math.atan2(q.vout.y, q.vout.x)) : 0, b = { i, t: q.t, x: q.bx, y: q.by + up, a: q.a, long: q.roll ? Math.max(LONG, Math.round((o[i + 1].x - (o[i - 1]?.roll ? o[i - 1].x : 2 * q.x - o[i + 1].x)) / Math.cos(q.a) * 2.5) / 5) : LONG, from: -9, to: 1e9, hit: q.hit }; if (h) { const s = q.vout.y / q.vout.x; strip(q.bx - 1, o[i + 1].bx - 0.3, q.by + up - s, s); b.x += (h - 0.3 - 0.95) / 2; b.y += (h - 1.25) / 2 * s; b.long = h + 0.65; b.line = true; b.till = o[i + 1].t; } this.set.push(b); }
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
