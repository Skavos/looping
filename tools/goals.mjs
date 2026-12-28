// The times to reach: [three stars, two stars, master], for 100 PS in src/times.js, for the stronger ones in src/goals.js.
// Three and two stars come from tools/fair.mjs, the master time from the rival's ride: what the skilled rider needs and 3 % more, for nobody has his hands.
import fs from 'node:fs';
import { LEVELS } from '../src/levels.js';
export const up = v => Math.ceil(v * 10 - 1e-6) / 10;
// t: the rival's ride; was: the goals so far, or none on a new track (then they are a guess until fair.mjs has measured it)
export const goals = (t, was) => { const master = up(t * 1.03), three = Math.max(was?.[0] || t * 1.18, t * 1.06, master + 0.2), two = was && up(three) <= was[0] ? was[1] : Math.max(was?.[1] || t * 1.5, three * 1.18); return [up(three), up(two), master]; };
const table = q => LEVELS.filter(l => q[l.id]).map(l => `  ${l.id}: [${q[l.id].map(v => v.toFixed(1)).join(', ')}],`).join('\n');
export const writeTimes = q => fs.writeFileSync('src/times.js', `// Written by tools/fair.mjs: seconds for three stars, for two stars and the master time with 100 PS\nexport const TIMES = {\n${table(q)}\n};\n`);
export const writeGoals = q => fs.writeFileSync('src/goals.js', `// Written by tools/fair.mjs: seconds for three stars, for two stars and the master time with more than 100 PS, ridden by the Blitz; for 100 PS see times.js\nexport const GOALS = { ${Object.entries(q).map(([b, l]) => `${b}: {\n${table(l)}\n}`).join(', ')} };\n`);
