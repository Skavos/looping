// How often does a rider fall who goes at any steady speed? node tools/risk.mjs <samples> <part> <parts> [kinds]: falls in percent per kind, for the first vehicle, easy and hard
import { KINDS, dice, lay } from '../src/endless.js';
import { Track } from '../src/track.js';
import { BIKES, GRAVITY } from '../src/bikes.js';
import { setPace } from '../src/steep.js';
import { ride, freshPlan } from './bot.mjs';
const [samples = 6, part = 0, parts = 1] = process.argv.slice(2).map(Number), only = process.argv[5]?.split(','), out = [];
Object.keys(KINDS).forEach((kind, i) => {
  if (only ? !only.includes(kind) : i % parts !== part) return; const fell = [0, 0], n = [0, 0], why = {};
  for (let k = 0; k < samples * 2; k++) { const D = dice(k * 7919 + i * 31 + 5), hard = k % 2, spec = BIKES[0]; setPace(spec.top); const make = KINDS[kind].make(D, 1, hard ? 1 : 0.3); if (!make) continue; const t = new Track(80); t.straight(14); lay(t, kind, make, k * 101 + i + 1); t.straight(8).finish(); t.gravity = GRAVITY;
    for (const v of [30, 16, 14.5, 13, 11.5, 10, 8.5, 7]) { const r = ride(t, spec, freshPlan(t, v)); n[hard]++; if (!r.ok) { fell[hard]++; const w = `${v}@${(r.x / t.end.x * 100).toFixed(0)}%`; why[w] = (why[w] || 0) + 1; } } }
  out.push([kind, ...fell.map((f, k) => f / n[k] * 100), Object.keys(why).slice(0, 7).join(' ')]);
});
for (const [k, a, b, w] of out.sort((p, q) => q[1] + q[2] - p[1] - p[2])) console.log(k.padEnd(12), a.toFixed(0).padStart(3), b.toFixed(0).padStart(3), only ? w : '');
