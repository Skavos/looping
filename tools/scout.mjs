// The skilled test rider. It tries thousands of short manoeuvres, keeps the best way to every place and goes on from there.
// It follows the pen that drew the track, so it also finds its way upward, backward and through a shaft.
//   node tools/scout.mjs <track numbers> <seconds each> [bike] [show]      learns and writes tools/plans/<id>.json
import { Sim } from '../src/sim.js';
import { rng, steer, ride, CELL } from './bot.mjs';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = x => Math.max(-1, Math.min(1, x));

// in the files a ride is one short text: steps, gas or brake (h: the soft brake of the simple rider), kind, value
export const packTape = l => l.map(m => `${m.n}${m.b === 1 ? 'b' : m.b ? 'h' : m.g ? 'g' : 'o'}${m.k[0]}${m.k === 'land' ? 'd' : +m.v}`).join(' '); // every digit counts, a rounded value ends elsewhere
export const unpackTape = s => s.split(' ').map(q => { const [, n, p, k, v] = /^(\d+)([bhgo])([lt])(.+)$/.exec(q); return { n: +n, g: p === 'g' ? 1 : 0, b: p === 'b' ? 1 : p === 'h' ? 0.6 : 0, k: v === 'd' ? 'land' : k === 't' ? 'turn' : 'lean', v: v === 'd' ? 0 : +v }; });

// one move: { n: steps, g: gas, b: brake, k: kind, v: how far to lean or which angle to hold }
export function command(sim, track, m) {
  if (m.k === 'lean') return { gas: m.g, brake: m.b, lean: m.v };
  const ang = sim.bike.getAngle(), om = sim.bike.getAngularVelocity(), want = m.k === 'turn' ? m.v : below(sim, track);
  return { gas: m.g, brake: m.b, lean: want == null ? 0 : clamp(-(wrap(want - ang) * 3 - om * 0.35)) };
}
const grids = new WeakMap();
function grid(track) { // the pieces of line by square metre
  let m = grids.get(track); if (m) return m; m = new Map();
  for (const s of track.strips) for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.5) || 1; for (let k = 0; k <= n; k++) { const key = Math.floor(a.x + (b.x - a.x) * k / n) * 4096 + Math.floor(a.y + (b.y - a.y) * k / n); if (!m.has(key)) m.set(key, []); const l = m.get(key); if (!l.includes(s[i])) l.push(Object.assign(s[i], { from: a })); } }
  grids.set(track, m); return m;
}
function below(sim, track) { // the slope of the line it stands on or will come down on
  const p = sim.bike.getPosition(), u = sim.bike.getLinearVelocity(), m = grid(track), g = track.gravity;
  for (let t = sim.grounded ? 0 : 0.04; t < 2.2; t += 0.04) {
    const x = p.x + u.x * t, y = p.y + u.y * t - g * t * t / 2 - 0.4; let best = null, near = 0.75;
    for (const dx of [0, -1, 1]) for (const dy of [0, -1]) for (const b of m.get((Math.floor(x) + dx) * 4096 + Math.floor(y) + dy) || []) { const a = b.from, l = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / l / l)), d = Math.hypot(a.x + (b.x - a.x) * k - x, a.y + (b.y - a.y) * k - y); if (d < near) { near = d; best = Math.atan2(b.y - a.y, b.x - a.x); } }
    if (best != null) { if (best > Math.PI / 2) best -= Math.PI; else if (best < -Math.PI / 2) best += Math.PI; return best; }
    if (sim.grounded) return null;
  }
  return 0;
}

// ---- the way: every half metre a point, in the order the pen drew them ----
function wayOf(track) {
  const P = []; for (const s of track.strips) if (!track.walls?.includes(s)) for (const p of s) { const l = P[P.length - 1]; const d = l ? Math.hypot(p.x - l.x, p.y - l.y) : 9; if (d > 14 || l && l.y - p.y > 4.5) for (let q = 0.5; q < d; q += 0.5) P.push({ x: l.x + (p.x - l.x) * q / d, y: l.y + (p.y - l.y) * q / d, wide: true }); if (d >= 0.5) P.push({ x: p.x, y: p.y }); } // a long fall: anywhere across it is fine
  const e = track.end; let n = P.length - 1; while (n > 0 && Math.hypot(P[n].x - e.x, P[n].y - e.y) > 0.6) n--; return P.slice(0, n + 1);
}
function place(P, k, x, y, reach) { // how far along the way
  let best = -1, d = reach; for (let i = Math.max(0, k - 24), n = Math.min(P.length, k + 60); i < n; i++) { const q = Math.hypot((P[i].x - x) * (P[i].wide ? 0.25 : 1), P[i].y - y + 0.6); if (q < d) { d = q; best = i; } } return best;
}

