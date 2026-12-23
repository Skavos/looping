// Rides every trained track once more and writes the star times and the ghost runs.
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { ride } from './bot.mjs';
import { TIMES } from '../src/times.js';
import fs from 'node:fs';
const pack = run => { let p = [0, 0, 0]; return run.map(q => { const r = q.map(v => Math.round(v * 100)), d = r.map((v, i) => v - p[i]); p = r; return d.join(); }).join(';'); };
const times = {}, runs = {};
LEVELS.forEach((l, i) => {
  const plan = JSON.parse(fs.readFileSync(`tools/plans/${l.id}.json`)).plan, run = [];
  const r = ride(trackOf(i), BIKES[0], plan, { rec: s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } } });
  if (!r.ok) throw new Error('not finished: ' + l.id);
  times[l.id] = [Math.round(r.time * 10.8 + 2) / 10, Math.round(r.time * 13.5 + 8) / 10].map((t, k) => Math.max(t, TIMES[l.id]?.[k] || 0)); // a goal never gets stricter behind the player's back
  runs[l.id] = [Math.round(r.time * 100) / 100, pack(run)];
});
fs.writeFileSync('src/times.js', `// Seconds for three and for two stars. Change them freely; the ghost adapts.\nexport const TIMES = {\n${Object.entries(times).map(([k, v]) => `  ${k}: [${v[0].toFixed(1)}, ${v[1].toFixed(1)}],`).join('\n')}\n};\n`);
fs.writeFileSync('src/runs.js', `// Written by tools/record.mjs: [seconds, run] per track\nexport const RUNS = ${JSON.stringify(runs, null, 0).replaceAll('],', '],\n')};\n`);
