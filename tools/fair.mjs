// How hard is a goal for a person, and is one vehicle better off than another? The skilled rider (scout.mjs) finds ways no hand can repeat, on some tracks more than on others.
// This rider knows the way, too, but his hand follows late and is never quite still. He tries each track in several manners, from careful to full gas, and then practises the two best.
//   node tools/fair.mjs learn <part> <parts> <seconds each> <file> <files>    shows the skilled rider where the person was faster
//   node tools/fair.mjs write <files>    turns the rides of Flitzer and Blitz into the goals of both classes (src/times.js, src/goals.js), stricter ones too: only if the player asks for it; earned stars stay
//   node tools/fair.mjs ride <part> <parts> <rounds of practice> <file> <vehicles> [tracks] [seconds]   writes line by line, goes on where the file ends
import fs from 'node:fs';
import { Sim } from '../src/sim.js';
import { LEVELS, trackOf } from '../src/levels.js';
import { bikeById } from '../src/bikes.js';
import { RUNS } from '../src/runs.js';
import { loose, tight } from '../src/store.js';
import { steer, rng } from './bot.mjs';
import { scout, follow, packTape, unpackTape } from './scout.mjs';
import { goals, writeTimes, writeGoals } from './goals.mjs';

const LATE = 5, SHAKY = 0.2, EVERY = 10, METRES = 6, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = x => Math.max(-1, Math.min(1, x)); // the hand follows after 5 times 25 ms: shorter than a true reaction, for he knows what is coming
// two ways to think, each with a habit h that practice changes place by place: { v: how fast, a: how much further back or forward, u: use what only this vehicle can do }
const KNACK = { hop: s => s.grounded && { gas: 1, brake: 1 }, shot: s => s.aloft > 0.06 && !s.fired && { gas: 0, brake: 1 } }; // which hold of the thumbs calls it, and when
const knackOf = spec => Object.keys(KNACK).find(k => spec[k]), use = (spec, h, c, s, cmd) => { const k = h.u[c] && KNACK[knackOf(spec)]?.(s); return k ? { ...cmd, ...k } : cmd; };
const rideAfter = (run, spec) => { // after a run (places and angles, 15 a second), as somebody does who has seen the ghost: looks ahead by what his hand is late
  const G = run.map((q, i) => { const p = run[Math.max(0, i - 1)], n = run[Math.min(run.length - 1, i + 1)], t = (Math.min(run.length - 1, i + 1) - Math.max(0, i - 1)) / 15 || 1; return { x: q[0], y: q[1], a: q[2], v: Math.hypot(n[0] - p[0], n[1] - p[1]) / t }; }), last = G.length - 1;
  return { size: Math.ceil(G.length / EVERY), mind: h => { let at = 0; return s => { const p = s.bike.getPosition(), u = s.bike.getLinearVelocity(), v = Math.hypot(u.x, u.y); let d = 1e9, best = at; for (let i = at; i < Math.min(G.length, at + 22); i++) { const q = Math.hypot(G[i].x - p.x, G[i].y - p.y) + (i - at) * 0.02; if (q < d) { d = q; best = i; } } at = best;
    const z = G[Math.min(last, at + 3)], c = Math.floor(at / EVERY), most = Math.max(G[at].v, z.v) * h.v[c]; return use(spec, h, c, s, { gas: v < most || at >= last - 2 ? 1 : 0, brake: v > most + 2.5 && at < last - 2 ? 1 : 0, lean: clamp(-(wrap(z.a + h.a[c] - s.bike.getAngle()) * 3 - s.bike.getAngularVelocity() * 0.35)) }); }; } };
};
const rideAlong = (track, spec) => ({ size: Math.ceil((track.end.x + 20) / METRES), mind: h => s => { const c = Math.max(0, Math.min(h.v.length - 1, Math.floor(s.bike.getPosition().x / METRES))); return use(spec, h, c, s, steer(s, track, spec.top * h.v[c], h.a[c])); } }); // along the line in front of him
export function attempt(track, spec, mind, seed, max, rec) {
  const D = rng(seed), s = new Sim(track, spec), hand = []; for (let i = 0; i < 40; i++) s.step({ gas: 0, brake: 1, lean: 0 }); s.state = 'run'; let shake = 0, cmd = { gas: 1, brake: 0, lean: 0 }, n = 0, far = -1e9, still = 0, late = LATE;
  while (s.state === 'run' && s.time < max) { if (n++ % 3 === 0) { shake = shake * 0.96 + (D() - 0.5) * SHAKY; if (D() < 0.02) late = LATE - 1 + Math.floor(D() * 4); const c = mind(s); hand.push({ ...c, lean: clamp(c.lean + shake) }); while (hand.length > late) cmd = hand.shift(); } s.step(cmd); rec?.(s); const x = s.bike.getPosition().x; if (x > far + 0.05) { far = x; still = 0; } else if (++still > 900 && !track.ways?.some(w => w.back !== undefined && x > w.x0 && x < w.x1)) break; }
  return s.state === 'done' ? s.time : 0;
}
// n tries in one manner, falls count as endless: what he reaches in one of four is what he can do
// max: a try that takes longer is of no use any more, and once too many have failed the rest is not ridden. Both only save time
function tryOut(track, spec, way, h, from, n, max, whole) { const r = [], need = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const t = attempt(track, spec, way.mind(h), from + i * 101, max); if (t) r.push([t, from + i * 101]); if (!whole && r.length + n - 1 - i < need) break; } r.sort((a, b) => a[0] - b[0]); return { r, s: r[need - 1]?.[0] ?? 1000 - r.length * 100 }; }
export function practise(track, spec, runs, max, rounds = 36, seed = 1) {
  const D = rng(seed), L = []; const flat = (w, v) => ({ v: Array(w.size).fill(v), a: Array(w.size).fill(0), u: Array(w.size).fill(0) }), add = (name, way, v) => { const h = flat(way, v); L.push({ name, way, h, ...tryOut(track, spec, way, h, 1000, 8, max) }); };
  runs.forEach((run, i) => { const w = rideAfter(run, spec); for (const e of [0.85, 1, 1.2, 9]) add(`${'abc'[i]}${e}`, w, e); }); const w = rideAlong(track, spec); for (const p of [0.45, 0.6, 0.75, 0.9, 1.1]) add(`s${p}`, w, p);
  L.sort((a, b) => a.s - b.s); const best = L.slice(0, 2);
  for (const b of best) for (let k = 0; k < rounds; k++) { const h = { v: [...b.h.v], a: [...b.h.a], u: [...b.h.u] }; for (let c = Math.floor(D() * b.way.size), e = c + 1 + Math.floor(D() * 3); c < Math.min(e, b.way.size); c++) { if (knackOf(spec) && D() < 0.35) h.u[c] = 1 - h.u[c]; else if (D() < 0.6) h.v[c] = b.name[0] === 's' ? 0.3 + D() * 0.8 : D() < 0.3 ? 9 : 0.6 + D() * 0.8; else h.a[c] = (D() - 0.45) * 0.8; } const q = tryOut(track, spec, b.way, h, 2000 + k * 7, 8, Math.min(max, b.s)); if (q.s < b.s) Object.assign(b, { h, ...q }); }
  const end = best.map(b => ({ name: b.name, way: b.way, h: b.h, ...tryOut(track, spec, b.way, b.h, 90000, 40, max, true) })).sort((a, b) => a.s - b.s); return { raw: L.map(q => [q.name, q.r.map(z => +z[0].toFixed(2))]), end };
}

