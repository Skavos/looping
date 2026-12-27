// A simple rider: full gas under a speed limit, leans to match the track ahead.
import { Sim } from '../src/sim.js';

const index = new WeakMap(); // plain track pieces by whole metres
function pieces(track) {
  let m = index.get(track);
  if (!m || m.version !== track.version) { // the endless track keeps growing
    m = new Map(); m.version = track.version;
    for (const s of track.strips) for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i];
      if (a.half || b.half || b.x <= a.x) continue;
      for (let k = Math.floor(a.x); k <= Math.floor(b.x); k++) { if (!m.has(k)) m.set(k, []); m.get(k).push([a, b]); }
    }
    index.set(track, m);
  }
  return m;
}
export function heightAt(track, x, y) { // slope and height of the highest non-loop track below y
  let best = null;
  for (const [a, b] of pieces(track).get(Math.floor(x)) || []) {
    if (a.x > x || b.x <= x) continue;
    const py = a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
    if (py < y + 0.8 && (!best || py > best.y)) best = { y: py, a: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  for (const s of track.seesaws) if (Math.abs(x - s.x) < s.len / 2 && s.y < y + 1.5) best = { y: s.y, a: 0 };
  return best;
}

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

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
export function steer(sim, track, limit, bias = 0) { // one decision: keeps the bike along the ground it rides on or will land on
      const p = sim.bike.getPosition(), vel = sim.bike.getLinearVelocity(), ang = sim.bike.getAngle(), om = sim.bike.getAngularVelocity();
      if (sim.grounded && track.ways?.some(w => w.back && p.x > w.x0 && p.x < w.x1 && p.y > w.back && p.y < w.top)) return { gas: 0, brake: vel.x > -4 ? 1 : 0, lean: Math.max(-1, Math.min(1, ang * 2 + om * 0.35)) }; // here the way forward leads backward
      const calm = track.ways?.find(w => w.slow && p.x > w.x0 && p.x < w.x1 && p.y > w.low && p.y < w.top); if (calm) limit = Math.min(limit, calm.slow); // a place where one goes gently
      const inLoop = track.loops.some(l => Math.hypot(p.x - l.cx, p.y - l.cy) < l.r + 0.2);
      let lean = 0;
      if (!inLoop) {
        let want = 0;
        if (sim.grounded) { const h = heightAt(track, p.x, p.y); want = h ? h.a + bias : 0; }
        else { // look where it will come down
          let t = 0, h = null;
          for (t = 0.05; t < 2.4; t += 0.05) {
            const fx = p.x + vel.x * t, fy = p.y + vel.y * t - track.gravity * t * t / 2;
            h = heightAt(track, fx, fy + 0.2);
            if (h && fy - 0.6 < h.y) break; h = null;
          }
          want = h ? h.a : 0;
        }
        const e = wrap(want - ang);
        lean = Math.max(-1, Math.min(1, -(e * 3 - om * 0.35)));
      }
      const fast = sim.speed > limit;
      return { gas: fast ? 0 : 1, brake: fast && sim.speed > limit + 2 && sim.grounded ? 0.6 : 0, lean };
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
