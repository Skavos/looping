// Puts saws and spikes on finished tracks without touching their line: node tools/sharp.mjs writes src/hazards.js
// Spikes lie below gaps, saws hang over crests. Everything stays well clear of the best ride, so recorded rides keep going.
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { follow, unpackTape } from './scout.mjs';
import fs from 'node:fs';
const WHERE = ['hoehle3', 'hoehle5', 'nacht4', 'neon2', 'neon4', 'jahrmarkt3', 'jahrmarkt5', 'wasser4', 'spuk1', 'spuk3', 'spuk5', 'bau1', 'bau3', 'bau4', 'suedsee4', 'zucker5'], out = {};
for (const id of WHERE) {
  const i = LEVELS.findIndex(l => l.id === id); if (i < 0) { console.log('no', id); continue; } const t = trackOf(i), way = [], { tape } = JSON.parse(fs.readFileSync(`tools/plans/${id}.json`)); if (!tape) { console.log('no ride', id); continue; }
  t.discs = []; t.thorns = []; follow(t, BIKES[0], unpackTape(tape), s => { const p = s.bike.getPosition(); way.push([p.x, p.y]); });
  const near = (x, y) => way.reduce((d, p) => Math.min(d, Math.hypot(p[0] - x, p[1] - y)), 99), flat = t.strips.flat(), free = (x, y, r) => flat.every(p => Math.hypot(p.x - x, p.y - y) > r), saws = [], beds = [];
  for (let k = 1; k < t.strips.length; k++) { const a = t.strips[k - 1].at(-1), b = t.strips[k][0], dx = b.x - a.x, y = Math.min(a.y, b.y) - 1.5; if (dx < 2.6 || dx > 12 || y < 1.6) continue; const n = Math.floor((dx - 0.6) / 0.62), x0 = a.x + (dx - (n - 1) * 0.62) / 2; if (near(a.x + dx / 2, y + 0.6) > 1.3 && free(a.x + dx / 2, y, 0.8)) beds.push([+x0.toFixed(2), +y.toFixed(2), n]); }
  for (let k = 40; k < way.length - 40; k++) { const [x, y] = way[k]; if (x < 14 || x > t.end.x - 8 || way[k - 30][1] > y || way[k + 30][1] > y || way[k - 30][1] > y - 0.15 && way[k + 30][1] > y - 0.15) continue; if (saws.every(s => Math.abs(s[0] - x) > 26) && near(x, y + 3) > 2.75 && free(x, y + 3, 1.6)) saws.push([+x.toFixed(1), +(y + 3).toFixed(1), 0.9]); }
  out[id] = { beds: beds.slice(0, 3), saws: saws.slice(0, 3) }; console.log(id, JSON.stringify(out[id]));
}
fs.writeFileSync('src/hazards.js', `// Written by tools/sharp.mjs. beds: spikes below a gap (first x, y, how many), saws: x, y, radius\nexport const HAZARDS = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}\n};\n`);
