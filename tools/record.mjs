// Rides every trained track once more and writes the star times and the ghost runs.
//   node tools/record.mjs        goals only ever get easier
//   node tools/record.mjs neu    works them out anew, also stricter ones (only if the player asks for it; earned stars stay)
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { ride } from './bot.mjs';
import { follow, unpackTape } from './scout.mjs';
import { TIMES } from '../src/times.js';
import fs from 'node:fs';
const pack = run => { let p = [0, 0, 0]; return run.map(q => { const r = q.map(v => Math.round(v * 100)), d = r.map((v, i) => v - p[i]); p = r; return d.join(); }).join(';'); };
const fresh = process.argv[2] === 'neu', times = {}, runs = {};
const goals = (t, i) => (i < 80 ? [t * 1.04 + 0.1, t * 1.24 + 0.7] : [t * 1.18 + 0.5, t * 1.6 + 1.5]).map(v => Math.round(v * 10) / 10); // the drawn worlds are hard enough by themselves
LEVELS.forEach((l, i) => {
  const { plan, tape } = JSON.parse(fs.readFileSync(`tools/plans/${l.id}.json`)), rides = [tape && (rec => follow(trackOf(i), BIKES[0], unpackTape(tape), rec)), plan && (rec => ride(trackOf(i), BIKES[0], plan, { rec }))].filter(Boolean).map(go => { const run = [], r = go(s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } }); return { ...r, run }; });
  const r = rides.filter(q => q.ok).sort((a, b) => a.time - b.time)[0] || { ok: false }, run = r.run;
  if (!r.ok) throw new Error('not finished: ' + l.id);
  times[l.id] = goals(r.time, i).map((t, k) => fresh ? Math.max(t, Math.round((TIMES[l.id]?.[k] || 0) * 8.6) / 10) : Math.max(t, TIMES[l.id]?.[k] || 0)); // at most a seventh stricter at once; a goal never gets stricter behind the player's back
  runs[l.id] = [Math.round(r.time * 100) / 100, pack(run)];
});
fs.writeFileSync('src/times.js', `// Seconds for three and for two stars. Change them freely; the ghost adapts.\nexport const TIMES = {\n${Object.entries(times).map(([k, v]) => `  ${k}: [${v[0].toFixed(1)}, ${v[1].toFixed(1)}],`).join('\n')}\n};\n`);
fs.writeFileSync('src/runs.js', `// Written by tools/record.mjs: [seconds, run] per track\nexport const RUNS = ${JSON.stringify(runs, null, 0).replaceAll('],', '],\n')};\n`);
