// A race: five tracks from five paintings, drawn anew every time. On each one picks one of two vehicles and has three tries, the best time counts. Three rivals ride the same vehicle; the places bring points, in the finale twice as many.
// The rivals ride the recorded ride of the Flitzer or the Blitz, faster or slower. How fast follows the goals of the track and how the vehicle does there (pairs.js), a little also the last five races.
import { LEVELS, WORLDS } from './levels.js';
import { BIKES, PAST, bikeById, leadOf } from './bikes.js';
import { goalsOf } from './records.js';
import { PAIRS } from './pairs.js';
import { RATE } from './store.js';
import { dice } from './endless.js';

export const LEGS = 5, TRIES = 3, POINTS = [5, 3, 2, 1], NAMES = ['Direktorin', 'Maler', 'Wärter'], TO = ['der Direktorin', 'dem Maler', 'dem Wärter'];
export const worth = (n, k) => POINTS[k] * (n === LEGS - 1 ? 2 : 1), MOST = POINTS[0] * (LEGS + 1); // points for place k on track n
// Each has a character. pace: from three stars (0) to two (1); waver: how much that changes from track to track; risk: how often he falls on all three tries, at any rate and where a practised rider always falls
const WHO = [{ pace: 0.1, waver: 0.3, risk: [0.14, 0.5] }, { pace: 0.32, waver: 0.85, risk: [0.03, 0.3] }, { pace: 0.32, waver: 0.2, risk: [0, 0.05] }];
const LONG = 26, HARD = [[0, 20], [5, 35], [15, 45], [25, 55], [35, 67]]; // no longer tracks (three stars, in seconds); how often a practised rider falls on the first track, on the second and so on
const add = l => l.reduce((a, b) => a + b, 0), cent = t => Math.round(t * 100) / 100, pairOf = (id, bike) => PAIRS[id]?.[bike];