function begin(track, spec) { const s = new Sim(track, spec); let n = 0; for (let b = s.world.getBodyList(); b; b = b.getNext()) for (let f = b.getFixtureList(); f; f = f.getNext()) names.set(f, ++n); const find = s.world.findNewContacts; s.world.findNewContacts = function () { find.call(this); tidy(s); }; for (let i = 0; i < 40; i++) s.step({ gas: 0, brake: 1, lean: 0 }); s.state = 'run'; return s; }
const things = s => [...s.bodies, ...s.blocks.map(b => b.body), ...s.seesaws.map(b => b.body)];
const KEEP = ['time', 'bite', 'drag', 'clamp', 'air', 'airSpin', 'jumped', 'fly', 'still', 'hung', 'aloft', 'spun', 'glow', 'gain', 'tip', 'tips'];
// what the solver remembers from step to step: with it a ride goes on exactly as if it had never stopped
const POWERS = ['m_impulse', 'm_motorImpulse', 'm_springImpulse'], joints = s => [s.jRear, s.jFront];
function contacts(s) { const l = []; for (let c = s.world.getContactList(); c; c = c.getNext()) if (c.isTouching()) l.push([number(c.getFixtureA()), number(c.getFixtureB()), c.getChildIndexA() * 4096 + c.getChildIndexB(), c.m_manifold.points.slice(0, c.m_manifold.pointCount).map(p => [p.normalImpulse, p.tangentImpulse])]); return l; }
function shot(s) { return { b: things(s).flatMap(b => { const p = b.getPosition(), u = b.getLinearVelocity(); return [p.x, p.y, b.getAngle(), u.x, u.y, b.getAngularVelocity()]; }), z: things(s).map(b => [b.isAwake(), b.m_sleepTime]), f: KEEP.map(k => s[k]), r: { ...s.road }, h: s.hit && { x: s.hit.x, y: s.hit.y }, e: s.came && { x: s.came.x, y: s.came.y }, w: s.swing && { ...s.swing }, l: s.leap && { ...s.leap, n: { x: s.leap.n.x, y: s.leap.n.y } }, up: s.mode.map(m => [m.up, m.side, m.loop]), j: joints(s).map(j => POWERS.map(k => j[k] == null ? null : typeof j[k] === 'number' ? j[k] : { ...j[k] })), c: contacts(s) }; }
const put = (b, p, a) => { b.setTransform(p, a); b.m_sweep.a = b.m_sweep.a0 = a; }; // the engine rounds the angle, to the last digit it has to stay the same
function back(s, q) { // puts everything where it was
  for (const b of things(s)) { const p = b.getPosition(), V = p.constructor; b.setTransform(new V(p.x, p.y + 4000), 0); } s.world.step(0); // lets go of everything first, so that every touch counts anew
  things(s).forEach((b, i) => { const [x, y, a, u, w, o] = q.b.slice(i * 6, i * 6 + 6), V = b.getPosition().constructor; put(b, new V(x, y), a); b.setLinearVelocity(new V(u, w)); b.setAngularVelocity(o); b.setAwake(true); });
  KEEP.forEach((k, i) => s[k] = q.f[i]); Object.assign(s.road, q.r); Object.assign(s.tyre, { x: 0, y: 0, load: 0 }); if (q.h) s.hit = { ...q.h }; s.came = q.e && { ...q.e }; s.swing = q.w && { ...q.w }; s.leap = q.l && { ...q.l }; s.pending = null; s.state = 'run'; s.dead = false;
  if (s.track.loops.length) s.mode.forEach((m, i) => { const [up, side, loop] = q.up[i]; m.side = side; m.loop = loop; if (m.up !== up) { m.up = up; for (let f = s.bodies[i].getFixtureList(); f; f = f.getNext()) f.setFilterData({ groupIndex: 0, categoryBits: 16, maskBits: s.maskFor(f.getUserData(), up) }); } });
  s.world.m_newFixture = true; s.world.step(0); // looks for what it touches here
  joints(s).forEach((j, i) => POWERS.forEach((k, n) => { const v = q.j[i][n]; if (v == null) return; if (typeof v === 'number') j[k] = v; else Object.assign(j[k], v); }));
  things(s).forEach((b, i) => { b.setAwake(q.z[i][0]); b.m_sleepTime = q.z[i][1]; }); // a block at rest sleeps, and it falls asleep at the same moment again
  for (let c = s.world.getContactList(); c; c = c.getNext()) { const old = q.c.find(o => o[0] === number(c.getFixtureA()) && o[1] === number(c.getFixtureB()) && o[2] === c.getChildIndexA() * 4096 + c.getChildIndexB()); for (let i = 0; i < c.m_manifold.pointCount; i++) { const [n, t] = old?.[3][i] || [0, 0]; c.m_manifold.points[i].normalImpulse = n; c.m_manifold.points[i].tangentImpulse = t; } }
}
const names = new WeakMap(), number = f => names.get(f) || 0;
// the order in which touching pieces are worked through depends on where the search was before: always the same order makes a ride repeatable
const whole = c => number(c.getFixtureA()) * 1e12 + number(c.getFixtureB()) * 1e8 + c.getChildIndexA() * 100 + c.getChildIndexB();
function inOrder(first, next, prev, key) { // a linked list, sorted; returns its new head
  const l = []; let ok = true; for (let e = first, was = -1; e; e = e[next]) { const k = key(e); if (k < was) ok = false; was = k; l.push([e, k]); } if (ok) return first;
  l.sort((a, b) => a[1] - b[1]); l.forEach(([e], i) => { e[prev] = l[i - 1]?.[0] || null; e[next] = l[i + 1]?.[0] || null; }); return l[0][0];
}
function tidy(s) {
  for (const b of things(s)) if (b.m_contactList?.next) b.m_contactList = inOrder(b.m_contactList, 'next', 'prev', e => whole(e.contact));
  if (s.world.m_contactList?.m_next) s.world.m_contactList = inOrder(s.world.m_contactList, 'm_next', 'm_prev', whole);
}
function fresh(s) { // the engine guesses ahead where a body will be next, from where it was: begin every move without old guesses
  for (const b of things(s)) { const p = b.getPosition(), a = b === s.bike ? b.getAngle() : b.getAngle() % (Math.PI * 2), V = p.constructor, x = p.x, y = p.y; b.setTransform(new V(x + 4000, y), a); put(b, new V(x, y), a); }
  if (s.blocks.length || s.seesaws.length) s.world.m_newFixture = true; // loose things find each other at once, as after a stop
  s.world.step(0);
}
function play(sim, track, m, each) { let c; fresh(sim); for (let i = 0; i < m.n && sim.state === 'run' && !sim.dead; i++) { if (i % 3 === 0) c = command(sim, track, m); tidy(sim); sim.step(c); each?.(sim); } }

