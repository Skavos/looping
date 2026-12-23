// Everything the player owns, in this browser only.
import { BIKES, COLORS, PATTERNS } from './bikes.js';
const KEY = 'looping';
const fresh = () => ({ v: 1, best: {}, bike: 'flitzer', paint: {}, number: 7, maps: [], last: 0, seen: [], tilt: 'normal', control: 'neigen', sound: true, music: true, ghost: 'beste' });
// keeps what is usable and drops damaged parts, so that one bad entry never stops the game
export const goodMap = m => !!m?.id && !!m.name && m.world >= 0 && m.world < 8 && Array.isArray(m.pieces) && m.pieces.length <= 80 && m.pieces.every(p => Array.isArray(p) && /^[ghrwbsltkpx]$/.test(p[0]) && [0, 1, 2].includes(p[1])) && m.par > 0;
export const goodPaint = q => Array.isArray(q) && q.length === 4 && [0, 1, 3].every(n => COLORS.includes(q[n])) && PATTERNS.some(p => p[0] === q[2]);
const part = (o, fit) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k, v]) => fit(v, k)));
function tidy(d) {
  const f = fresh(), q = {}; for (const k in f) q[k] = typeof d?.[k] === typeof f[k] && d[k] !== null ? d[k] : f[k];
  q.best = part(q.best, b => b?.t > 0 && b.s >= 0 && b.s <= 3 && BIKES.some(x => x.id === b.bike) && (b.run === undefined || /^[-\d,;]+$/.test(b.run)));
  q.paint = part(q.paint, goodPaint); q.maps = Array.isArray(q.maps) ? q.maps.filter(goodMap) : []; q.seen = Array.isArray(q.seen) ? q.seen : [];
  if (!BIKES.some(b => b.id === q.bike)) q.bike = f.bike; if (!(q.last >= 0 && q.last < 40)) q.last = 0;
  for (const [k, all] of [['tilt', ['sanft', 'normal', 'stark']], ['control', ['neigen', 'knoepfe']], ['ghost', ['beste', 'sterne', 'aus']]]) if (!all.includes(q[k])) q[k] = f[k];
  return q;
}
let data = fresh();
try { data = tidy(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private mode: play without saving */ }
export const store = data;
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
export const paintOf = id => data.paint[id] || BIKES.find(b => b.id === id).paint;
export const look = (id = data.bike) => ({ bike: id, paint: paintOf(id), number: data.number });

// runs are kept as whole numbers: centimetres and hundredths of a radian, 15 a second
export const RATE = 15;
export const pack = run => { let p = [0, 0, 0]; return run.map(q => { const r = q.map(v => Math.round(v * 100)), d = r.map((v, i) => v - p[i]); p = r; return d.join(); }).join(';'); };
export const unpack = text => { const p = [0, 0, 0]; return text.split(';').map(s => { const d = s.split(','); return p.map((v, i) => (p[i] = v + +d[i]) / 100); }); };
export function at(run, t) { // place on a recorded run after t seconds
  const f = Math.max(0, t * RATE), i = Math.min(run.length - 1, Math.floor(f)), j = Math.min(run.length - 1, i + 1), k = Math.min(1, f - i);
  return run[i].map((v, n) => v + (run[j][n] - v) * k);
}
