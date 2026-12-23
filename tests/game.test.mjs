import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../src/sim.js';
import { BIKES } from '../src/bikes.js';
import { LEVELS, PIECES, trackOf, buildOwn, encode, decode, guessPar } from '../src/levels.js';
import { TIMES } from '../src/times.js';
import { RUNS } from '../src/runs.js';
import { ride } from '../tools/bot.mjs';

const plan = id => JSON.parse(fs.readFileSync(new URL(`../tools/plans/${id}.json`, import.meta.url))).plan;

test('every track can be finished with the first vehicle, within the time for three stars', () => {
  LEVELS.forEach((l, i) => {
    const r = ride(trackOf(i), BIKES[0], plan(l.id));
    assert.ok(r.ok, `${l.id} not finished`);
    assert.ok(r.time <= TIMES[l.id][0], `${l.id}: ${r.time.toFixed(2)} s, three stars at ${TIMES[l.id][0]} s`);
  });
});

test('every track has star times in the right order and a ghost', () => {
  for (const l of LEVELS) { const [three, two] = TIMES[l.id]; assert.ok(three > 0 && two > three, l.id); assert.ok(RUNS[l.id]?.[1].length > 50, l.id); }
});

test('the first track forgives beginners: holding gas is enough', () => {
  const s = new Sim(trackOf(0), BIKES[0]); s.state = 'run';
  while (s.state === 'run' && s.time < 30) s.step({ gas: 1, brake: 0, lean: 0 });
  assert.equal(s.state, 'done');
});

test('a stuck bike counts as a crash and never hangs forever', () => {
  let r = 5; const rnd = n => (r = (r * 16807) % 2147483647) % n;
  for (let n = 0; n < 60; n++) {
    const pieces = Array.from({ length: 1 + rnd(12) }, () => [PIECES[rnd(PIECES.length)][0], rnd(3)]), s = new Sim(buildOwn(pieces, rnd(8)), BIKES[rnd(BIKES.length)]); s.state = 'run';
    let still = 0; while (s.state === 'run' && s.time < 40) { s.step({ gas: 1, brake: 0, lean: 0 }); still = s.speed < 0.05 && s.grounded ? still + 1 : 0; assert.ok(still < 500, pieces.join(' ')); }
  }
});

test('own tracks survive the way through their code', () => {
  for (const [k] of PIECES) for (const size of [0, 1, 2]) { const m = { world: 3, pieces: [['g', 1], [k, size]], par: 12.3 }, d = decode(encode(m)); assert.deepEqual([d.world, d.pieces, d.par], [m.world, m.pieces, m.par]); assert.ok(guessPar(buildOwn(m.pieces, 3)) > 0); }
  for (const bad of ['', 'quatsch', 'LOOP1-', 'LOOP1-9-g1-10']) assert.ok(!decode(bad), bad);
});

test('damaged saved data is dropped piece by piece, good data stays', async () => {
  const box = { looping: JSON.stringify({ best: { canyon1: { t: 12, s: 3, bike: 'flitzer' }, canyon2: { t: 'x' } }, maps: [{ id: 'a' }, { id: 'b', name: 'Meine', world: 1, pieces: [['g', 1]], par: 5 }], bike: 'weg', last: 999, paint: [] }) };
  globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  const { store, save } = await import('../src/store.js');
  assert.deepEqual(Object.keys(store.best), ['canyon1']); assert.deepEqual(store.maps.map(m => m.id), ['b']); assert.equal(store.bike, 'flitzer'); assert.equal(store.last, 0);
  assert.ok(save()); assert.equal(JSON.parse(box.looping).best.canyon1.t, 12);
});