// the ride from start to goal, exactly as in the game
export function follow(track, spec, tape, each) {
  const s = begin(track, spec); for (const m of tape) { play(s, track, m, each); if (s.state !== 'run') break; }
  for (let i = 0; i < 240 && s.state === 'run'; i++) { s.step({ gas: 1, brake: 0, lean: 0 }); each?.(s); }
  return { ok: s.state === 'done', time: s.time, x: s.bike.getPosition().x, y: s.bike.getPosition().y, sim: s };
}

// a ride of the simple rider, written down move by move
function written(track, spec, plan) {
  const s = begin(track, spec), l = []; for (let n = 0; s.state === 'run' && n < 3000; n++) { const c = Math.max(0, Math.min(plan.v.length - 1, Math.floor(s.bike.getPosition().x / CELL))), q = steer(s, track, plan.v[c], plan.a[c]), m = { n: 3, g: q.gas, b: q.brake, k: 'lean', v: +q.lean.toFixed(3) }; l.push(m); play(s, track, m); } return l;
}

// Another vehicle shows the way: its run (places and angles, 15 a second) is ridden after, not copied. ease: how much faster than the guide one may be
function after(run, ease) {
  const G = run.map((q, i) => { const p = run[Math.max(0, i - 1)], n = run[Math.min(run.length - 1, i + 1)], t = (Math.min(run.length - 1, i + 1) - Math.max(0, i - 1)) / 15 || 1; return { x: q[0], y: q[1], a: q[2], v: Math.hypot(n[0] - p[0], n[1] - p[1]) / t }; }); let at = 0;
  return s => {
    const p = s.bike.getPosition(), u = s.bike.getLinearVelocity(), v = Math.hypot(u.x, u.y); let d = 1e9, best = at; for (let i = at; i < Math.min(G.length, at + 22); i++) { const q = Math.hypot(G[i].x - p.x, G[i].y - p.y) + (i - at) * 0.02; if (q < d) { d = q; best = i; } } at = best;
    if (at >= G.length - 2) return { n: 9, g: 1, b: 0, k: 'land', v: 0 }; const ahead = G[Math.min(G.length - 1, at + 2)], most = Math.max(G[at].v, ahead.v) * ease;
    return { n: 9, g: v < most ? 1 : 0, b: v > most + 2.5 ? 1 : 0, k: 'turn', v: +wrap(ahead.a).toFixed(2) };
  };
}

