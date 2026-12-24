// Is a heart worth something? Holding the gas must seldom bring it, a rider who practises must always get it: node tools/hearts.mjs <samples> <part> <parts> [bike] [tries]
import { KINDS, dice, lay } from '../src/endless.js';
import { HEARTS } from '../src/skill.js';
import { setPace } from '../src/steep.js';
import { Track } from '../src/track.js';
import { BIKES, GRAVITY, bikeById } from '../src/bikes.js';
import { ride, freshPlan } from './bot.mjs';
const [samples = 10, part = 0, parts = 1] = process.argv.slice(2).map(Number), only = process.argv[5], tries = +process.argv[6] || 220;
HEARTS.forEach((kind, i) => {
  if (i % parts !== part) return; let gas = 0, easy = 0, late = 0, alive = 0, need = []; const open = [];
  for (let n = 0; n < samples; n++) {
    const D = dice(n * 7919 + i * 31 + 5), g = GRAVITY * [1, 1, 1, 0.78, 0.6][n % 5], spec = only ? bikeById(only) : BIKES[n % 2 ? 0 : (n * 5 + i) % BIKES.length]; setPace(spec.top); const make = KINDS[kind].make(D, GRAVITY / g, (n % 5) / 4), t = new Track(60);
    t.straight(14); lay(t, kind, make, n * 101 + i + 1); t.straight(8).finish(); t.gravity = g; const h = t.hearts[0], R = dice(n + 99);
    const go = plan => { h.got = false; let near = 99; const r = ride(t, spec, plan, { rec: s => { const q = s.bike.getWorldPoint({ x: 0, y: 0.35 }); near = Math.min(near, Math.hypot(q.x - h.x, q.y - h.y)); } }); return { got: h.got, ok: r.ok, near: h.got ? 0 : near }; };
    if (go(freshPlan(t, 30)).got) gas++; let best = null, plan = null, k = 0;
    for (const v of [15, 13.5, 12, 10.5, 9, 7.5, 6]) { k++; const p = freshPlan(t, v), r = go(p); if (!best || r.near < best.near || r.near === best.near && r.ok > best.ok) { best = r; plan = p; } if (r.got && r.ok) break; }
    if (best.got) easy++; const cells = Math.ceil(h.x / 6) + 1;
    for (; k < tries && !(best.got && best.ok); k++) { const p = { v: [...plan.v], a: [...plan.a] }; for (let m = R.int(1, 4); m--;) { const c = best.got ? R.int(0, p.v.length - 1) : R.int(0, cells); if (R.yes(0.7)) p.v[c] = R.of(4, 17); else p.a[c] = R.of(-0.7, 0.7); } const r = go(p); if (r.near < best.near || r.near === best.near && r.ok >= best.ok) { best = r; plan = p; } }
    if (best.got) { if (!easy || k > 7) late++; need.push(k); if (best.ok) alive++; } else open.push(`#${n} ${spec.id} g${g.toFixed(1)} ${best.near.toFixed(1)} m off`);
  }
  need.sort((a, b) => a - b); console.log(kind.padEnd(12), `gas alone ${gas}, one steady speed ${easy}, got ${need.length} of ${samples} (alive ${alive}), tries median ${need[need.length >> 1] ?? '-'}`, open.join(' | '));
});
