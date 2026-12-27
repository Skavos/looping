// Rides the endless track from start to far away, beginning again at the last stretch after every fall: node tools/journey.mjs <seeds> <metres> <part> <parts already behind> [bike]
import { Endless } from '../src/endless.js';
import { Sim } from '../src/sim.js';
import { BIKES } from '../src/bikes.js';
import { steer } from './bot.mjs';
const [seeds = 6, metres = 3000, part = 0, from = 0] = process.argv.slice(2).map(Number), falls = {}, rides = {}, stuck = []; let total = 0, fell = 0, hearts = 0, hung = new Set(), worst = 0, kept = 0;
for (let n = 0; n < seeds; n++) {
  const seed = 1000 * part + n, spec = process.argv[6] ? BIKES.find(b => b.id === process.argv[6]) : BIKES[(n * 3 + part) % BIKES.length], t = new Endless(seed, from, 0, !!spec.ghost, spec.top); let tries = 0, spot = null, sim, x = 0;
  while (x < metres && tries < 40) {
    sim = new Sim(t, spec); for (let i = 0; i < 40; i++) sim.step({ gas: 0, brake: 1, lean: 0 }); sim.state = 'run'; const limit = [spec.top * 0.87, 10, 16, 8, 30, 11.5, 9, 14.5, 7, 19][tries] ?? 6 + (tries * 7.31 + seed) % 22; let c, i = 0, still = 0, max = 0;
    while (sim.state === 'run' && x < metres) { if (i++ % 3 === 0) c = steer(sim, t, limit); const back = t.ways.some(w => w.back !== undefined && x > w.x0 && x < w.x1); if (!back && still > 150 && still % 420 < 230) c = { ...c, gas: 0, brake: 1 }; /* stuck before a wall: roll back */ const a = performance.now(); sim.step(c); if (i > 200) worst = Math.max(worst, performance.now() - a); x = sim.bike.getPosition().x; for (const h of t.hearts) if (x > h.x) hung.add(h); for (const e of sim.events) if (e.type === 'heart') hearts++; if (!(x < 1e6)) throw new Error('lost'); if (x > max + 0.05) { max = x; still = 0; } else if (++still > (back ? 7800 : 1500)) break; if (t.here !== spot) { spot = t.here; for (const k of spot.kind.split('+')) rides[k] = (rides[k] || 0) + 1; tries = 0; } }
    if (x < metres) { fell++; tries++; for (const k of spot.kind.split('+')) falls[k] = (falls[k] || 0) + 1; if (tries === 40) stuck.push(`seed ${seed} ${spec.id} ${spot.kind} at ${x.toFixed(0)} world ${spot.world} ${sim.state} ${sim.events.map(e => e.why).join()}`); t.again(); x = 0; }
  }
  total += Math.min(metres, Math.max(x, spot.x0)); kept = Math.max(kept, sim.world.getBodyCount());
}
console.log(`${total.toFixed(0)} m, a fall every ${(total / fell).toFixed(0)} m, slowest step ${worst.toFixed(1)} ms, bodies ${kept}, hearts ${hearts} of ${hung.size}`, 'falls per ride:', Object.keys(rides).sort((a, b) => (falls[b] || 0) / rides[b] - (falls[a] || 0) / rides[a]).map(k => `${k} ${((falls[k] || 0) / rides[k]).toFixed(1)}/${rides[k]}`).join(' '), stuck.length ? '\nSTUCK ' + stuck.join('\n') : '');
