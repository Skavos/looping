// Can the shapes of the endless track that lead back and upward be ridden? The skilled test rider (scout.mjs) tries each one until he is through.
//   node tools/passage.mjs <samples> <seconds each> <part> <parts> [kinds]
import { KINDS, dice, lay } from '../src/endless.js';
import { Track } from '../src/track.js';
import { BIKES, GRAVITY, bikeById } from '../src/bikes.js';
import { setPace } from '../src/steep.js';
import { scout } from './scout.mjs';
const [n = 6, secs = 8, part = 0, parts = 1] = process.argv.slice(2).map(Number), kinds = (process.argv[6] || 'kamin,wende,kehre').split(',');
for (const kind of kinds) { const all = []; for (let k = part; k < n; k += parts) {
  const spec = bikeById(['flitzer', 'flitzer', 'blitz', 'super'][k % 4]), D = dice(k * 7919 + 77); setPace(spec.top); const make = KINDS[kind].make(D, 1, (k % 5) / 4); if (!make) continue;
  const t = new Track(60); t.straight(9); lay(t, kind, make, k * 101 + 1); t.straight(6).finish(); t.gravity = GRAVITY; const r = scout(t, spec, { secs, seed: k + 1 }); all.push(r.ok ? `${spec.id} ${r.time.toFixed(1)} s after ${r.first}` : `${spec.id} OPEN at ${r.at.x.toFixed(0)},${r.at.y.toFixed(0)} of ${t.end.x.toFixed(0)}`);
} console.log(kind.padEnd(10), all.join(' | ')); }
