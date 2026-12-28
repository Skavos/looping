// A race: five tracks from five paintings, drawn anew every time, each with a vehicle that is given. Three rivals ride the same vehicle; the places bring points, so one bad track does not lose everything.
// The rivals ride the recorded ride of the Flitzer or the Blitz, faster or slower. How fast follows the goals of the track and how the vehicle does there (pairs.js), a little also the last five races.
import { LEVELS } from './levels.js';
import { BIKES, bikeById, leadOf } from './bikes.js';
import { goalsOf } from './records.js';
import { PAIRS } from './pairs.js';
import { RATE } from './store.js';
import { dice } from './endless.js';

export const LEGS = 5, POINTS = [5, 3, 2, 1], NAMES = ['Direktorin', 'Maler', 'Wärter'], TO = ['der Direktorin', 'dem Maler', 'dem Wärter'];
const PACE = [0.5, 0.72, 0.95], WAVER = 0.5, FALLS = [0.6, 0.8, 1]; // from three stars (0) to two (1), how much that changes from track to track, and how often they fall where a practised rider always falls
const LONG = 26, HARD = [[0, 20], [5, 35], [15, 45], [25, 55], [35, 67]]; // no longer tracks (three stars, in seconds); how often a practised rider falls on the first track, on the second and so on
const add = l => l.reduce((a, b) => a + b, 0), cent = t => Math.round(t * 100) / 100, pairOf = (id, bike) => PAIRS[id]?.[bike];

// open: numbers of the tracks one may ride; bikes: ids of the vehicles in the garage; before: the race before this one, it shall not be the same again; last: points of the last races
export function draw(seed, open, bikes, before = null, last = []) {
  const D = dice(seed).next, pick = l => l[Math.floor(D() * l.length)], mix = l => l.map(q => [D(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), old = new Set(before?.legs.map(l => l.bike)), gone = new Set(before?.legs.map(l => l.id));
  const line = [...mix(bikes.filter(b => !old.has(b))), ...mix(bikes.filter(b => old.has(b)))], five = mix(Array.from({ length: LEGS }, (_, i) => line[i % line.length])), worlds = new Set(), used = new Set(), legs = [];
  const fits = (bike, i) => { const l = LEVELS[i]; return !used.has(l.id) && pairOf(l.id, bike) && goalsOf(bike, l.id)[0] <= LONG; }, off = (bike, i, [a, b]) => { const f = pairOf(LEVELS[i].id, bike)[0]; return f < a ? a - f : f > b ? f - b : 0; };
  five.forEach((bike, n) => { // as hard as it shall be here, from a painting that was not there yet and not from the last race, as far as that is possible
    if (!open.some(i => fits(bike, i))) bike = 'flitzer'; const all = open.filter(i => fits(bike, i)), rest = all.filter(i => !worlds.has(LEVELS[i].world)), fresh = rest.filter(i => !gone.has(LEVELS[i].id)), from = fresh.length ? fresh : rest.length ? rest : all, near = Math.min(...from.map(i => off(bike, i, HARD[n]))), i = pick(from.filter(i => off(bike, i, HARD[n]) <= near + 3));
    const l = LEVELS[i]; worlds.add(l.world); used.add(l.id); legs.push({ id: l.id, bike, ...l.rev && { v: l.rev } });
  });
  const skill = last.length ? Math.max(-1, Math.min(1, (add(last) / last.length - 13) / 6)) : 0; // from the points of the last races: whoever always wins meets quicker rivals, whoever always loses slower ones
  const field = NAMES.map((_, r) => legs.map(({ id, bike }) => { const [three, two, master] = goalsOf(bike, id), [falls, slow] = pairOf(id, bike), k = PACE[r] - skill * (skill < 0 ? 1.5 : 0.5) + (D() * 2 - 1) * WAVER, t = Math.max(master || 0, three + (two - three) * k) * slow / 100, fell = D() < falls / 100 * FALLS[r]; return fell ? [cent(t), +(0.2 + D() * 0.6).toFixed(2), cent(1.8 + D() * 1.4)] : [cent(t)]; })); // [seconds of the ride itself, where on it he falls, seconds that costs]
  return { seed, legs, field, mine: [], runs: [] };
}
export const again = c => ({ ...c, mine: [], runs: [], was: { mine: c.mine, runs: c.runs } }); // the same once more, against the last try
export const over = c => c.mine.length === LEGS;
export const timeOf = ([t, , lost = 0]) => cent(t + lost);
// who came in how on this track: [{ who: 0..2 or null for me, t }], the fastest first
export const orderOf = (c, n) => [{ who: null, t: c.mine[n] }, ...c.field.map((f, who) => ({ who, t: timeOf(f[n]) }))].sort((a, b) => a.t - b.t || (a.who === null ? -1 : b.who === null ? 1 : 0)); // level means the place is mine
// everybody's points after the tracks ridden so far, the most first; level: whoever needed less time in all
export function table(c) {
  const n = c.mine.length, all = [null, 0, 1, 2].map(who => ({ who, p: 0, t: 0 })); for (let i = 0; i < n; i++) orderOf(c, i).forEach((q, k) => { const a = all.find(z => z.who === q.who); a.p += POINTS[k]; a.t += q.t; }); return all.sort((a, b) => b.p - a.p || a.t - b.t || (a.who === null ? -1 : 1));
}
export const placeIn = l => l.findIndex(q => q.who === null) + 1;
export const goodRace = c => !!c && Array.isArray(c.legs) && c.legs.length === LEGS && c.legs.every(l => LEVELS.some(q => q.id === l?.id && q.rev === l.v) && BIKES.some(b => b.id === l.bike)) && Array.isArray(c.field) && c.field.length === 3 && c.field.every(f => Array.isArray(f) && f.length === LEGS && f.every(t => Array.isArray(t) && t[0] > 0 && t.every(v => v >= 0 && v < 1e4))) && good(c) && (!c.was || good(c.was));
const good = c => Array.isArray(c.mine) && c.mine.length <= LEGS && c.mine.every(t => t > 0 && t < 1e4) && Array.isArray(c.runs) && c.runs.every(r => typeof r === 'string');

// A rival on the track. run: the recorded ride of the Flitzer or the Blitz, t: how long that took, plan: [seconds, where he falls, seconds that costs]
export class Rival {
  constructor(run, t, [ride, spot = 2, lost = 0]) { this.run = run; this.k = t / ride; this.ride = ride; this.spot = spot * ride; this.lost = lost; this.i = 0; }
  at(clock) { // where he is on the recorded ride, in its seconds; null while he lies there, and once he has arrived
    if (clock >= this.spot && clock < this.spot + this.lost) return null; const t = (clock < this.spot ? clock : clock - this.lost) * this.k; return t * RATE < this.run.length ? t : null;
  }
  passed(x, y, back = false) { // when he came by here; back: one was set back, so it lies somewhere behind
    const { run, i } = this, from = back ? 0 : Math.max(0, i - 6), to = Math.min(run.length - 1, back ? i : i + 45); let best = i, d = Infinity;
    for (let j = from; j <= to; j++) { const q = (run[j][0] - x) ** 2 + (run[j][1] - y) ** 2; if (q < d) { d = q; best = j; } }
    if (d < 64 || back) this.i = best; const t = this.i / RATE / this.k; return t < this.spot ? t : t + this.lost;
  }
}
// The recorded ride belongs to another vehicle: this lifts its middle to where that of the one shown here lies above the line
export const liftOf = bike => { const a = bikeById(bike), b = bikeById(leadOf(bike)); return a.r - a.ay - (b.r - b.ay); };