const [job, ...rest] = process.argv.slice(2);
if (process.argv[1]?.endsWith('fair.mjs') && job === 'ride') {
  const [part, parts, rounds] = rest.map(Number), [, , , out, bikes, tracks, secs = 2] = rest, only = tracks && tracks !== 'alle' ? tracks.split(',') : null, had = new Set((fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(Boolean) : []).map(l => { const r = JSON.parse(l); return r.bike + r.id; })), blitz = JSON.parse(fs.readFileSync('public/geister/blitz.json'));
  let k = 0; for (const id of bikes.split(',')) LEVELS.forEach((l, i) => { if (only && !only.includes(l.id) || k++ % parts !== part || had.has(id + l.id)) return;
    const t = trackOf(i), spec = bikeById(id), known = { flitzer: RUNS[l.id], blitz: blitz[l.id] }, runs = [], write = go => { const run = [], time = go(s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } }); return [time, run]; }; let opt = known[id]?.[0] || 0;
    if (opt) runs.push(loose(known[id][1])); else { const r = scout(t, spec, { secs: +secs, seed: i * 31 + 7, guides: [loose(known.flitzer[1]), loose(known.blitz[1])] }); if (r.ok) { runs.push(write(rec => follow(t, spec, r.tape, rec).time)[1]); opt = r.time; } }
    const max = Math.max(opt, known.flitzer[0]) * 1.8 + 4, { raw, end } = practise(t, spec, runs, max, rounds, i + 1), b = end[0], line = { bike: id, id: l.id, opt: +opt.toFixed(2), how: b.name, n: 40, t: b.r.map(q => +q[0].toFixed(2)), raw };
    if (b.r.length && b.r[0][0] < opt - 0.02) line.run = tight(write(rec => attempt(t, spec, b.way.mind(b.h), b.r[0][1], max, rec))[1]); // faster than the skilled one: a way he never found
    fs.appendFileSync(out, JSON.stringify(line) + '\n'); });
}

