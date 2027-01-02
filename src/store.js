// Everything the player owns, in this browser only.
import { BIKES, PAST, known, bikeById, PACE } from './bikes.js';
import { LOOKS } from './toys.js';
import { LEVELS, WORLDS, PIECES, DRAWN } from './levels.js';
import { FINDS, RIFT } from './rare.js';
const KEY = 'looping';
const fresh = () => ({ v: 1, pace: PACE, best: {}, bike: 'flitzer', design: {}, maps: [], last: 0, seen: [], tilt: 'normal', control: 'neigen', sound: true, motor: true, music: 'klassik', ghost: 'beste', far: 0, found: {}, rides: {}, fars: {}, waits: {}, lately: {}, trip: null, cup: null, cups: { n: 0, won: 0, form: [], plates: [] }, form: 0.85, open: [], neu: 1, top: { time: 0, worlds: 0, flips: 0, jump: 0, many: 0 }, total: { m: 0, s: 0, flips: 0 } });
// runs are kept as whole numbers: centimetres and hundredths of a radian, 15 a second
export const RATE = 15;
const whole = q => q.map(v => Math.round(v * 100));
export const pack = (run, from = [0, 0, 0]) => { let p = whole(from); return run.map(q => { const r = whole(q), d = r.map((v, i) => v - p[i]); p = r; return d.join(); }).join(';'); };
export const unpack = text => { const p = [0, 0, 0]; return text.split(';').map(s => { const d = s.split(','); return p.map((v, i) => (p[i] = v + +d[i]) / 100); }); };
// Much shorter, for the many runs of all vehicles: how much the step changed since the last one, mostly a single sign. "!" says that two more signs follow, " " three.
const SIGNS = Array.from({ length: 92 }, (_, i) => String.fromCharCode(i + 35)).filter(c => c !== '\\'), VALUE = Object.fromEntries(SIGNS.map((c, i) => [c, i]));
const sign = v => { const put = (n, k) => { let q = v + (91 ** k - 1) / 2, s = ''; for (let i = 0; i < k; i++) { s = SIGNS[q % 91] + s; q = Math.floor(q / 91); } return n + s; }; return Math.abs(v) <= 45 ? put('', 1) : Math.abs(v) <= 4140 ? put('!', 2) : put(' ', 3); };
export const tight = run => { let p = [0, 0, 0], d = [0, 0, 0]; return run.map(q => { const r = whole(q), e = r.map((v, i) => v - p[i]), s = e.map((v, i) => sign(v - d[i])).join(''); p = r; d = e; return s; }).join(''); };
export function loose(text) {
  const p = [0, 0, 0], d = [0, 0, 0], out = []; let n = 0;
  for (let i = 0; i < text.length;) { const k = text[i] === '!' ? 2 : text[i] === ' ' ? 3 : 1; if (k > 1) i++; let v = 0; for (let j = 0; j < k; j++) v = v * 91 + VALUE[text[i++]]; const a = n++ % 3; d[a] += v - (91 ** k - 1) / 2; p[a] += d[a]; if (a === 2) out.push(p.map(q => q / 100)); }
  return n % 3 || out.some(q => q.some(v => !Number.isFinite(v))) ? null : out; // null: damaged
}
export function at(run, t) { // place on a recorded run after t seconds
  const f = Math.max(0, t * RATE), i = Math.min(run.length - 1, Math.floor(f)), j = Math.min(run.length - 1, i + 1), k = Math.min(1, f - i);
  return run[i].map((v, n) => v + (run[j][n] - v) * k);
}

// For a few days everything rode 1.3 times as fast. The data carry the pace they were ridden at (none: 1), and times and rides from another one are turned into today's (PACE), once.
export const paced = (run, was) => Array.from({ length: Math.floor((run.length - 1) * was / PACE + 1e-6) + 1 }, (_, i) => at(run, i / RATE * PACE / was));
export const paceOf = d => d?.pace > 0.5 && d.pace < 2 ? d.pace : 1;
export function today(d) {
  if (!d || typeof d !== 'object' || d.pace === PACE) return d; const was = paceOf(d); if (was === PACE) return { ...d, pace: PACE }; const cut = v => was > PACE ? Math.ceil(v - 1e-6) : Math.floor(v + 1e-6), quick = t => t > 0 ? cut(t * was / PACE * 100) / 100 : t, each = (o, go) => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v === 'object' ? go(v) : v])) : o;
  const one = b => { const q = { ...b, t: quick(b.t) }; if (b.o > 0) q.o = quick(b.o); if (typeof b.run === 'string') try { q.run = pack(paced(unpack(b.run), was)); } catch { delete q.run; } return q; };
  return { ...d, pace: PACE, best: each(d.best, one), rides: each(d.rides, own => each(own, one)), maps: Array.isArray(d.maps) ? d.maps.map(m => m?.par > 0 ? { ...m, par: Math.max(2, (was > PACE ? Math.floor(m.par * was / PACE * 10 + 1e-6) : Math.ceil(m.par * was / PACE * 10 - 1e-6)) / 10) } : m) : d.maps };
}

