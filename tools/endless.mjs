// Can every kind of stretch on the endless track be ridden? node tools/endless.mjs <samples> <part> <parts>
// Each sample gets fresh numbers, one of three gravities and a vehicle; a few steady styles and a little practice must be enough.
import { KINDS, dice, lay } from '../src/endless.js';
import { Track } from '../src/track.js';
import { BIKES, GRAVITY } from '../src/bikes.js';
import { ride, freshPlan, train } from './bot.mjs';
const [samples = 12, part = 0, parts = 1] = process.argv.slice(2).map(Number), only = process.argv[5]?.split(',');
Object.keys(KINDS).forEach((kind, i) => {
  if (only ? !only.includes(kind) : i % parts !== part) return; let first = 0, late = 0; const bad = [];
  for (let n = 0; n < samples; n++) {
    const D = dice(n * 7919 + i * 31 + 5), g = GRAVITY * [1, 1, 0.78, 0.6][n % 4], make = KINDS[kind].make(D, GRAVITY / g, (n % 5) / 4), spec = BIKES[(n * 5 + i) % BIKES.length]; if (!make) { first++; continue; }
    const t = new Track(32); t.straight(6); lay(t, kind, make, n * 101 + i + 1); t.straight(8).finish(); t.gravity = g;
    if ([30, 14, 11, 9, 17].some(v => ride(t, spec, freshPlan(t, v)).ok)) first++; else { const r = train(t, spec, 40, n + 1, freshPlan(t, 13)); if (r.ok) late++; else bad.push(`#${n} ${spec.id} g${g.toFixed(1)} x${r.x.toFixed(0)}/${t.end.x.toFixed(0)}`); }
  }
  console.log(kind.padEnd(11), `${first} at once, ${late} with practice, ${bad.length} open`, bad.join(' | '));
});
