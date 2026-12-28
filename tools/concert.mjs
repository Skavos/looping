// Does the line follow the music, and can it be ridden? Whole rides to every piece. One rider only holds the gas, one rides like a person, one lets go of the gas now and then.
//   node tools/concert.mjs <rides> <part> <parts> [vehicle] [pieces]
// falls: a minute. beat: so many of the strong beats are felt as a jolt (more than twice the weight) within a tenth of a second, in brackets by chance. tune: how often it goes up where the
// melody rises and down where it falls, in brackets by chance. off: how early or late a jolt is, the middle half of them. lost: how much of the time he is more than half a second away from the beat
import { Concert } from '../src/concert.js';
import { Sim, STEP } from '../src/sim.js';
import { bikeById } from '../src/bikes.js';
import { SCORE, LENGTH, melody } from '../src/scores.js';
import { WORLDS } from '../src/levels.js';
import { steer, rng } from './bot.mjs';

const near = (l, t) => { let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; l[m] <= t ? a = m : b = m; } return Math.abs(l[a] - t) < Math.abs(l[b] - t) ? l[a] - t : l[b] - t; };
export function play(track, spec, seed, who = 'person', watch = null) { // one ride from the first note to the last
  const D = rng(seed), W = Math.round(0.08 / STEP), q = { falls: 0, jolts: [], way: [], clock: 0, done: false, air: 0, lost: 0, fast: 0 }; let shake = 0, idle = 0, wait = 8;
  while (q.clock < LENGTH[track.name] + 25 && !q.done) {
    const s = new Sim(track, spec); for (let i = 0; i < 40; i++) s.step({ gas: 0, brake: 1, lean: 0 }); s.state = 'run'; let hand = [], cmd = { gas: 1, brake: 0, lean: 0 }, n = 0, still = 0, far = s.bike.getPosition().x; const old = [], last = [];
    while (s.state === 'run' && q.clock < LENGTH[track.name] + 25) {
      if (n++ % 3 === 0 && who !== 'gas') { shake = shake * 0.96 + (D() - 0.5) * 0.2; const c = steer(s, track, 99); hand.push({ ...c, gas: 1, brake: 0, lean: Math.max(-1, Math.min(1, c.lean + shake)) }); if (hand.length > 7) cmd = hand.shift(); }
      if (who === 'lazy' && (wait -= STEP) < 0) { idle = 0.4 + D(); wait = 5 + D() * 8; } if (idle > 0) { idle -= STEP; cmd = { ...cmd, gas: 0 }; }
      track.hear(q.clock); s.step(cmd); q.clock += STEP; const p = s.bike.getPosition(), u = s.bike.getLinearVelocity(); if (n % 6 === 0) q.way.push([q.clock, p.x, p.y]); if (!s.grounded) q.air += STEP; if (Math.abs(track.lag(p.x)) > 0.5) q.lost += STEP; q.fast = Math.max(q.fast, u.length());
      old.push([u.x, u.y]); if (old.length > W) { const [x, y] = old.shift(), T = W * STEP; last.push([q.clock - T / 2, Math.hypot(u.x - x, u.y - y + track.g * T) / T / track.g]); }
      if (p.x > far + 0.05) { far = p.x; still = 0; } else if (++still > 480) s.crash('stuck'); watch?.(s, q, cmd);
    }
    for (let i = 5; i < last.length - 5; i++) { const g = last[i]; if (g[1] < 2 || last.slice(i - 5, i + 6).some(z => z[1] > g[1])) continue; const k = q.jolts.at(-1); if (!k || g[0] - k[0] > 0.12) q.jolts.push(g); else if (g[1] > k[1]) q.jolts[q.jolts.length - 1] = g; }
    if (s.state === 'done') q.done = true; else if (q.clock < LENGTH[track.name] + 24) { q.falls++; (q.where ||= []).push([+q.clock.toFixed(1), s.events[0]?.why || s.events.map(e => e.type).join()]); for (let i = 0; i < 60; i++) q.clock += STEP; track.hear(q.clock); track.again(); }
  }
  return q;
}
export function match(q, name, shift = 0) { // how well what one feels fits the piece; shift: against another place in the music, to see what chance alone would do
  const l = melody(name).map(n => ({ ...n, t: n.t + shift })), T = q.jolts.map(f => f[0]), end = q.clock, at = t => { let a = 0, b = q.way.length - 1; while (b - a > 1) { const m = (a + b) >> 1; q.way[m][0] <= t ? a = m : b = m; } return q.way[a]?.[2]; }; let hit = 0, n = 0, right = 0, all = 0; const off = [];
  for (const k of l) if (k.beat >= 0.5 && k.t > 2.5 && k.t < end - 1) { n++; const d = near(T, k.t); if (Math.abs(d) < 0.1) hit++; if (Math.abs(d) < 0.35) off.push(d); }
  for (let i = 1; i < l.length; i++) { const d = l[i].p - l[i - 1].p; if (Math.abs(d) < 2 || l[i].t - l[i - 1].t < 0.25 || l[i - 1].t < 2.5 || l[i].t > end) continue; const h = at(l[i].t) - at(l[i - 1].t); all++; if (Math.sign(h) === Math.sign(d) && Math.abs(h) > 0.15) right++; }
  return { hit, n, right, all, off };
}
if (process.argv[1]?.endsWith('concert.mjs')) {
  const [rides = 2, part = 0, parts = 1, id = 'flitzer', only] = process.argv.slice(2), spec = bikeById(id), all = WORLDS.map(w => SCORE[w.id]).filter((n, i, a) => a.indexOf(n) === i).filter((n, i) => only ? only.split(',').includes(n) : i % +parts === +part), sum = {}, KEYS = ['hit', 'n', 'right', 'all'], p = (a, b) => Math.round(a / b * 100);
  for (const name of all) for (const who of ['gas', 'person', 'lazy']) {
    const w = WORLDS.findIndex(w => SCORE[w.id] === name), m = { falls: 0, min: 0, hit: 0, n: 0, right: 0, all: 0, hit0: 0, n0: 0, right0: 0, all0: 0, off: [], done: 0, air: 0, m: 0, low: 0, high: 0, lost: 0, fast: 0, jolts: 0 };
    for (let k = 0; k < +rides; k++) {
      const t = new Concert(name, w, spec, k * 91 + 7), q = play(t, spec, k + 1, who); m.falls += q.falls; m.min += q.clock / 60; m.jolts += q.jolts.length; m.done += q.done; m.air += q.air; m.lost += q.lost; m.fast = Math.max(m.fast, q.fast); m.m += q.way.at(-1)[1]; for (const z of q.way) { m.low = Math.min(m.low, z[2] - 24); m.high = Math.max(m.high, z[2] - 24); }
      const a = match(q, name); for (const z of KEYS) m[z] += a[z]; m.off.push(...a.off); for (const s of [0.37, -0.45, 3.31, -2.7, 7.6]) { const b = match(q, name, s); for (const z of KEYS) m[z + '0'] += b[z]; }
    }
    const o = m.off.sort((a, b) => a - b), at = k => (o[Math.floor(k * (o.length - 1))] || 0).toFixed(2); console.log(name.padEnd(14), who.padEnd(7), `falls ${(m.falls / m.min).toFixed(1)}`, `beat ${p(m.hit, m.n)} % (${p(m.hit0, m.n0)})`, `tune ${p(m.right, m.all)} % (${p(m.right0, m.all0)})`, `off ${at(0.25)}..${at(0.75)}`, `lost ${p(m.lost, m.min * 60)} %`, `jolts ${Math.round(m.jolts / m.min)}/min`, `air ${p(m.air, m.min * 60)} %`, `${(m.m / m.min / 60).toFixed(1)} m/s, at most ${m.fast.toFixed(0)}`, `${Math.round(m.low)}..${Math.round(m.high)} m`, m.done < +rides ? `NOT DONE ${+rides - m.done}` : '');
    const S = sum[who] ||= { falls: 0, min: 0, hit: 0, n: 0, right: 0, all: 0, hit0: 0, n0: 0, right0: 0, all0: 0 }; for (const z in S) S[z] += m[z];
  }
  for (const who in sum) { const S = sum[who]; console.log('ALL', who, `falls a minute ${(S.falls / S.min).toFixed(2)}, beat ${p(S.hit, S.n)} % (chance ${p(S.hit0, S.n0)}), tune ${p(S.right, S.all)} % (chance ${p(S.right0, S.all0)})`); }
}