// keeps what is usable and drops damaged parts, so that one bad entry never stops the game
export const goodMap = m => !!m?.id && !!m.name && m.world >= 0 && m.world < WORLDS.length && Array.isArray(m.pieces) && m.pieces.length <= 80 && m.pieces.every(p => Array.isArray(p) && PIECES.some(q => q[0] === p[0]) && [0, 1, 2].includes(p[1]) && (p[0] !== 'z' || DRAWN.test(p[2]))) && m.par > 0;
export const goodDesign = (q, bike) => !!LOOKS[bike]?.some(d => d.id === q);
export const goodFind = (n, id) => n > 0 && n < 1e6 && (id === RIFT || FINDS.some(f => f.id === id)); // how often it was seen
// best: the fastest time and the most stars of a track, whatever it was ridden with; that opens tracks and vehicles. rides, fars, waits: the same for each vehicle on its own: times and stars, the endless distance, the endless ride that waits
const WAIT = r => r?.seed >= 0 && r.x > 0 && r.x < 1e6 && r.far > 0 && r.far < 1e6 && [1, 2, 3, 4, 5].includes(r.lives) && r.flips >= 0 && r.worlds > 0 && r.before >= 0 && r.time >= 0 && r.jump >= 0, BIKE = known, TURNS = q => q && q.to > 0 && Array.isArray(q.at) && q.at.every(x => x > 0 && x < 1e6);
const RUN = /^(-?\d+,-?\d+,-?\d+(;|$))+$/;
const part = (o, fit) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k, v]) => fit(v, k)));
// This vehicle was made slower since: its stars stay, its best time begins anew, for nobody could reach the old one any more. That one is kept (o), but no longer shown.
export const renew = (bike, b) => { const k = (PAST[bike] || BIKES.find(q => q.id === bike))?.slower; return k && b.k !== k ? { ...b, t: 0, k, o: b.t || b.o } : b; };
// Vehicles now open more slowly, and the strong ones last (both wished for). Whatever was open by the old numbers (was) stays open, except those strong ones; so it is written down once
export const opened = d => { const stars = LEVELS.reduce((n, l) => n + (d?.best?.[l.id]?.s || 0), 0); return Array.isArray(d?.open) ? d.open.filter(BIKE) : BIKES.filter(b => b.was <= stars).map(b => b.id); };
function tidy(d) {
  d = today(d);
  if (d?.music === false) d.music = 'aus'; // it used to be only on or off
  const f = fresh(), q = {}; for (const k in f) q[k] = typeof d?.[k] === typeof f[k] && d[k] !== null ? d[k] : f[k];
  for (const l of LEVELS) { const b = l.rev && q.best?.[l.id]; if (b && b.v !== l.rev) q.best[l.id] = { ...b, t: 0, v: l.rev, run: undefined }; } // the track was rebuilt: the stars stay, the time begins anew
  q.best = part(q.best, b => b?.t >= 0 && b.s >= 0 && b.s <= 3 && BIKE(b.bike) && (b.run === undefined || /^[-\d,;]+$/.test(b.run)));
  q.rides = Object.fromEntries(Object.entries(part(q.rides, (v, k) => BIKE(k) && v && typeof v === 'object')).map(([k, own]) => [k, Object.fromEntries(Object.entries(part(own, b => b?.t >= 0 && b.s >= 0 && b.s <= 3)).map(([id, b]) => { const rev = LEVELS.find(l => l.id === id)?.rev; return [id, renew(k, rev && b.v !== rev ? { ...b, t: 0, v: rev } : b)]; }))]));
  q.fars = part(q.fars, (v, k) => BIKE(k) && v > 0 && v < 1e6); q.waits = part(q.waits, (v, k) => BIKE(k) && WAIT(v)); for (const r of Object.values(q.waits)) if (!(typeof r.run === 'string' && RUN.test(r.run))) r.run = '';
  for (const r of [...Object.values(q.waits), q.trip]) if (r?.turns && !TURNS(r.turns)) delete r.turns; // where the paintings ended
  if (!(q.form >= 0.6 && q.form <= 1)) q.form = 0.85; // how good the rival in Endlos rides
  q.lately = part(q.lately, (v, k) => BIKE(k) && Array.isArray(v) && v.length < 6 && v.every(m => m >= 0 && m < 1e6)); q.found = part(q.found, goodFind); q.design = part(q.design, goodDesign); q.maps = Array.isArray(q.maps) ? q.maps.filter(goodMap) : []; q.seen = Array.isArray(q.seen) ? q.seen : [];
  const have = LEVELS.reduce((n, l) => n + (q.best[l.id]?.s || 0), 0); q.open = opened({ best: q.best, open: d?.open }); if (!d?.open && have >= 25) later = true; // from 25 stars the Blitz was there
  if (!BIKE(q.bike)) q.bike = f.bike; if (!(q.last >= 0 && q.last < LEVELS.length)) q.last = 0; if (!(q.far >= 0 && q.far < 1e6)) q.far = 0;
  const g = q.trip; if (g && !(g.seed >= 0 && g.far > 0 && g.far < 1e6 && g.pace > 0 && g.ed > 0 && BIKE(g.bike) && typeof g.run === 'string' && RUN.test(g.run))) q.trip = null; // the endless track ridden last, with the ghost on it
  if (!d?.fars && (q.far > 0 || d?.ride)) { // saved by a version that did not yet tell the vehicles apart: the endless records belong to the one that was ridden last
    const last = q.trip?.bike || q.bike; if (q.far > 0) q.fars[last] = q.far; if (WAIT(d?.ride)) q.waits[q.bike] = { ...d.ride, run: typeof d.ride.run === 'string' && RUN.test(d.ride.run) ? d.ride.run : '' };
  }
  const mine = b => b.stars <= have || q.open.includes(b.id); for (const k in PAST) { const now = bikeById(k); if (q.waits[k] && !q.waits[now.id] && mine(now)) { q.waits[now.id] = q.waits[k]; delete q.waits[k]; } } // the endless ride of one that left the garage goes on with its successor, or waits for him
  q.bike = bikeById(q.bike).id; if (!mine(bikeById(q.bike))) q.bike = f.bike; // only now, the records above still belong to the one that was ridden
  if (d?.top?.worlds > 0 && d.top.many === undefined) q.top = { ...q.top, worlds: 0, many: q.top.worlds }; // the most worlds of a ride, from when each was only 350 m long: kept, but nobody could reach it any more, so the record begins anew
  for (const k of ['top', 'total']) q[k] = Object.fromEntries(Object.keys(f[k]).map(n => [n, q[k][n] >= 0 && q[k][n] < 1e9 ? q[k][n] : 0])); // records of the endless rides, and everything ever ridden
  for (const [k, all] of [['tilt', ['sanft', 'normal', 'stark']], ['control', ['neigen', 'knoepfe']], ['ghost', ['beste', 'sterne', 'aus']], ['music', ['klassik', 'modern', 'aus']]]) if (!all.includes(q[k])) q[k] = f[k];
  return q;
}
export let later = false; // true once: a strong vehicle was open and is not any more
export let anew = false; // true once, right after everything was set back to the beginning
// At the player's wish everything begins anew, once: stars, times, discoveries, vehicles. Own tracks and the settings stay, and the old game is laid aside as it was.
function begin(d, text) {
  if (!text || d.neu) return d; try { if (!localStorage.getItem(KEY + '-vorher')) localStorage.setItem(KEY + '-vorher', text); } catch { return d; } // no room for it: then nothing is thrown away either
  anew = true; const { v, maps, seen, tilt, control, sound, motor, music, ghost, pace } = d; return { v, maps, seen, tilt, control, sound, motor, music, ghost, pace, neu: 1 };
}
let data; try { const text = localStorage.getItem(KEY); data = tidy(begin(JSON.parse(text || '{}'), text)); } catch { /* private mode: play without saving */ data = tidy({}); }
export const store = data;
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
if (anew || later) save();
export const look = (id = data.bike) => ({ bike: id, design: data.design[id] });
