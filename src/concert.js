// A ride to music: the track grows out of the piece that is playing, just ahead of the rider, and ends with it. Whoever is slower than full gas, or falls, is met again
// by the next few bars, because every stretch is drawn from where the rider will be and where the music will be then.
import { Track } from './track.js';
import { dice, LISTS } from './endless.js';
import { gravityOf } from './levels.js';
import { LENGTH } from './scores.js';
import { setPace } from './steep.js';
import { sing, mood, Runner, HOLD } from './sing.js';

const BASE = 24, AHEAD = 4, VERSE = 34, LATE = 0.15; // metres; seconds the line is ready ahead; metres of one stretch; how long it takes until one gives gas again after a fall
const FAST = 15, SIGHT = 28; // the music sets the pace, so nobody is faster here than the Flitzer (m/s); so far ahead one sees, nearer than that nothing changes any more
const SHARE = 0.93, TOW = 3.2, LIFT = 3, LOST = 0.7; // the line is drawn for a little less than full gas, so that the rider can catch up; how strongly the beat draws him along (it holds him back twice as hard, against the engine) and lifts him at most (m/s²); beyond so many seconds he has lost it, then the line is drawn anew for where he really is

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Concert {
  constructor(name, world, { top = 15, pull = 11.5, r = 0.34, ay = -0.32 } = {}, seed = Math.floor(Math.random() * 2 ** 31)) {
    this.grows = true; this.name = name; this.world = this.first = world; this.tall = r - ay; this.fast = Math.min(top, FAST); this.top = this.fast * SHARE; this.pull = pull; this.seed = seed; this.D = dice(seed); this.how = mood(this.D); this.gravity = this.g = gravityOf(world);
    this.start = { x: 3, y: BASE }; this.end = { x: Infinity, y: 0 }; this.version = 0; this.chunks = []; this.x = this.a = 0; this.y = BASE; this.room = { x: 0, long: LENGTH[name] * 13 }; this.clock = 0; this.over = false; this.gates = [];
    const t = this.pen(); t.straight(14); this.runner(3, BASE, 0).learn(t.strips); while (this.run.step()); this.close(t, 3); this.here = this.chunks[0]; this.grow(this.reach);
  }
  get reach() { return Math.max(58, this.top * AHEAD); }
  runner(x, y, time, v = 0, vy = null) { this.at = [0, 0]; return this.run = new Runner({ top: this.top, pull: this.pull, g: this.g, x, y, v, vy, time }); }
  pen() { const t = new Track(this.y); t.finds = []; t.strips = []; t.cur = null; t.x = this.x; t.y = this.y; t.a = this.a; return t; }
  hear(now, still) { const d = now - this.clock; this.clock += still || Math.abs(d) > 0.25 ? d : d * 0.08; } // seconds into the piece, as it is heard right now. still: nobody rides, so the clock does not run by itself
  grow(x) { while (this.x < x && !this.over) this.verse(); }
  verse() {
    setPace(this.top);
    const t = this.pen(), run = this.run, { how, done } = sing(t, run, { D: this.D, name: this.name, base: BASE, len: VERSE, how: this.how }); this.how = how; run.learn(t.strips);
    if (done) { t.to(0, 9).straight(run.air ? 34 : 26); this.end = { x: t.x - 12, y: t.y }; this.over = true; } else while (t.x < this.x + 1) t.straight(0.44); this.close(t);
  }
  meet(x, y, vx = 0, vy = null) { // he is somewhere else than the line thought: what lies out of sight is drawn anew, from where he is now and where the music is
    this.chunks = this.chunks.filter(c => c.x0 < x + SIGHT); const c = this.chunks[this.chunks.length - 1]; this.x = c.x1; this.y = c.y1; this.a = c.a1; this.over = false; this.end = { x: Infinity, y: 0 };
    this.runner(x, y, this.clock, vx, vy); for (const c of this.chunks) this.run.learn(c.strips); while (this.run.step()); this.met = this.clock; this.fresh(); this.grow(x + this.reach);
  }
  // Where the line expects the rider. log: time, place, height and how fast up, one after the other; k = 0: at a moment, k = 1: at a place
  due(z, k = 0) { const l = this.run.log, at = this.at; let i = Math.min(at[k], l.length - 8); if (i < 0) return null; while (i > 0 && l[i + k] > z) i -= 4; while (i + 8 < l.length && l[i + 4 + k] <= z) i += 4; at[k] = i; return { t: l[i], x: l[i + 1], y: l[i + 2], vx: (l[i + 5] - l[i + 1]) * 60, vy: l[i + 3], ay: (l[i + 7] - l[i + 3]) * 60 }; }
  lag(x) { const q = this.due(this.clock); return q ? (q.x - x) / Math.max(5, q.vx) : 0; } // seconds behind the beat
  // The beat draws the rider along a little or holds him back, and presses him onto the line between the beats: how much, forward and up
  tow(p, u) {
    const q = this.due(this.clock), d = q ? q.x - p.x : 99, x = !q || Math.abs(d) > this.top * LOST * 1.3 ? 0 : clamp(d * 5 + (q.vx - u.x) * 3.2, -TOW * 2, TOW); let l = this.due(p.x, 1); if (!l) return { x, y: 0 };
    const a = Math.atan2(l.vy, l.vx); l = this.due(p.x + this.tall * Math.sin(a), 1); const fast = clamp(u.x / Math.max(3, l.vx), 0, 1.2), y = l.y + this.tall * Math.cos(a); return { x, y: Math.abs(y - p.y) > 2.5 ? 0 : clamp(Math.min(0, l.ay * fast * fast + this.g) + (y - p.y) * 25 + (l.vy * fast - u.y) * 6, -HOLD * this.g, LIFT) };
  }
  close(t, at = null) {
    const c = { x0: this.x, x1: t.x, y1: t.y, a1: t.a, gate: null, g: this.g, world: this.world, room: this.room, stage: 0, mode: '', kind: 'lied', beats: t.beats || [] }; for (const k of LISTS) c[k] = t[k]; const s = c.strips[0], a0 = this.a;
    let p = at == null ? null : s.reduce((a, q) => Math.abs(q.x - this.x - at) < Math.abs(a.x - this.x - at) ? q : a); // here one begins again: where it is nearly level for a few metres
    if (!p) for (let i = 8; i < s.length - 12 && !p; i++) if (Math.abs(s[i + 8].y - s[i - 8].y) < 0.2 * (s[i + 8].x - s[i - 8].x) && Math.abs(s[i].y - (s[i + 8].y + s[i - 8].y) / 2) < 0.12) p = s[i];
    c.start = p && { x: p.x, y: p.y }; c.before = { x: c.x0 - 0.2 * Math.cos(a0), y: this.y - 0.2 * Math.sin(a0) }; c.after = { x: t.x + 0.2 * Math.cos(t.a), y: t.y + 0.2 * Math.sin(t.a) }; this.x = t.x; this.y = t.y; this.a = t.a;
    c.low = Math.min(...c.strips.map(s => s.reduce((m, q) => Math.min(m, q.y), Infinity))); this.chunks.push(c); this.fresh();
  }
  fresh() { for (const k of LISTS) this[k] = this.chunks.flatMap(c => c[k]); this.version++; }
  advance(x, y, vx = 0, vy = 0, dt = 0) { // the rider is at x: draw on, forget what is far behind; true if anything changed
    const v = this.told; this.clock += dt;
    if (dt && !this.over && Math.abs(this.lag(x)) > LOST && Math.abs(this.clock - (this.met ?? -9)) > 1) this.meet(x, y - this.tall, vx, vy); if (this.x < x + this.reach) this.grow(x + this.reach);
    for (const c of this.chunks) if (c.start && x > c.start.x && x < c.x1 && c.x0 > this.here.x0) this.here = c;
    if (this.chunks.indexOf(this.here) > 1) { while (this.chunks.indexOf(this.here) > 1) this.chunks.shift(); this.fresh(); } this.told = this.version; return v !== this.version;
  }
  ahead() { return this.world; }
  again() { // the next try begins on the last level place, and from there on the line is drawn anew: the music has gone on
    this.met = -9; const c = this.here, s = c.strips[0], n = s.findIndex(p => p.x > c.start.x + 4), l = n < 0 ? s : s.slice(0, n + 1), a = l[l.length - 2], b = l[l.length - 1]; this.start = c.start; c.strips = [l]; c.x1 = this.x = b.x; c.y1 = this.y = b.y; c.a1 = this.a = Math.atan2(b.y - a.y, b.x - a.x); c.after = { x: b.x + 0.2 * Math.cos(this.a), y: b.y + 0.2 * Math.sin(this.a) };
    this.chunks = [this.here = { ...c }]; this.over = false; this.end = { x: Infinity, y: 0 }; this.runner(this.start.x, this.start.y, this.clock + LATE).learn([l]); while (this.run.step()); this.fresh(); this.grow(this.start.x + this.reach);
  }
}
