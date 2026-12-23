// Every vehicle on every track: node tools/check.mjs <part> <parts>
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { ride, freshPlan } from './bot.mjs';
import fs from 'node:fs';
const [part, parts] = process.argv.slice(2).map(Number); let ok = 0, bad = [];
LEVELS.forEach((l, i) => {
  if (i % parts !== part || i >= 80) return; // the drawn worlds need the skilled rider: tools/scout.mjs <track> 40 <bike>
  const t = trackOf(i), own = JSON.parse(fs.readFileSync(`tools/plans/${l.id}.json`)).plan;
  for (const b of BIKES) { // several careful styles count as well, the bot only knows the Flitzer
    const styles = [...(own ? [own] : []), freshPlan(t), ...[14, 12, 10, 16].map(v => freshPlan(t, v))];
    if (styles.some(p => ride(t, b, p).ok)) ok++; else bad.push(l.id + ':' + b.id);
  }
});
console.log(ok, 'ok', bad.length, 'open', bad.join(' '));