export function scout(track, spec, { secs = 20, seed = 1, tape = null, guides = [], enough = 0, onFail } = {}) {
  const R = rng(seed), P = wayOf(track), goal = P.length - 1, until = Date.now() + secs * 1000, rows = P.map(() => new Map()), sim = begin(track, spec); sim.crash = () => { sim.dead = true; };
  let first = 0, claimed = 0, kept = 0, done = null, far = 0, tries = 0, root = { k: 0, q: shot(sim), up: null, m: null, t: 0 };
  const note = n => { // keeps the fastest way to every state worth telling apart
    const b = n.q.b, sp = Math.hypot(b[3], b[4]), id = `${Math.round(sp / 3)}|${b[3] < 0 ? 1 : 0}|${Math.round(wrap(b[2]) / 0.6)}|${Math.round(b[5] / 3)}`, row = rows[n.k], old = row.get(id); n.score = n.t - sp * 0.05;
    if (!old || n.t < old.t - 1e-6) { row.set(id, n); if (n.k > far) far = n.k; return true; } return false;
  };
  note(root);
  const list = n => { const l = []; for (; n?.m; n = n.up) l.push(n.m); return l.reverse(); };
  const seedWith = (moves, tell) => { // a way that is known already, or one that is found while riding
    const s = begin(track, spec); let n = root, k = 0; for (let i = 0; tell ? i < 1200 : i < moves.length; i++) { const m = tell ? tell(s) : moves[i]; play(s, track, m); if (s.state === 'done') { const e = { k: goal, t: s.time, up: n, m, done: true }; if (!done || e.t < done.t) done = e; return true; } if (s.state !== 'run') return false; const p = s.bike.getPosition(), at = place(P, k, p.x, p.y, 7); if (at >= 0) k = at; n = { k, q: shot(s), up: n, m, t: s.time, true: true }; note(n); }
    return false;
  };
  if (tape) seedWith(tape);
  for (const run of guides) for (const ease of [1, 1.12, 1.3, 1.6, 9]) seedWith(null, after(run, ease));
  const pick = () => {
    const top = done ? goal : far; for (let i = 0; i < 30; i++) { const k = Math.max(0, Math.floor(!done && R() < 0.75 ? top - R() * R() * 24 : R() * (top + 1))), row = rows[k]; if (!row?.size) continue; const all = [...row.values()].sort((a, b) => a.score - b.score); return all[Math.floor(all.length * R() ** 2.2)]; }
    return root;
  };
  while (Date.now() < until) {
    let n = pick(); back(sim, n.q); const deep = 1 + Math.floor(R() * 4);
    for (let d = 0; d < deep; d++) {
      const kind = R(), r = R(), flat = sim.bike.getAngle(), a = P[n.k], z = P[Math.min(goal, n.k + 5)], fore = Math.cos(flat) * (z.x - a.x) + Math.sin(flat) * (z.y - a.y) < -0.3 ? 0.15 : 0.72, m = { n: 12 + Math.floor(R() * R() * 72), g: r < fore ? 1 : 0, b: r > (fore < 0.5 ? 0.6 : 0.86) ? 1 : 0, ...(kind < 0.45 ? { k: 'land', v: 0 } : kind < 0.75 ? { k: 'lean', v: [-1, -0.6, 0, 0, 0.6, 1][Math.floor(R() * 6)] } : { k: 'turn', v: +wrap(flat + (R() - 0.5) * 3).toFixed(2) }) };
      let k = n.k, miss = 0; tries++;
      play(sim, track, m); if (sim.state === 'run') fresh(sim); if (sim.dead || sim.state === 'crashed') break; const p = sim.bike.getPosition();
      if (sim.state === 'done') { const e = { k: goal, t: sim.time, up: n, m, done: true }; first ||= tries; if (!done || e.t < done.t) { claimed++; const l = list(e), real = follow(track, spec, l); if (!real.ok) onFail?.(e); if (real.ok) { kept++; e.t = real.time; if (!done || e.t < done.t) { done = e; seedWith(l); } } else if (R() < 0.5) seedWith(l); } break; } // only what also works without a stop counts
      const at = place(P, k, p.x, p.y, 7); if (at < 0) break; k = at; const next = { k, q: shot(sim), up: n, m, t: sim.time }; if (done && next.t > done.t) break; if (!note(next)) break; n = next;
    }
  }
  const moves = done ? list(done) : list([...rows[far].values()].sort((a, b) => a.t - b.t)[0]), r = follow(track, spec, moves);
  return { first, ok: !!done && r.ok, time: r.time, tape: moves, far, goal, at: P[far], tries, claimed, real: kept };
}

