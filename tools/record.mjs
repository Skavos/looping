// Rides every trained track once more and writes the ghost runs. The goals come from tools/fair.mjs; here a new track only gets one for the time being, the master time follows the ride, and a goal never lies below it.
//   node tools/record.mjs
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { ride } from './bot.mjs';
import { follow, unpackTape } from './scout.mjs';
import { TIMES } from '../src/times.js';
import { tight } from '../src/store.js';
import { goals, writeTimes } from './goals.mjs';
import fs from 'node:fs';
const times = {}, runs = {};
LEVELS.forEach((l, i) => {
  const { plan, tape, person } = JSON.parse(fs.readFileSync(`tools/plans/${l.id}.json`)), rides = [tape && (rec => follow(trackOf(i), BIKES[0], unpackTape(tape), rec)), plan && (rec => ride(trackOf(i), BIKES[0], plan, { rec }))].filter(Boolean).map(go => { const run = [], r = go(s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } }); return { ...r, run }; });
  const r = rides.filter(q => q.ok).sort((a, b) => a.time - b.time)[0] || { ok: false };
  if (!r.ok) throw new Error('not finished: ' + l.id);
  const [time, run] = person && person[0] < r.time - 0.005 ? person : [r.time, tight(r.run)]; // where the person of fair.mjs was faster, that ride is the rival
  times[l.id] = goals(time, TIMES[l.id]);
  runs[l.id] = [Math.round(time * 100) / 100, run];
});
writeTimes(times);
fs.writeFileSync('src/runs.js', `// Written by tools/record.mjs: [seconds, run] per track, ridden by the Flitzer\nexport const RUNS = {\n${Object.entries(runs).map(([k, [t, r]]) => `  ${k}: [${t}, ${JSON.stringify(r)}],`).join('\n')}\n};\n`);
