// What each vehicle has reached on each track, what it has to reach there, and whom it rides against.
import { LEVELS } from './levels.js';
import { TIMES } from './times.js';
import { GOALS } from './goals.js';
import { RUNS } from './runs.js';
import { store, save, unpack, tight, loose, paced, paceOf, RATE } from './store.js';
import { bikeById, classOf, leadOf, LEADS, PACE } from './bikes.js';

// ---------- goals: [three stars, two stars, master] ----------
// The master time is what the test rider himself can do, a little rounded up. It shows only once three stars are there, and brings golden ones
export const goalsOf = (bike, id) => GOALS[leadOf(bike)]?.[id] || TIMES[id]; // one goal for 100 PS and one for 300, both measured by how a person rides (tools/fair.mjs)
export const starsFor = (t, par) => par ? 1 + (t <= par[1] + 1e-6) + (t <= par[0] + 1e-6) : 0;
export const golden = (b, par) => !!b?.m || b?.t > 0 && par?.[2] > 0 && b.t <= par[2] + 1e-6;

// ---------- what was ridden ----------
// It is kept for each vehicle and counts for its whole class: the fastest time in it, the most stars in it. by: who rode that time.
export const bestOf = (bike, id) => { let r = null; for (const by of classOf(bike)) { const q = store.rides[by]?.[id]; if (!q) continue; const quick = q.t > 0 && (!r?.t || q.t < r.t); r = { ...(quick || !r ? q : r), s: Math.max(q.s || 0, r?.s || 0), m: !!(q.m || r?.m), by: quick || !r ? by : r.by }; } return r; };
export const farOf = bike => Math.max(0, ...classOf(bike).map(b => store.fars[b] || 0)); // the same in Endlos
// Endlos adapts a little: the mean of the last five rides decides how much further on it feels from the start (in parts of 350 m, three at most). It is the mean and not the best, so it gets easier again too
export const headStart = bike => Math.min(3, Math.round((store.lately[leadOf(bike)] || []).reduce((a, m) => a + m, 0) / 5 / 200) / 10);
export const cameTo = (bike, m) => { const k = leadOf(bike); store.lately[k] = [...store.lately[k] || [], m].slice(-5); };
export const sum = () => LEVELS.reduce((n, l) => n + (store.best[l.id]?.s || 0), 0); // the best stars of every track, whatever it was ridden with: they open the vehicles
export const goldenOn = () => LEVELS.filter(l => LEADS.some(b => golden(bestOf(b, l.id), goalsOf(b, l.id)))).length; // how many tracks have golden stars, in either class
export const has = b => sum() >= b.stars || store.open.includes(b.id);
export const starsWith = (bike, list = LEVELS) => list.reduce((n, l) => n + (bestOf(bike, l.id)?.s || 0), 0);
// the recorded rides of each vehicle lie in a place of their own: they are long, and the rest is saved often
const KEY = 'looping-fahrten-', runs = {};
const runsOf = bike => { if (!runs[bike]) { let q; try { q = JSON.parse(localStorage.getItem(KEY + bike)); } catch { /* damaged or not allowed */ } q = q && typeof q === 'object' && !Array.isArray(q) ? q : {}; const was = paceOf(q); if (was !== PACE) for (const id in q) { const r = typeof q[id] === 'string' && loose(q[id]); if (r?.length) q[id] = tight(paced(r, was)); else delete q[id]; } q.pace = PACE; runs[bike] = q; } return runs[bike]; }; // pace: see today() in store.js
const keepRuns = bike => { try { localStorage.setItem(KEY + bike, JSON.stringify(runsOf(bike))); return true; } catch { return false; } };
export const runOf = (bike, id) => { const b = bestOf(bike, id), q = b?.t > 0 && runsOf(b.by)[id], run = typeof q === 'string' && loose(q); return run && Math.abs(run.length / RATE - b.t) < 2 ? { run, bike: b.by } : null; }; // a ride from before everything began anew does not fit the time
// a ride is over; returns what was best before in this class
export function enter(bike, id, t, s, run, v) {
  const old = bestOf(bike, id), mine = store.rides[bike] ||= {}, own = mine[id], all = store.best[id], first = !own?.t || t < own.t;
  mine[id] = { t: first ? t : own.t, s: Math.max(s, own?.s || 0), v, k: bikeById(bike).slower, o: own?.o }; if (own?.m || golden({ t }, goalsOf(bike, id))) mine[id].m = 1; if (first && run) { runsOf(bike)[id] = tight(run); keepRuns(bike); }
  store.best[id] = !all?.t || t < all.t ? { t, s: Math.max(s, all?.s || 0), bike, v } : { ...all, s: Math.max(s, all.s) };
  return old;
}
export function forgetRides(id) { // the track was changed
  const had = !!store.best[id]; delete store.best[id]; for (const bike in store.rides) { if (!store.rides[bike][id]) continue; delete store.rides[bike][id]; delete runsOf(bike)[id]; keepRuns(bike); } return had;
}
// Saved by a version that kept one best time per track, with the ride in it: it becomes the best of the vehicle it was ridden with. Its stars there are what that vehicle needs today, the stars of the track stay.
export const starsOnce = (bike, id, t, s) => bike === 'flitzer' || !TIMES[id] ? s : t > 0 ? starsFor(t, goalsOf(bike, id)) : Math.min(1, s); // without a time (the track was rebuilt) it is only certain that he arrived
export function settle() {
  const touched = new Set(); let news = false;
  for (const [id, b] of Object.entries(store.best)) {
    const mine = store.rides[b.bike] ||= {}; if (b.s > 0 && !mine[id]) { mine[id] = { t: b.t, s: starsOnce(b.bike, id, b.t, b.s), v: b.v }; news = true; }
    if (b.run && b.t > 0 && mine[id]?.t === b.t) { const all = runsOf(b.bike); if (!all[id]) try { all[id] = tight(unpack(b.run)); } catch { /* damaged */ } touched.add(b.bike); }
  }
  const safe = new Set([...touched].filter(keepRuns)); for (const b of Object.values(store.best)) if (b.run !== undefined && (safe.has(b.bike) || !(b.t > 0))) { delete b.run; news = true; } // only what lies safely in its new place leaves the old one
  if (news) save();
}

// ---------- whom one rides against: the ride of the test rider with the Flitzer, or with the Blitz for whoever has more than 100 PS ----------
const files = {};
export const fetchRival = (id, bike = leadOf(id)) => bike === 'flitzer' ? Promise.resolve(RUNS) : files[bike]?.then ? files[bike] : files[bike] ? Promise.resolve(files[bike]) : files[bike] = fetch(`geister/${bike}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(q => files[bike] = q).catch(() => { delete files[bike]; return null; });
export function rivalOf(mine, id) { // null: not there yet
  const bike = leadOf(mine);
  if (bike !== 'flitzer' && GOALS[bike]?.[id]) { const f = files[bike], q = f && !f.then && f[id], run = q && loose(q[1]); return run ? { run, bike, t: q[0] } : null; }
  return RUNS[id] ? { run: loose(RUNS[id][1]), bike: 'flitzer', t: RUNS[id][0] } : null;
}