// Two vehicles for each track, always of the same class, so that it is not the engine that decides. With ten in the garage none is offered twice, with five or more each can be ridden once
const like = a => b => b !== a && leadOf(b) === leadOf(a);
function offers(line, legs = LEGS) {
  const many = line.length, two = [], pool = [...line];
  if (legs === LEGS && many < 10) return Array.from({ length: LEGS }, (_, i) => { const a = line[i % many], b = line[(i + (many > 5 ? 5 : 1)) % many]; return like(a)(b) ? [a, b] : [a]; });
  while (two.length < legs && pool.length) { const a = pool.shift(), j = pool.findIndex(like(a)); if (j >= 0) two.push([a, pool.splice(j, 1)[0]]); }
  while (two.length < legs) two.push([line[two.length]]); return two;
}
// open: numbers of the tracks one may ride; bikes: ids of the vehicles in the garage; before: the race before this one, it shall not be the same again; last: share of all points in the last races; hung: ids of the paintings that have a plaque already, the finale rather goes where there is none
export function draw(seed, open, bikes, before = null, last = [], hung = []) {
  const D = dice(seed).next, pick = l => l[Math.floor(D() * l.length)], mix = l => l.map(q => [D(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), old = new Set(before?.rode), gone = new Set(before?.legs.map(l => l.id));
  const line = [...mix(bikes.filter(b => !old.has(b))), ...mix(bikes.filter(b => old.has(b)))], worlds = new Set(), used = new Set(), legs = [], bare = i => !hung.includes(WORLDS[LEVELS[i].world].id);
  const fits = (all, i) => { const l = LEVELS[i]; return !used.has(l.id) && all.every(b => pairOf(l.id, b) && goalsOf(b, l.id)[0] <= LONG); }, off = (all, i, [a, b]) => { const f = add(all.map(q => pairOf(LEVELS[i].id, q)[0])) / all.length; return f < a ? a - f : f > b ? f - b : 0; };
  // The finale is drawn first. With enough vehicles it gets two that can ride there: some paintings are only for a few
  const goal = () => { if (line.length >= 10) for (const w of mix([...new Set(open.filter(bare).map(i => LEVELS[i].world))])) { const all = open.filter(i => LEVELS[i].world === w && !gone.has(LEVELS[i].id)).flatMap(i => { const can = line.filter(b => fits([b], i)), a = can.find(a => can.some(like(a))); return a ? [[i, [a, can.find(like(a))]]] : []; }).sort((a, b) => off(a[1], a[0], HARD[LEGS - 1]) - off(b[1], b[0], HARD[LEGS - 1])); if (all.length) return all[0]; } return null; };
  const end = goal(), all5 = end ? [...mix(offers(line.filter(b => !end[1].includes(b)), LEGS - 1)), end[1]] : mix(offers(line));
  [LEGS - 1, 0, 1, 2, 3].forEach(n => { const offer = all5[n]; // as hard as it shall be here, from a painting that was not there yet and not from the last race, as far as that is possible
    const two = [offer, offer.slice(0, 1), ['flitzer']].find(q => open.some(i => fits(q, i))), all = open.filter(i => fits(two, i)), rest = all.filter(i => !worlds.has(LEVELS[i].world)), fresh = rest.filter(i => !gone.has(LEVELS[i].id)), from = fresh.length ? fresh : rest.length ? rest : all, free = n === LEGS - 1 ? from.filter(bare) : [], among = free.length ? free : from, near = Math.min(...among.map(i => off(two, i, HARD[n]))), i = n === LEGS - 1 && end ? end[0] : pick(among.filter(i => off(two, i, HARD[n]) <= near + 3));
    const l = LEVELS[i]; worlds.add(l.world); used.add(l.id); legs[n] = { id: l.id, bikes: two, ...l.rev && { v: l.rev } };
  });
  const skill = last.length ? Math.max(-1, Math.min(1, (add(last) / last.length - 0.52) / 0.24)) : 0; // whoever always wins meets quicker rivals, whoever always loses slower ones
  const field = WHO.map(({ pace, waver, risk }) => legs.map(({ id, bikes }) => { const luck = (D() * 2 - 1) * waver, bad = D(), spot = +(0.25 + D() * 0.6).toFixed(2); return bikes.map(bike => { // the same luck, whichever vehicle is picked
    const [three, two, master] = goalsOf(bike, id), [falls, slow] = pairOf(id, bike), k = pace - skill * (skill < 0 ? 1.2 : 0.4) + luck, t = cent(Math.max(master || 0, three + (two - three) * k) * slow / 100); return bad < risk[0] + falls / 100 * risk[1] ? [t, spot] : [t]; }); }));  // [seconds of the ride, where on it he falls: then he has no time here]
  return { seed, legs, field, mine: [], rode: [], runs: [], now: null };
}
export const again = c => ({ ...c, mine: [], rode: [], runs: [], now: null, was: { mine: c.mine, rode: c.rode, runs: c.runs } }); // the same once more, against the last try
export const over = c => c.mine.length === LEGS;
export const free = (c, bike) => !c.rode.includes(bike) || c.legs[c.mine.length].bikes.every(b => c.rode.includes(b)); // each vehicle once in a race, unless the garage is too small for that
// The track one is on. now: { bike, used: tries so far, t: the best time of them (0: none yet), run: that ride }
export const choose = (c, bike) => { c.now = { bike, used: 0, t: 0, run: '' }; };
export function tried(c, t = 0, run = '') { // a try is over, t = 0 after a fall; the third one ends the track. True: it was the best so far
  const q = c.now, best = t > 0 && (!q.t || t < q.t); q.used++; if (best) { q.t = t; q.run = run; } if (q.used >= TRIES) count(c); return best;
}
export function count(c) { const { bike, t, run } = c.now; c.mine.push(t); c.rode.push(bike); c.runs.push(run); c.now = null; }
export const soFar = c => c.now?.t ? { ...c, mine: [...c.mine, c.now.t], rode: [...c.rode, c.now.bike] } : c; // as if one went on now
export const plansOf = (c, n, bike) => c.field.map(f => f[n][Math.max(0, c.legs[n].bikes.indexOf(bike))]);
// who came in how on this track: [{ who: 0..2 or null for me, t: 0 without a time }], the fastest first, then whoever fell, the furthest first. Three falls of mine are always the last place
export const orderOf = (c, n) => [{ who: null, t: c.mine[n], far: -1 }, ...plansOf(c, n, c.rode[n]).map(([t, spot], who) => ({ who, t: spot ? 0 : t, far: spot || 0 }))].sort((a, b) => (a.t ? 0 : 1) - (b.t ? 0 : 1) || (a.t ? a.t - b.t : b.far - a.far) || (a.who === null ? -1 : b.who === null ? 1 : 0)); // level means the place is mine
// everybody's points after the tracks ridden so far, the most first; level: whoever did better on the last track, so in the end in the finale
export function table(c) {
  const n = c.mine.length, all = [null, 0, 1, 2].map(who => ({ who, p: 0, k: 0 })); for (let i = 0; i < n; i++) orderOf(c, i).forEach((q, k) => { const a = all.find(z => z.who === q.who); a.p += worth(i, k); a.k = k; }); return all.sort((a, b) => b.p - a.p || a.k - b.k || (a.who === null ? -1 : 1));
}
export const placeIn = l => l.findIndex(q => q.who === null) + 1;

const time = t => t >= 0 && t < 1e4, plan = p => Array.isArray(p) && p[0] > 0 && p.every(time);
const good = c => Array.isArray(c.mine) && c.mine.length <= LEGS && c.mine.every(time) && [c.rode, c.runs].every(l => Array.isArray(l) && l.every(q => typeof q === 'string')) && c.rode.length === c.mine.length;
export const goodRace = c => !!c && Array.isArray(c.legs) && c.legs.length === LEGS && c.legs.every(l => LEVELS.some(q => q.id === l?.id && q.rev === l.v) && Array.isArray(l.bikes) && l.bikes.length && l.bikes.every(b => BIKES.some(q => q.id === b)))
  && Array.isArray(c.field) && c.field.length === 3 && c.field.every(f => Array.isArray(f) && f.length === LEGS && f.every((l, n) => Array.isArray(l) && l.length === c.legs[n].bikes.length && l.every(plan))) && good(c) && (!c.was || good(c.was)) && (!c.now || !over(c) && c.legs[c.mine.length].bikes.includes(c.now.bike) && c.now.used >= 0 && c.now.used < TRIES && time(c.now.t) && typeof c.now.run === 'string');
// A race that waits with a vehicle that left the garage since goes on with its successor
function swapped(c) {
  if (!c?.legs?.some?.(l => l?.bikes?.some?.(b => PAST[b]))) return c; const now = b => bikeById(b).id, two = l => l.bikes.map(now), keep = l => two(l).map((b, i, all) => all.indexOf(b) === i);
  return { ...c, legs: c.legs.map(l => ({ ...l, bikes: two(l).filter((b, i) => keep(l)[i]) })), field: c.field?.map(f => f.map((q, n) => q.filter((_, i) => keep(c.legs[n])[i]))), rode: c.rode?.map(now), ...c.now && { now: { ...c.now, bike: now(c.now.bike) } }, ...c.was && { was: { ...c.was, rode: c.was.rode?.map(now) } } };
}
// The first races gave one vehicle and let the clock run on after a fall: one that still waits goes on by the new rules
export function newer(c) {
  c = swapped(c);
  try { if (!c?.legs?.[0]?.bike) return c; const rode = q => ({ mine: q.mine, runs: q.runs, rode: c.legs.slice(0, q.mine.length).map(l => l.bike) }); return { seed: c.seed, legs: c.legs.map(({ bike, ...l }) => ({ ...l, bikes: [bike] })), field: c.field.map(f => f.map(([t, , lost = 0]) => [[cent(t + lost)]])), ...rode(c), now: null, ...c.was && { was: rode(c.was) } }; } catch { return null; }
}

// A rival on the track. run: the recorded ride of the Flitzer or the Blitz, t: how long that took, plan: [seconds, where he falls]
export class Rival {
  constructor(run, t, [ride, spot]) { this.run = run; this.k = t / ride; this.ends = spot ? spot * ride : Infinity; this.i = 0; }
  at(clock) { const t = clock * this.k; return clock < this.ends && t * RATE < this.run.length ? t : null; } // where he is on the recorded ride, in its seconds; null once he has fallen or arrived
  passed(x, y) { // when he came by here; never, if he fell before
    const { run, i } = this, to = Math.min(run.length - 1, i + 45); let best = i, d = Infinity;
    for (let j = Math.max(0, i - 6); j <= to; j++) { const q = (run[j][0] - x) ** 2 + (run[j][1] - y) ** 2; if (q < d) { d = q; best = j; } }
    if (d < 64) this.i = best; const t = this.i / RATE / this.k; return t < this.ends ? t : Infinity;
  }
}
// The recorded ride belongs to another vehicle: this lifts its middle to where that of the one shown here lies above the line
export const liftOf = bike => { const a = bikeById(bike), b = bikeById(leadOf(bike)); return a.r - a.ay - (b.r - b.ay); };
