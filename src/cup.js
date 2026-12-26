// The Grand Prix: the five tracks of a painting in one go against three other vehicles. The times add up, the places are given at the end.
// Whoever rides along was really ridden (public/geister). Each is the kind of vehicle that would take about as long as the player's own; its pace is set so that the best comes close to
// three stars on every track, the last to two. So it is about as hard with every vehicle, and the same three wait each time.
import { LEVELS } from './levels.js';
import { BIKES } from './bikes.js';
import { GOALS } from './goals.js';
import { goalsOf } from './records.js';
import { RATE } from './store.js';

const PACE = [0.1, 0.5, 1], WAVER = 0.05, NEAR = 7; // from three stars (0) to two (1); how much a single track goes better or worse; from how many of the most similar the three are drawn
export const tracksOf = world => LEVELS.filter(l => l.world === world);
const dice = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; const q = Math.imul(h ^ (h >>> 13), 3266489909); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; }; };
const add = list => list.reduce((a, b) => a + b, 0), cent = t => Math.round(t * 100) / 100;

export function fieldOf(world, bike) { // the three rivals: { bike, times: one per track }
  const own = tracksOf(world), par = own.map(l => goalsOf(bike, l.id)), mine = add(par.map(p => p[0])), next = dice(`${own[0].id} ${bike}`), draw = list => list.splice(Math.floor(next() * list.length), 1)[0];
  const pace = id => add(own.map(l => goalsOf(id, l.id)[0])), like = BIKES.filter(b => b.id !== bike && (b.id === 'flitzer' || own.every(l => GOALS[b.id]?.[l.id]))).map(b => ({ id: b.id, off: Math.abs(Math.log(pace(b.id) / mine)) })).sort((a, b) => a.off - b.off).slice(0, NEAR);
  return PACE.map(k => { const even = par.map(([three, two]) => three + (two - three) * k), own = even.map(t => t * (1 + (next() * 2 - 1) * WAVER)), right = add(even) / add(own); return { bike: draw(like).id, times: own.map(t => cent(t * right)) }; }); // one track better, another worse, all in all what was meant
}
// mine: my times so far. Everybody after so many tracks, the fastest first
export function standing(field, mine) {
  const n = mine.length, all = [{ me: true, t: cent(add(mine)) }, ...field.map(f => ({ bike: f.bike, t: cent(add(f.times.slice(0, n))) }))];
  return all.sort((a, b) => a.t - b.t || (a.me ? -1 : b.me ? 1 : 0)); // level means the place goes to the player
}
export const placeIn = table => table.findIndex(q => q.me) + 1;

// where on his ride a rival was closest to this place; that says how far one is ahead or behind, on any track, also backward and in circles
export class Shadow {
  constructor(run, k) { this.run = run; this.k = k; this.i = 0; } // k: how much faster than recorded it is ridden
  passed(x, y, lost = false) { // when he came by here, in seconds; lost: one was set back, so it lies somewhere behind
    const { run, i } = this, from = lost ? 0 : Math.max(0, i - 6), to = Math.min(run.length - 1, lost ? i : i + 45); let best = i, d = Infinity;
    for (let j = from; j <= to; j++) { const q = (run[j][0] - x) ** 2 + (run[j][1] - y) ** 2; if (q < d) { d = q; best = j; } }
    if (d < 64 || lost) this.i = best; return this.i / RATE / this.k;
  }
}