if (process.argv[1]?.endsWith('scout.mjs')) {
  const { LEVELS, trackOf } = await import('../src/levels.js'), { bikeById } = await import('../src/bikes.js'), { RUNS } = await import('../src/runs.js'), { loose } = await import('../src/store.js'), fs = await import('node:fs'), [which, secs = 20, bike = 'flitzer', only] = process.argv.slice(2);
  for (const i of which === 'all' ? LEVELS.map((_, i) => i) : which.split(',').map(Number)) {
    const t = trackOf(i), file = `tools/plans/${LEVELS[i].id}.json`; let old = null; try { old = JSON.parse(fs.readFileSync(file)); } catch { /* new */ } if (old?.x !== t.end.x) old = null;
    const was = old?.tape, before = RUNS[LEVELS[i].id]; if (was && bike === 'flitzer') { const f = follow(t, bikeById(bike), unpackTape(was)); old.time = f.ok ? f.time : 999; if (!f.ok) old.tape = null; } // no longer true, but as far as it goes it still shows the way, and so does the recorded ride
    if (old?.plan && !old.tape && bike === 'flitzer' && !ride(t, bikeById(bike), old.plan).ok) old.time = 999;
    let known = old && bike === 'flitzer' ? was && unpackTape(was) || old.plan && written(t, bikeById(bike), old.plan) : null;
    const r = scout(t, bikeById(bike), { secs: +secs, seed: i + 1 + Date.now() % 1000, tape: known, guides: before ? [loose(before[1])] : [] });
    console.log(i, LEVELS[i].name.padEnd(16), bike, r.ok ? 'OK' : 'FAIL', r.time.toFixed(2), old ? `before ${old.time.toFixed(2)}` : '', r.ok ? `${r.tape.length} moves` : `at ${r.at.x.toFixed(0)},${r.at.y.toFixed(0)}`, `${r.tries} tries${r.first ? `, first way after ${r.first}` : ''}`); // the first way: how hard the track is
    if (r.ok && !only && bike === 'flitzer' && (!old || r.time < old.time - 0.005)) fs.writeFileSync(file, JSON.stringify({ x: t.end.x, time: r.time, tape: packTape(r.tape), plan: old?.plan }));
  }
}
export { begin, shot, back, play, tidy, fresh }; // for checks
