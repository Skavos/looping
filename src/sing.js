// The line sings: it is drawn from a piece of music. Where the melody rises it goes uphill, where it falls it goes down, and on every beat the line bends upward under
// the wheels or one comes down from a jump: that is what one feels. For that the game rides ahead of the rider: a point at full gas runs along the line while it is drawn,
// and every note is set where that point is at its moment. How steep, how sharp, with jumps, steps or waves: that is thrown anew every time.
// It is one line without a hole: nobody can fall into anything.
import { melody } from './scores.js';
import { brink } from './steep.js';

const rad = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), DT = 1 / 60;
export const HOLD = 1.2; // how much more than its weight the bike is pressed onto the line between the beats; without that it would fly off every crest and come down whenever it likes
const EARLY = 0.09, DRAG = 0.9, // about so long before the beat the bend begins; whoever is faster than his engine slows down again
  PUSH = 0.94, HILL = 0.6, FLOW = 0.92, SOFT = 0.75, HARD = 1.45; // engine and landing as in sim.js

export class Runner { // a point that rides along a line at full gas; time: seconds into the piece
  constructor({ top, pull, g, x, y, v = 0, vy = null, time = 0 }) { Object.assign(this, { top, pull, g, x, y, v, time, vx: v, vy: vy ?? 0, air: vy != null }); this.i = 0; this.l = []; this.seen = new Map(); this.log = []; this.free = []; } // free: from where to where it is meant to fly
  weight() { const f = this.free; while (f.length > 1 && this.x > f[0][1]) f.shift(); return f.length && this.x > f[0][0] && this.x < f[0][1] ? this.g : this.g * (1 + HOLD * 0.9); }
  note() { this.log.push(this.time, this.x, this.y, this.vy); return true; }
  learn(strips) { for (const s of strips) { const n = this.seen.get(s) || 0, l = this.l; for (let i = n; i < s.length; i++) if (!l.length || s[i].x > l[l.length - 1].x + 1e-4) l.push(s[i]); this.seen.set(s, s.length); } return this; } // more ground
  find(x) { const l = this.l; while (this.i > 0 && l[this.i].x > x) this.i--; while (this.i + 2 < l.length && l[this.i + 1].x <= x) this.i++; const a = l[this.i], b = l[this.i + 1]; return { y: a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x), a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  step() { // false: here the ground ends for now
    const l = this.l, end = l.length > 1 ? l[l.length - 1].x - 0.05 : -Infinity; if (this.x >= end) return false;
    if (!this.air) {
      const { a } = this.find(this.x), up = Math.sin(a), pull = (this.pull * PUSH + this.g * HILL * Math.max(0, up) * clamp((0.85 - up) / 0.28, 0, 1)) * clamp((this.top - this.v) / this.top * 25, 0, 1);
      this.v = Math.max(1, this.v + (pull - this.g * up - Math.max(0, this.v - this.top) * DRAG) * DT); this.vx = this.v * Math.cos(a); this.vy = this.v * Math.sin(a);
    }
    const w = this.weight(), x = this.x + this.vx * DT, y = this.y + this.vy * DT - w * DT * DT / 2, q = this.find(Math.min(x, end + 0.05)); this.time += DT;
    if (y > q.y + 0.0006) { this.air = true; this.x = x; this.y = y; this.vy -= w * DT; return this.note(); } // it flies
    if (this.air) { // and comes down: most of the swing stays
      const s = Math.hypot(this.vx, this.vy), along = this.vx * Math.cos(q.a) + this.vy * Math.sin(q.a), bend = Math.acos(clamp(along / (s || 1), -1, 1)); this.v = Math.max(1, along + (s - along) * FLOW * clamp((HARD - bend) / (HARD - SOFT), 0, 1)); this.air = false;
    }
    this.x = x; this.y = q.y; return this.note();
  }
  at(dt) { return { x: this.x + this.vx * dt, y: this.y + this.vy * dt - this.g * dt * dt / 2 }; } // in the air: where it is after so long
}

// While a note is held for long the line goes on in soft waves, at the pace of the piece
const held = (l, pace) => l.flatMap((q, i) => { const z = l[i + 1], T = z ? z.t - q.t : 0, n = T > 1.45 ? Math.round(T / Math.max(0.6, pace)) : 1; return [q, ...Array.from({ length: n - 1 }, (_, k) => ({ t: q.t + T * (k + 1) / n, p: q.p + (z.p - q.p) * (k + 1) / n + (k % 2 ? -2 : 2), beat: 0, loud: q.loud * 0.4, soft: true }))]; });
const facts = {}; // what a melody is like: its middle, and how far it goes up and down
const factsOf = name => facts[name] ||= (() => { const l = melody(name), p = l.map(q => q.p).sort((a, b) => a - b), at = k => p[Math.floor(k * (p.length - 1))]; const d = l.slice(1).map((q, i) => q.t - l[i].t).sort((a, b) => a - b); return { mid: at(0.5), wide: Math.max(6, at(0.92) - at(0.08)), l: held(l, d[d.length >> 1]) }; })();
export const DIPS = ['mulde', 'kante', 'flach']; // what lies under a jump: a hollow, an edge with a floor, or the line stays close below

// How it is drawn for the next few bars. jumps: how many notes one flies over, base: how much higher or lower all of it lies, wave: how round it is between the beats, kink: how sharp the beat
export const mood = D => ({ left: D.int(6, 14), jumps: D.of(0.1, 0.6), base: D.of(-4, 4), dip: D.pick(DIPS), deep: D.of(0.5, 1.1), wave: D.of(0.7, 1.3), kink: D.of(3.4, 4.6), tall: D.of(0.85, 1.2) });

// How high the line lies at a note is the pitch of the note. t: the pen, run: the point ahead, base: the height of the middle of the melody, len: about so far.
// Returns how it is drawn by then; done: the piece is over
export function sing(t, run, { D, name, base, len, how }) {
  const { mid, wide, l } = factsOf(name), x0 = t.x, most = Math.tan(brink(40) * rad), G = run.g * (1 + HOLD * 0.8), scale = clamp(12 / wide, 0.45, 1.1);
  const learn = () => run.learn(t.strips), lay = (slope, d = 0.22) => { t.a = Math.atan(slope); t.straight(d); learn(); }, heading = q => base + how.base + (q.p - mid) * scale * how.tall, power = q => clamp(q.loud * 0.6 + q.beat * 0.4, 0, 1);
  const want = (q, from, T, v) => clamp((heading(q) - from) / (v * T), -0.8, most * 0.8), bow = (q, T, v) => Math.min((0.1 + 0.16 * power(q)) * how.wave, G * T / 2 / v * 0.85), kick = q => q.soft ? 0.05 : 0.12 + 0.2 * power(q); // the way to the next note, how round, and how hard the beat
  let i = l.findIndex(q => q.t > run.time + 0.25); if (i < 0) return { how, done: true }; let here = l[Math.max(0, i - 1)];
  for (; i < l.length; i++) {
    const next = l[i], after = l[i + 1]; if (t.x - x0 > len && (here.beat > 0.5 || t.x - x0 > len * 1.4)) break; if (--how.left < 0) how = mood(D);
    const T = next.t - run.time, v = Math.max(5, run.v), e0 = Math.tan(t.a), m = want(next, t.y, T, v), m2 = after ? want(after, heading(next), after.t - next.t, v) : 0, w2 = after ? bow(next, after.t - next.t, v) : 0.1, hard = kick(here); if (T < 0.12) continue;
    (t.beats ||= []).push({ x: run.x, t: run.time, a0: t.a, q: here.beat });
    const throwOff = m + run.g * T / 2 / v, fly = T > 0.42 && T < 1.5 && throwOff > e0 + hard && throwOff < most && D.yes(how.jumps * (0.5 + power(here)) * (T > 0.8 ? 1.7 : 1)), b = Math.min(most, fly ? throwOff : Math.max(e0 + hard, m + bow(here, T, v))), end = Math.min(m2 + w2, most);
    Object.assign(t.beats.at(-1), { b, fly });
    if (b > e0) { t.to(Math.atan(b) / rad, how.kink * Math.max(1, v / 15)); learn(); } else while (Math.tan(t.a) > b + 0.02) lay(Math.max(b, Math.tan(t.a) - 0.05)); // the beat itself
    if (fly) {
      for (let k = 0; k < 5; k++) lay(b, 0.26); while (run.x < t.x - 0.35 && run.step()); const T1 = next.t - run.time; if (T1 < 0.2) continue; // both wheels leave the line the same way
      t.open(); const c = Math.cos(t.a), u = run.v * c, up = run.v * Math.sin(t.a), dx = u * T1, h = up * T1 - run.g * T1 * T1 / 2, path = (up - run.g * T1) / u, land = clamp(path + Math.max(0.12, (end - path) * 0.5), -1, 0.4), x = t.x, y = t.y, deep = how.deep * Math.min(1.2, 0.35 + dx * 0.07), steps = Math.ceil(dx / 0.2); run.free.push([x - 0.4, x + dx + 0.2]);
      for (let j = 1; j <= steps; j++) { const s = j / steps, z = 1 - s, q = Math.min(1, s / 0.16), dip = how.dip === 'kante' ? q * q * (3 - 2 * q) * z ** 1.5 * 1.4 : how.dip === 'flach' ? 4 * s * z * 0.6 : 4 * s * z * Math.sin(Math.PI * s); t.x = x + dx * s; t.y = y + h * s * s * (3 - 2 * s) + dx * (b * s * z * z - land * s * s * z) - deep * dip; t.put(-1, 0); }
      t.a = Math.atan(land); learn(); for (let j = 0; j < 200 && run.time < next.t && t.x > run.x + 0.3; j++) if (!run.step()) break;
    } else { // on the line: it bends down evenly until the next beat
      while (run.x < t.x - 0.4 && run.step()); const t0 = run.time, T1 = next.t - EARLY - t0, b0 = Math.tan(t.a), low = clamp(Math.min(2 * want(next, t.y, Math.max(0.15, T1), v) - b0, end - kick(next)), Math.max(-1, b0 - G * T1 / v), b0 - 0.04), bend = Math.atan(Math.max(end, low + kick(next))) - Math.atan(low), early = clamp(bend * how.kink * Math.max(1, v / 15) / 2 / v + 0.02, 0.05, 0.17), T2 = next.t - early - t0; // the middle of the bend is the beat
      while (run.time < next.t - early) { const s = clamp((run.time - t0 + 0.4 / v) / T2, 0, 1); while (t.x < run.x + 0.4) lay(b0 + (low - b0) * s, 0.2); if (!run.step()) lay(low); }
    }
    here = next;
  }
  return { how, done: i >= l.length };
}
