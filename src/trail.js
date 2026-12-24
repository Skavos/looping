// The ghost of the endless track: the way one came, without the falls. On the same track later it rides along.
// The way grows stretch by stretch. What was ridden before a fall counts only from the start of the stretch on which one begins again.
import { RATE, pack, unpack } from './store.js';

const MOST = 30 * 60 * RATE; // half an hour is kept, about 150 kB
export class Trail {
  constructor(text = '') { const all = text ? unpack(text) : []; this.text = text; this.n = all.length; this.end = all.length ? all[all.length - 1] : undefined; this.lost = null; this.begin(); }
  begin() { this.rec = []; this.mark = 0; } // a new attempt, from where the way ends
  add(q, time) { if (this.rec.length / RATE <= time) this.rec.push(q); }
  time(t) { return t + (this.n - this.mark) / RATE; } // how long the way took so far without the falls, t seconds into this attempt
  keep() { // this stretch is done
    const part = this.rec.slice(this.mark); this.mark = this.rec.length; if (!part.length) return;
    if (this.n < MOST) { this.text += (this.text && ';') + pack(part, this.end); this.end = part[part.length - 1]; } this.n += part.length;
  }
  fall() { this.lost = this.rec.slice(this.mark); } // this attempt is shown to the next one
}
// how many seconds the way is ahead of another one where it reaches x; null where the other never came
export const lead = (run, x, time) => { const i = run.findIndex(q => q[0] >= x); return i < 0 ? null : i / RATE - time; };
