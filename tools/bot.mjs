// A simple rider: full gas under a speed limit, leans to match the track ahead.
import { Sim } from '../src/sim.js';
import { heightAt, steer } from '../src/rider.js';
export { heightAt, steer };

// plan: arrays over x, one entry per CELL metres: speed limit and lean bias
export const CELL = 6;
export function ride(track, spec, plan, { rec = null, limit = 60 } = {}) {
  const sim = new Sim(track, spec);
  for (let i = 0; i < 40; i++) sim.step({ gas: 0, brake: 1, lean: 0 });
  sim.state = 'run';
  let maxX = 0, stuck = 0, input = { gas: 1, brake: 0, lean: 0 }, n = 0;
  while (sim.state === 'run' && sim.time < limit) {
    if (n++ % 3 === 0) { // the bot thinks 40 times a second
      const c = Math.max(0, Math.min(plan.v.length - 1, Math.floor(sim.bike.getPosition().x / CELL)));
      input = steer(sim, track, plan.v[c], plan.a[c]);
    }
    sim.step(input);
    if (rec && n % 4 === 0) rec(sim);
    const x = sim.bike.getPosition().x;
    if (x > maxX + 0.05) { maxX = x; stuck = 0; } else if (++stuck > 360 && !(stuck < 5000 && track.ways?.some(w => w.back !== undefined && x > w.x0 && x < w.x1))) break; // the way back takes its time
  }
  return { ok: sim.state === 'done', time: sim.time, x: maxX, sim };
}
export function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function freshPlan(track, v = 30) {
  const n = Math.ceil((track.end.x + 20) / CELL);
  return { v: Array(n).fill(v), a: Array(n).fill(0) };
}
export function train(track, spec, tries, seed = 1, plan = null) {
  const R = rng(seed), score = r => r.ok ? 10000 - r.time * 10 : r.x;
  let best = plan || freshPlan(track), res = ride(track, spec, best), s = score(res);
  for (let k = 0; k < tries; k++) {
    const p = { v: best.v.slice(), a: best.a.slice() };
    const here = res.ok ? Math.floor(R() * p.v.length) : Math.max(0, Math.floor(res.x / CELL) - Math.floor(R() * 6));
    const span = 1 + Math.floor(R() * 3);
    for (let i = here; i < Math.min(p.v.length, here + span); i++) {
      if (R() < 0.7) p.v[i] = R() < 0.35 ? 30 : 4 + R() * 14;
      if (R() < 0.5) p.a[i] = (R() - 0.4) * 0.9;
    }
    const r = ride(track, spec, p), t = score(r);
    if (t >= s) { best = p; res = r; s = t; }
  }
  return { plan: best, ...res };
}
