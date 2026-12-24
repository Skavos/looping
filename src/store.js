// Everything the player owns, in this browser only.
import { BIKES } from './bikes.js';
import { LOOKS } from './toys.js';
import { LEVELS, WORLDS, PIECES, DRAWN } from './levels.js';
import { FINDS, RIFT } from './rare.js';
const KEY = 'looping';
const fresh = () => ({ v: 1, best: {}, bike: 'flitzer', design: {}, maps: [], last: 0, seen: [], tilt: 'normal', control: 'neigen', sound: true, motor: true, music: 'klassik', ghost: 'beste', far: 0, found: {}, ride: null, trip: null, top: { time: 0, worlds: 0, flips: 0, jump: 0 }, total: { m: 0, s: 0, flips: 0 } });
// keeps what is usable and drops damaged parts, so that one bad entry never stops the game
export const goodMap = m => !!m?.id && !!m.name && m.world >= 0 && m.world < WORLDS.length && Array.isArray(m.pieces) && m.pieces.length <= 80 && m.pieces.every(p => Array.isArray(p) && PIECES.some(q => q[0] === p[0]) && [0, 1, 2].includes(p[1]) && (p[0] !== 'z' || DRAWN.test(p[2]))) && m.par > 0;
export const goodDesign = (q, bike) => !!LOOKS[bike]?.some(d => d.id === q);
export const goodFind = (n, id) => n > 0 && n < 1e6 && (id === RIFT || FINDS.some(f => f.id === id)); // how often it was seen
const RUN = /^(-?\d+,-?\d+,-?\d+(;|$))+$/;
const part = (o, fit) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k, v]) => fit(v, k)));
function tidy(d) {
  if (d?.music === false) d.music = 'aus'; // it used to be only on or off
  const f = fresh(), q = {}; for (const k in f) q[k] = typeof d?.[k] === typeof f[k] && d[k] !== null ? d[k] : f[k];
  for (const l of LEVELS) { const b = l.rev && q.best?.[l.id]; if (b && b.v !== l.rev) q.best[l.id] = { ...b, t: 0, v: l.rev, run: undefined }; } // the track was rebuilt: the stars stay, the time begins anew
  q.best = part(q.best, b => b?.t >= 0 && b.s >= 0 && b.s <= 3 && BIKES.some(x => x.id === b.bike) && (b.run === undefined || /^[-\d,;]+$/.test(b.run)));
  q.found = part(q.found, goodFind); q.design = part(q.design, goodDesign); q.maps = Array.isArray(q.maps) ? q.maps.filter(goodMap) : []; q.seen = Array.isArray(q.seen) ? q.seen : [];
  if (!BIKES.some(b => b.id === q.bike)) q.bike = f.bike; if (!(q.last >= 0 && q.last < LEVELS.length)) q.last = 0; if (!(q.far >= 0 && q.far < 1e6)) q.far = 0;
  const r = q.ride; if (r && !(r.seed >= 0 && r.x > 0 && r.x < 1e6 && r.far > 0 && r.far < 1e6 && [1, 2, 3, 4, 5].includes(r.lives) && r.flips >= 0 && r.worlds > 0 && r.before >= 0 && r.time >= 0 && r.jump >= 0)) q.ride = null; // the endless ride that waits
  if (q.ride && !(typeof q.ride.run === 'string' && RUN.test(q.ride.run))) q.ride.run = '';
  const g = q.trip; if (g && !(g.seed >= 0 && g.far > 0 && g.far < 1e6 && g.pace > 0 && g.ed > 0 && BIKES.some(b => b.id === g.bike) && typeof g.run === 'string' && RUN.test(g.run))) q.trip = null; // the endless track ridden last, with the ghost on it
  for (const k of ['top', 'total']) q[k] = Object.fromEntries(Object.keys(f[k]).map(n => [n, q[k][n] >= 0 && q[k][n] < 1e9 ? q[k][n] : 0])); // records of the endless rides, and everything ever ridden
  for (const [k, all] of [['tilt', ['sanft', 'normal', 'stark']], ['control', ['neigen', 'knoepfe']], ['ghost', ['beste', 'sterne', 'aus']], ['music', ['klassik', 'modern', 'aus']]]) if (!all.includes(q[k])) q[k] = f[k];
  return q;
}
let data = fresh();
try { data = tidy(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private mode: play without saving */ }
export const store = data;
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
export const look = (id = data.bike) => ({ bike: id, design: data.design[id] });

// runs are kept as whole numbers: centimetres and hundredths of a radian, 15 a second
export const RATE = 15;
const whole = q => q.map(v => Math.round(v * 100));
export const pack = (run, from = [0, 0, 0]) => { let p = whole(from); return run.map(q => { const r = whole(q), d = r.map((v, i) => v - p[i]); p = r; return d.join(); }).join(';'); };
export const unpack = text => { const p = [0, 0, 0]; return text.split(';').map(s => { const d = s.split(','); return p.map((v, i) => (p[i] = v + +d[i]) / 100); }); };
export function at(run, t) { // place on a recorded run after t seconds
  const f = Math.max(0, t * RATE), i = Math.min(run.length - 1, Math.floor(f)), j = Math.min(run.length - 1, i + 1), k = Math.min(1, f - i);
  return run[i].map((v, n) => v + (run[j][n] - v) * k);
}
