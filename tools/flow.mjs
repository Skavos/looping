// Does it flow, and how hard is it? A rider who reacts as late as a person does and never holds the phone quite still. He does not learn, so he falls more often than someone who knows the place.
//   node tools/flow.mjs kinds <rides> <part> <parts> [kinds]          every shape of the endless track
//   node tools/flow.mjs trips <rides> <first number> [vehicle] [who]   whole rides in Endlos with three lives, 8 km at most
//   node tools/flow.mjs tracks <rides> <part> <parts> [track ids]     the fixed tracks
// jolts: how often both wheels leave the ground for less than a quarter of a second, in 100 m. slow: share of the time below 4 m/s. who: geuebt, neu
import { Sim, STEP, PACE } from '../src/sim.js';
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES, GRAVITY, bikeById } from '../src/bikes.js';
import { KINDS, Endless, dice, lay } from '../src/endless.js';
import { Track } from '../src/track.js';
import { setPace } from '../src/steep.js';
import { steer, rng } from './bot.mjs';

const WHO = { geuebt: { late: 7, shaky: 0.2, top: 0.95 }, neu: { late: 11, shaky: 0.4, top: 1 } }; // late: how many times 25 ms before the hand follows
export function person(track, spec, who, seed, { until = Infinity, pace = 1, max = 60, watch = null, mend = false } = {}) {
  const D = rng(seed), sim = Object.assign(new Sim(track, spec), { mend }), hand = [], q = { from: 0, x: 0, time: 0, jolts: 0, slow: 0, why: '' }; for (let i = 0; i < 40; i++) sim.step({ gas: 0, brake: 1, lean: 0 }); sim.state = 'run';
  let shake = 0, cmd = { gas: 1, brake: 0, lean: 0 }, n = 0, air = 0, still = 0, far = q.from = sim.bike.getPosition().x;
  while (sim.state === 'run' && sim.time < max && q.x < until) {
    if (n++ % 3 === 0) { shake = shake * 0.96 + (D() - 0.5) * who.shaky; const c = steer(sim, track, spec.top * who.top * pace), back = still > 240 && still % 480 < 240; hand.push({ gas: back ? 0 : c.gas, brake: back ? 1 : c.brake, lean: Math.max(-1, Math.min(1, c.lean + shake)) }); if (hand.length > Math.round(who.late * PACE)) cmd = hand.shift(); } // stuck: roll back and try again
    sim.step(cmd); q.x = sim.bike.getPosition().x; if (sim.grounded) { if (air > 0.03 && air < 0.25) q.jolts++; air = 0; } else air += STEP;
    if (sim.speed < 4 && sim.time > 1.5) q.slow += STEP; for (const e of sim.events) if (e.type === 'crash') q.why = e.why;
    if (q.x > far + 0.05) { far = q.x; still = 0; } else if (++still > (track.ways.some(w => w.back !== undefined && q.x > w.x0 && q.x < w.x1) ? 7800 : 1500)) { // the way back takes its time
      q.why = 'stuck'; break; } q.time = sim.time; watch?.(sim, q);
  }
  q.done = sim.state === 'done'; return q;
}
const show = (name, n, fell, m, time, jolts, slow, more = '') => console.log(name.padEnd(14), `falls ${Math.round(fell / n * 100)} %`.padEnd(12), `${(m / time).toFixed(1)} m/s`.padEnd(10), `jolts ${(jolts / m * 100).toFixed(1)}`.padEnd(11), `slow ${Math.round(slow / time * 100)} %`.padEnd(10), more);

