// What the unicorn pulls behind it in the air: a paper ribbon in six colours. The quicker it flies, the longer and wider it gets, and every full turn makes it wider still.
import { stamp } from './bikeart.js';
import { flat, box } from './tin.js';
import { CREAM } from './gallery.js';
const COLOURS = ['#c5341f', '#dc7a2b', '#e9b53c', '#4b8a4a', '#6ea7bd', '#22395c'], STAYS = 0.6, STEP = 0.3; // seconds; metres between two places
const wide = (speed, turns) => (0.36 + Math.min(1, speed / 24) * 0.28) * (1 + Math.min(2, turns) * 0.3);

export class Rainbow {
  constructor() { this.way = []; }
  follow({ x, y }, dt, on, turns = 0) { // on: it flies. Places are kept by distance, so it looks the same on every phone
    for (const q of this.way) q.age += dt; while (this.way.length && this.way[0].age > STAYS) this.way.shift();
    const last = this.way[this.way.length - 1], far = last ? Math.hypot(x - last.x, y - last.y) : 0, fresh = !this.on || !last || far > 6; this.on = on; this.now = null;
    if (!on) return; if (fresh) { if (far > 6) this.way = []; this.way.push({ x, y, w: 0.1, age: 0, first: true }); return; } // a new jump; or another ride, somewhere else
    if (dt) this.speed = far / Math.max(last.age, 0.004); const w = Math.min(wide(this.speed, turns), last.w + far * (last.w < 0.3 ? 0.35 : 0.08)); this.now = { x, y, w, age: 0 }; if (far > STEP) this.way.push(this.now);
  }
  draw(c, res) { // finished pictures, one a step
    const all = this.now && this.way[this.way.length - 1] !== this.now ? [...this.way, this.now] : this.way;
    for (let i = 1; i < all.length; i++) {
      const p = all[i - 1], q = all[i]; if (q.first) continue; const l = Math.hypot(q.x - p.x, q.y - p.y), w = q.w * Math.sqrt(1 - q.age / STAYS); if (l < 0.01 || !(w > 0.02)) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(q.y - p.y, q.x - p.x)); c.scale(l + 0.05, w); ribbon(c, res); c.restore();
    }
  }
}
export const ribbon = (c, res) => res ? stamp(c, `rainbow ${res}`, res, [0, -0.5, 1, 0.5], paint) : paint(c); // also painted ahead
function paint(c) { flat(c, box(0, -0.5, 1, 1, 0), CREAM); COLOURS.forEach((q, i) => flat(c, box(0, 0.44 - (i + 1) * 0.1467, 1, 0.1487, 0), q)); }
