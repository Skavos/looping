// Which vehicle may ride which track in a race, and how long does it take there? node tools/pairs.mjs ride <part> <parts> <file>, then node tools/pairs.mjs write <files>. How hard the rivals are: node tools/pairs.mjs race <races> <who> <vehicles>
// A practised rider with a human hand (tools/flow.mjs) rides every pair a dozen times. Written down is how often he falls and how much longer he takes than with the Flitzer, or with the Blitz among the strong ones.
import fs from 'node:fs';
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES, leadOf } from '../src/bikes.js';
import { person } from './flow.mjs';
import { draw, table, placeIn, orderOf, choose, tried, count, free, LEGS, TRIES, MOST } from '../src/cup.js';
const [job, ...rest] = process.argv.slice(2), RIDES = 12, HAND = { late: 7, shaky: 0.2, top: 0.95 };
if (job === 'ride') {
  const [part, parts, file, only] = rest;
  LEVELS.forEach((l, i) => { if (only ? !only.split(',').includes(l.id) : i % +parts !== +part) return; const q = {};
    for (const b of BIKES) { const t = []; for (let k = 0; k < RIDES; k++) { const r = person(trackOf(i), b, HAND, k * 77 + i + 1, { pace: [1, 0.85, 0.7][k % 3], max: 45 }); if (r.done) t.push(r.time); } t.sort((a, b) => a - b); q[b.id] = [t.length, t[0] || 0, t[t.length >> 1] || 0].map(v => +v.toFixed(2)); }
    fs.appendFileSync(file, JSON.stringify({ id: l.id, q }) + '\n'); });
}
if (job === 'write') {
  const all = {}; for (const f of rest) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const { id, q } = JSON.parse(l); all[id] = q; }
  const rows = LEVELS.filter(l => all[l.id]).map(l => { const q = all[l.id], fit = BIKES.filter(b => q[b.id]?.[0] >= RIDES / 3).map(b => { const lead = q[leadOf(b.id)], k = lead[0] ? q[b.id][1] / lead[1] : 1; return `${b.id}: [${Math.round((1 - q[b.id][0] / RIDES) * 100)}, ${Math.round(Math.max(0.9, Math.min(1.5, k)) * 100)}]`; }); return `  ${l.id}: { ${fit.join(', ')} },`; });
  fs.writeFileSync('src/pairs.js', `// Written by tools/pairs.mjs: who may ride which track in a race: [falls in percent, time in percent of the Flitzer's or the Blitz's]\nexport const PAIRS = {\n${rows.join('\n')}\n};\n`); console.log(rows.length, 'tracks');
}
if (job === 'race') { // one after the other, so that the rivals follow the results; the first five do not count. He takes either vehicle, and tries again until he leads or has no try left
  const [n = 20, who = 'geübt', count_ = 23] = rest, hand = { neu: { late: 14, shaky: 0.4, top: 0.85 }, geübt: HAND, gut: { late: 4, shaky: 0.1, top: 1 } }[who], own = BIKES.slice(0, +count_).map(b => b.id), open = LEVELS.map((_, i) => i).filter(i => +count_ > 9 || i % 5 === 0), last = [], places = [0, 0, 0, 0], legs = [0, 0, 0, 0], tries = [0, 0, 0], wins = [0, 0, 0]; let old = null, sum = 0, open5 = 0, none = 0;
  for (let k = 0; k < +n + 5; k++) { const c = draw(k * 31 + 7, open, own, old, last.slice(-5));
    for (let j = 0; j < LEGS; j++) { const { id, bikes } = c.legs[j], may = bikes.filter(b => free(c, b)), bike = may[k % may.length], first = table(c); if (j === LEGS - 1 && k > 4 && Math.abs(first.find(q => q.who === null).p - (first[0].who === null ? first[1] : first[0]).p) <= 8) open5++;
      choose(c, bike); let used = 0; while (c.now) { const q = person(trackOf(LEVELS.findIndex(l => l.id === id)), BIKES.find(b => b.id === bike), hand, k * 100 + j * 10 + used, { pace: [1, 0.9, 1][used], max: 50 }); used++; tried(c, q.done ? q.time : 0); if (c.now?.t && orderOf({ ...c, mine: [...c.mine, c.now.t], rode: [...c.rode, bike] }, j)[0].who === null) count(c); }
      if (k > 4) { tries[used - 1]++; if (!c.mine[j]) none++; legs[orderOf(c, j).findIndex(q => q.who === null)]++; } }
    old = c; const all = table(c), p = all.find(q => q.who === null).p; last.push(p / MOST); if (k > 4) { places[placeIn(all) - 1]++; if (all[0].who !== null) wins[all[0].who]++; sum += p; } }
  console.log(who, `${count_} vehicles`, 'places', places.join(' '), 'on the tracks', legs.join(' '), 'points', (sum / n).toFixed(1), 'tries', tries.join(' '), 'no time', none, 'won by the rivals', wins.join(' '), 'still open before the finale', open5);
}