if (process.argv[1]?.endsWith('flow.mjs')) {
  const [job, rides = 10, a = 0, b = 1, list] = process.argv.slice(2), n = +rides, only = list?.split(',');
  if (job === 'kinds') Object.keys(KINDS).forEach((kind, i) => {
    if (only ? !only.includes(kind) : i % +b !== +a) return; let fell = 0, m = 0, time = 0, jolts = 0, slow = 0; const why = {};
    for (let k = 0; k < n; k++) {
      const D = dice(k * 7919 + i * 31 + 5), spec = BIKES[0]; setPace(spec.top); const make = KINDS[kind].make(D, 1, +process.env.V || 1, D.of(10, 20)); if (!make) continue; const t = new Track(90); t.straight(30); const x = t.x; lay(t, kind, make, k * 101 + i + 1); t.straight(8).finish(); t.gravity = GRAVITY;
      let at = null; const r = person(t, spec, WHO.geuebt, k * 13 + i, { pace: [1, 0.85, 0.7][k % 3], max: 40, watch: (s, q) => { if (!at && q.x > x) at = { ...q }; } }); if (!at) continue; m += r.x - x; time += r.time - at.time; jolts += r.jolts - at.jolts; slow += r.slow - at.slow; if (!r.done) { fell++; why[r.why || 'slow'] = (why[r.why || 'slow'] || 0) + 1; }
    }
    if (m) show(kind, n, fell, m, time, jolts, slow, fell ? JSON.stringify(why) : '');
  });
  if (job === 'tracks') LEVELS.forEach((l, i) => {
    if (only ? !only.includes(l.id) : i % +b !== +a) return; let fell = 0, m = 0, time = 0, jolts = 0, slow = 0; const at = {};
    for (let k = 0; k < n; k++) { const r = person(trackOf(i), BIKES[0], WHO.geuebt, k * 77 + i + 1, { pace: [1, 0.85, 0.7][k % 3], max: 45 }); m += r.x - r.from; time += r.time; jolts += r.jolts; slow += r.slow; if (!r.done) { fell++; const z = `${r.why || 'slow'} at ${Math.round(r.x / 10) * 10}`; at[z] = (at[z] || 0) + 1; } }
    show(l.id, n, fell, m, time, jolts, slow, fell ? JSON.stringify(at) : '');
  });
  if (job === 'trips') {
    const spec = bikeById(process.argv[5] || 'flitzer'), who = WHO[process.argv[6] || 'geuebt'], spots = Array(8).fill(0), metres = Array(8).fill(0), all = [], falls = {}; let m = 0, time = 0, jolts = 0, slow = 0, last = 0;
    for (let k = 0; k < n; k++) {
      const seed = +a + k, t = new Endless(seed, 0, 0, !!spec.ghost, spec.top); let lives = 3, far = 0, tries = 0, stage = 0; last = -99;
      while (lives > 0 && far < 8000) {
        const r = person(t, spec, who, seed * 17 + tries, { until: 8000, pace: [1, 0.85, 0.7, 0.55][tries % 4], max: 2000, watch: (s, q) => { const km = Math.floor(t.here.start.x / 1000); if (km > stage) { stage = km; if (!spec.ghost && lives < 3) lives++; } for (const e of s.events) if (e.type === 'heart') lives = Math.min(5, lives + 1); if (q.x > far) { far = q.x; if (far > last + 60) tries = 0; } } });
        m += r.x - r.from; time += r.time; jolts += r.jolts; slow += r.slow; if (far >= 8000) break; lives--; tries++;
        if (Math.abs(r.x - last) > 60) { spots[Math.min(7, Math.floor(r.x / 1000))]++; const kind = t.here.kind.split('+')[0]; falls[kind] = (falls[kind] || 0) + 1; } last = r.x; t.again();
      }
      all.push(Math.min(8000, far)); for (let i = 0; i < 8; i++) metres[i] += Math.max(0, Math.min(1, far / 1000 - i));
    }
    all.sort((x, y) => x - y); console.log(spec.id, `${n} rides, half of them get beyond ${Math.round(all[n >> 1])} m, ${(m / time).toFixed(1)} m/s, jolts ${(jolts / m * 100).toFixed(1)}, slow ${(slow / time * 100).toFixed(1)} %`);
    console.log('  new places to fall, per km:', spots.map((s, i) => metres[i] > 2 ? (s / metres[i]).toFixed(2) : '-').join(' ')); console.log('  at:', Object.entries(falls).sort((x, y) => y[1] - x[1]).slice(0, 12).map(z => z.join(' ')).join(', '));
  }
}