// Where he was faster than the skilled rider, that one learns the way from him: first this, then record.mjs and ghosts.mjs write, then write
if (process.argv[1]?.endsWith('fair.mjs') && job === 'learn') {
  const [part, parts, secs] = rest.map(Number), out = rest[3], rows = rest.slice(4).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)).map(l => JSON.parse(l)).filter(r => r.run && r.t[0] < r.opt * 0.985), blitz = JSON.parse(fs.readFileSync('public/geister/blitz.json'));
  rows.forEach((l, k) => { if (k % parts !== part) return; const i = LEVELS.findIndex(q => q.id === l.id), t = trackOf(i), spec = bikeById(l.bike), file = `tools/plans/${l.id}.json`, plan = l.bike === 'flitzer' && JSON.parse(fs.readFileSync(file)), old = l.bike === 'flitzer' ? RUNS[l.id] : blitz[l.id];
    const r = scout(t, spec, { secs, seed: i * 17 + 3, tape: plan?.tape && unpackTape(plan.tape), guides: [loose(l.run), loose(old[1])] }), better = r.ok && r.time < l.opt - 0.005 || l.t[0] < l.opt - 0.005; console.log(l.bike, l.id, l.opt, 'person', l.t[0], 'now', r.ok ? r.time.toFixed(2) : '-', better ? '' : 'no better'); if (!better) return;
    if (plan && !(r.ok && r.time <= plan.time)) fs.writeFileSync(file, JSON.stringify({ ...plan, person: [l.t[0], l.run] }));
    else if (plan) fs.writeFileSync(file, JSON.stringify({ x: t.end.x, time: r.time, tape: packTape(r.tape), plan: plan.plan, person: l.t[0] < r.time - 0.005 ? [l.t[0], l.run] : undefined }));
    else if (l.t[0] < r.time - 0.005) fs.appendFileSync(out, JSON.stringify({ bike: l.bike, id: l.id, t: l.t[0], run: l.run }) + '\n'); // then the person's own ride is the rival
    else { const run = [], f = follow(t, spec, r.tape, s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } }); fs.appendFileSync(out, JSON.stringify({ bike: l.bike, id: l.id, t: Math.round(f.time * 1000) / 1000, run: tight(run) }) + '\n'); } });
}

// Three stars: what he reaches in one of about seven tries, falls included. Two stars: a ride that arrives at a usual pace. Never too near the master time, see goals.mjs.
// known: where he hardly ever arrives, arriving is the feat, so the goals so far stay and leave time enough
// CUT: a way past most of the track, and what the whole way takes. Three stars still go to whoever rides all of it, only the master time asks for the short one
const CUT = { flitzer: { block3: 17.5 }, blitz: { block3: 20.2, regenbogen1: 14.6 } };
export const goalsFrom = (r, opt, known) => {
  const all = CUT[r.bike]?.[r.id]; if (all) return goals(opt, [all * 1.3, all * 1.55]); const t = r.t, need = Math.round(r.n * 0.15), mid = t[t.length >> 1]; if (t.length < need && known) return goals(opt, [Math.max(known[0], opt * 1.35), Math.max(known[1], opt * 1.7)]);
  return goals(opt, [t[need - 1] || opt * 1.3, (mid || opt * 1.3) * 1.12]);
};
if (process.argv[1]?.endsWith('fair.mjs') && job === 'write') {
  const { TIMES } = await import('../src/times.js'), { GOALS } = await import('../src/goals.js'), blitz = JSON.parse(fs.readFileSync('public/geister/blitz.json')), all = { flitzer: { ...TIMES }, blitz: { ...GOALS.blitz } }, few = []; let n = 0;
  for (const f of rest) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l); if (!all[r.bike]) continue; const q = [all[r.bike][r.id]].flat(); if (r.t.length < r.n * 0.15) few.push(`${r.bike} ${r.id} ${r.t.length}`); all[r.bike][r.id] = goalsFrom(r, (r.bike === 'blitz' ? blitz : RUNS)[r.id][0], q.length > 1 ? q : [q[0], q[0] * 1.2]); n++; }
  writeTimes(all.flitzer); writeGoals({ blitz: all.blitz }); console.log(`${n} goals; hardly ever arrives, goal kept: ${few.join(', ') || 'none'}`);
}
