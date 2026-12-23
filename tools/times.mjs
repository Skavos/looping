// Lets the bot learn tracks and prints its best times: node tools/times.mjs <levels> <tries> [bike] [--save]
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES, bikeById } from '../src/bikes.js';
import { train, freshPlan } from './bot.mjs';
import fs from 'node:fs';
const [which, tries, bikes] = process.argv.slice(2);
const list = which === 'all' ? LEVELS.map((_, i) => i) : which.split(',').map(Number);
fs.mkdirSync('tools/plans', { recursive: true });
for (const i of list) {
  const file = `tools/plans/${LEVELS[i].id}.json`, t = trackOf(i);
  for (const b of bikes === 'all' ? BIKES : [bikeById(bikes || 'flitzer')]) {
    let old = null; try { old = JSON.parse(fs.readFileSync(file)); } catch {}
    if (old && old.x !== t.end.x) old = null; // the track changed
    let r = [old?.plan, ...[30, 15, 13, 11, 9].map(v => freshPlan(t, v))].filter(Boolean).map(p => train(t, b, 0, 1, p)).reduce((a, q) => q.ok && (!a.ok || q.time < a.time) || (!a.ok && !q.ok && q.x > a.x) ? q : a); // whatever steady style gets furthest is where practice begins
    for (let k = 0; k < +tries && (b.id === 'flitzer' || !r.ok); k += 40) r = train(t, b, 40, i * 100 + k + 7, r.plan);
    console.log(i, LEVELS[i].name.padEnd(16), b.id.padEnd(8), r.ok ? 'OK' : 'FAIL', r.time.toFixed(2), r.ok ? '' : 'x ' + r.x.toFixed(0) + '/' + t.end.x.toFixed(0));
    if (b.id === 'flitzer' && r.ok) fs.writeFileSync(file, JSON.stringify({ x: t.end.x, time: r.time, plan: r.plan }));
  }
}
