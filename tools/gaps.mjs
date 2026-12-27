// Does anybody drop into a hole he could not see coming? One rider only holds the gas and levels out, the other goes at 60 % of full speed:
//   node tools/gaps.mjs <samples> <part> <parts> [kinds]
//   node tools/gaps.mjs trip <metres> <parts behind> <vehicle> <numbers…>   whole rides at full gas; after a fall carefully past the spot
import { KINDS, Endless, dice, lay } from '../src/endless.js';
import { Track } from '../src/track.js';
import { setPace } from '../src/steep.js';
import { BIKES, bikeById, GRAVITY } from '../src/bikes.js';
import { person } from './flow.mjs';
const [n = 20, part = 0, parts = 1] = process.argv.slice(2).map(Number), only = process.argv[5]?.split(','), WHO = { gas: { late: 3, shaky: 0.1, top: 9 }, slow: { late: 5, shaky: 0.1, top: 0.6 } };
if (process.argv[2] === 'trip') {
  const [far, behind] = process.argv.slice(3, 5).map(Number), spec = bikeById(process.argv[5] || 'flitzer'), all = { floor: {}, head: {}, stuck: {} }; let m = 0;
  for (const seed of process.argv.slice(6).map(Number)) {
    const t = new Endless(seed, behind, 0, !!spec.ghost, spec.top); let x = 0, bad = -99, tries = 0; const who = { late: 3, shaky: 0.1, get top() { return x < bad + 60 ? [0.9, 0.7, 0.55][tries % 3] : 9; } };
    while (x < far && tries < 12) { const r = person(t, spec, who, seed + tries, { until: far, max: 2000, watch: (s, q) => { x = q.x; if (x > bad + 60) tries = 0; } }); if (r.x >= far) break; if (Math.abs(r.x - bad) > 60 || r.why === 'floor') { const w = all[r.why || 'stuck'] ||= {}, k = `${t.here.kind}@${seed}:${r.x.toFixed(0)}`; w[k] = (w[k] || 0) + 1; } bad = r.x; tries++; t.again(); }
    m += Math.min(x, far); if (tries >= 12) console.log('STUCK', seed, x.toFixed(0), t.here.kind);
  }
  const n = w => Object.values(w).reduce((a, b) => a + b, 0); console.log(`${spec.id} ${m.toFixed(0)} m at full gas: into a hole every ${(m / n(all.floor)).toFixed(0)} m, on the head every ${(m / n(all.head)).toFixed(0)} m`, JSON.stringify(all));
} else Object.keys(KINDS).forEach((kind, i) => {
  if (only ? !only.includes(kind) : i % parts !== part) return; const fell = { gas: 0, slow: 0 }, head = { gas: 0, slow: 0 }, where = []; let holes = 0;
  for (let k = 0; k < n; k++) for (const spec of [BIKES[0], bikeById('blitz')].slice(0, k % 3 ? 1 : 2)) {
    const D = dice(k * 7919 + i * 31 + 5); setPace(spec.top); const make = KINDS[kind].make(D, 1, (k % 6) / 3, D.of(14, 30)); if (!make) continue; const t = new Track(90); t.straight(30); lay(t, kind, make, k * 101 + i + 1); t.straight(8).finish(); t.gravity = GRAVITY;
    for (let j = 1; j < t.strips.length; j++) if (t.strips[j][0].x - t.strips[j - 1].at(-1).x > 1.7) { holes++; break; }
    for (const who of ['gas', 'slow']) { const r = person(t, spec, WHO[who], k * 13 + i, { max: 45 }); if (r.why === 'floor') { fell[who]++; where.push(`${spec.id} ${who} #${k} at ${r.x.toFixed(0)}`); } else if (r.why === 'head') head[who]++; }
  }
  if (holes || fell.gas || fell.slow) console.log(kind.padEnd(12), `with holes ${holes}`.padEnd(15), `dropped in: full gas ${fell.gas}, slowly ${fell.slow}`.padEnd(40), `on the head: ${head.gas}, ${head.slow}`.padEnd(24), where.slice(0, 4).join(' | '));
});
