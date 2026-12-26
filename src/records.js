// What each vehicle has reached on each track, what it has to reach there, and whom it rides against.
import { LEVELS } from './levels.js';
import { TIMES } from './times.js';
import { BIKES } from './bikes.js';
import { GOALS } from './goals.js';
import { RUNS } from './runs.js';
import { store, save, unpack, tight, loose } from './store.js';

// ---------- goals: [three stars, two stars] ----------
const DRAWN = new Set(LEVELS.slice(80).map(l => l.id)), r1 = v => Math.round(v * 10) / 10; // the drawn worlds are hard enough by themselves
export const threeOf = (t, id) => r1(DRAWN.has(id) ? t * 1.18 + 0.5 : t * 1.04 + 0.1); // from the ride of the test rider
export const twoOf = (three, id) => r1(DRAWN.has(id) ? (three - 0.5) / 1.18 * 1.6 + 1.5 : (three - 0.1) / 1.04 * 1.24 + 0.7);
export const goalsOf = (bike, id) => { const three = GOALS[bike]?.[id]; return three ? [three, twoOf(three, id)] : TIMES[id]; }; // the Flitzer has its own, and whoever does not manage a track by himself gets those as well
export const starsFor = (t, par) => par ? 1 + (t <= par[1] + 1e-6) + (t <= par[0] + 1e-6) : 0;
// The place among all vehicles: how many of the others would be faster here, each measured by its own time for three stars. null as long as nobody is beaten, being the last is nothing to be told.
export function rankOf(bike, id, t) {
  if (!(t > 0) || !TIMES[id]) return null; const all = BIKES.filter(b => b.id !== bike && (b.id === 'flitzer' || GOALS[b.id]?.[id])).map(b => ({ bike: b.id, t: goalsOf(b.id, id)[0] })), ahead = all.filter(q => q.t < t - 1e-6).sort((a, b) => b.t - a.t);
  return ahead.length < all.length ? { p: ahead.length + 1, of: all.length + 1, next: ahead[0] ? { bike: ahead[0].bike, gap: t - ahead[0].t } : null } : null;
}

// ---------- what was ridden ----------
export const bestOf = (bike, id) => store.rides[bike]?.[id];
export const starsWith = (bike, list = LEVELS) => list.reduce((n, l) => n + (bestOf(bike, l.id)?.s || 0), 0);
// the recorded rides of each vehicle lie in a place of their own: they are long, and the rest is saved often
const KEY = 'looping-fahrten-', runs = {};
const runsOf = bike => { if (!runs[bike]) { let q; try { q = JSON.parse(localStorage.getItem(KEY + bike)); } catch { /* damaged or not allowed */ } runs[bike] = q && typeof q === 'object' && !Array.isArray(q) ? q : {}; } return runs[bike]; };
const keepRuns = bike => { try { localStorage.setItem(KEY + bike, JSON.stringify(runsOf(bike))); return true; } catch { return false; } };
export const runOf = (bike, id) => { const q = bestOf(bike, id)?.t > 0 && runsOf(bike)[id]; return typeof q === 'string' ? loose(q) : null; };
// a ride is over; returns what was best before with this vehicle
export function enter(bike, id, t, s, run, v) {
  const mine = store.rides[bike] ||= {}, old = mine[id], all = store.best[id], first = !old?.t || t < old.t;
  mine[id] = { t: first ? t : old.t, s: Math.max(s, old?.s || 0), v }; if (first && run) { runsOf(bike)[id] = tight(run); keepRuns(bike); }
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

// ---------- whom one rides against: the ride of the test rider with the same vehicle ----------
const files = {};
export const fetchRival = bike => bike === 'flitzer' ? Promise.resolve(RUNS) : files[bike]?.then ? files[bike] : files[bike] ? Promise.resolve(files[bike]) : files[bike] = fetch(`geister/${bike}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(q => files[bike] = q).catch(() => { delete files[bike]; return null; });
export function rivalOf(bike, id) { // null: not there yet
  if (bike !== 'flitzer' && GOALS[bike]?.[id]) { const f = files[bike], q = f && !f.then && f[id], run = q && loose(q[1]); return run ? { run, bike, t: q[0] } : null; }
  return RUNS[id] ? { run: loose(RUNS[id][1]), bike: 'flitzer', t: RUNS[id][0] } : null;
}
