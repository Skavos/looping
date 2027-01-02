import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Sim, STEP } from '../src/sim.js';
import { BIKES, PAST, bikeById, leadOf, powerOf, GRAVITY, PACE } from '../src/bikes.js';
import { Rainbow } from '../src/rainbow.js';
import { LOOKS } from '../src/toys.js';
import { Track } from '../src/track.js';
import { LEVELS, WORLDS, HANGING, PIECES, DRAWN, drawn, trackOf, buildOwn, encode, decode, guessPar } from '../src/levels.js';
import { TIMES } from '../src/times.js';
import { RUNS } from '../src/runs.js';
import { cloudLine, cloudSign, readCloud } from '../src/cloud.js';
import { Endless, EDITION, KINDS, dice, lay } from '../src/endless.js';
import { SKILL, HEARTS } from '../src/skill.js';
import { Trail, lead } from '../src/trail.js';
import { RATE, pack, unpack, tight, loose } from '../src/store.js';
import { goalsOf } from '../src/records.js';
import { LEGS, TRIES, POINTS, MOST, worth, draw, again as sameRace, over, free, choose, tried, count, soFar, newer, orderOf, table, placeIn, goodRace, liftOf, Rival } from '../src/cup.js';
import { PAIRS } from '../src/pairs.js';
import { Mate, FORM, LOST } from '../src/mate.js';
import { SCORE, LENGTH, TITLE, melody } from '../src/scores.js';
import { Concert } from '../src/concert.js';
import { Bars, invent } from '../src/bars.js';
import { again, hits, LEDGER } from '../src/notes.js';
import { judge } from '../tools/bars.mjs';
import { play, match } from '../tools/concert.mjs';
import { GOALS } from '../src/goals.js';
import { STEEP, HOME, setPace } from '../src/steep.js';
import { ride, steer } from '../tools/bot.mjs';
import { follow, unpackTape } from '../tools/scout.mjs';
import { GALLERY, fileOf, smallOf } from '../src/gallery.js';

const known = id => JSON.parse(fs.readFileSync(new URL(`../tools/plans/${id}.json`, import.meta.url)));
const best = i => { const { plan, tape } = known(LEVELS[i].id); return [tape && follow(trackOf(i), BIKES[0], unpackTape(tape)), plan && ride(trackOf(i), BIKES[0], plan)].filter(r => r?.ok).sort((a, b) => a.time - b.time)[0]; };

test('every track can be finished with the first vehicle, within the time for three stars', () => {
  LEVELS.forEach((l, i) => {
    const r = best(i);
    assert.ok(r, `${l.id} not finished`);
    assert.ok(r.time <= TIMES[l.id][0], `${l.id}: ${r.time.toFixed(2)} s, three stars at ${TIMES[l.id][0]} s`);
  });
});

test('every track has star times in the right order and a ghost', () => {
  for (const l of LEVELS) { const [three, two, master] = TIMES[l.id]; assert.ok(three > 0 && two > three && master < three && RUNS[l.id][0] < master, `${l.id}: ${TIMES[l.id]}`); assert.ok(RUNS[l.id]?.[1].length > 50, l.id); }
});

test('the first track forgives beginners: holding gas is enough', () => {
  const s = new Sim(trackOf(0), BIKES[0]); s.state = 'run';
  while (s.state === 'run' && s.time < 30) s.step({ gas: 1, brake: 0, lean: 0 });
  assert.equal(s.state, 'done');
});

test('on the tracks of Composition 8 gas alone is not enough for the first vehicle: one has to lean or to let go', () => {
  const own = LEVELS.flatMap((l, i) => WORLDS[l.world].id === 'komposition' ? [i] : []); assert.equal(own.length, 5);
  for (const i of own) { const s = settled(trackOf(i), 'flitzer'); run(s, 40, { gas: 1, brake: 0, lean: 0 }); assert.notEqual(s.state, 'done', LEVELS[i].name); }
});

test('every painting hangs on the wall once, the first and the hardest in their places', () => { assert.deepEqual([...HANGING].sort((a, b) => a - b), WORLDS.map((_, i) => i)); assert.equal(HANGING[0], 0); assert.equal(WORLDS[HANGING.at(-1)].id, 'regenbogen'); });

test('a stuck bike counts as a crash and never hangs forever', () => {
  let r = 5; const rnd = n => (r = (r * 16807) % 2147483647) % n;
  for (let n = 0; n < 60; n++) {
    const pieces = Array.from({ length: 1 + rnd(12) }, () => [PIECES[rnd(PIECES.length - 1)][0], rnd(3)]), s = new Sim(buildOwn(pieces, rnd(WORLDS.length)), BIKES[rnd(BIKES.length)]); s.state = 'run';
    let still = 0; while (s.state === 'run' && s.time < 40) { s.step({ gas: 1, brake: 0, lean: 0 }); still = s.speed < 0.05 && s.grounded ? still + 1 : 0; assert.ok(still < 500, pieces.join(' ')); }
  }
});

test('a line drawn with the finger becomes a track that is smooth, survives its code and can be ridden', () => {
  const finger = Array.from({ length: 80 }, (_, i) => ({ x: 8 + i * 0.4, y: 5 + Math.sin(i / 7) * 1.2 + (i % 2) * 0.12 })), text = drawn(finger, { x: 8, y: 5 }); assert.match(text, DRAWN);
  const m = { world: 2, pieces: [['g', 0], ['z', 1, text], ['l', 0]], par: 9 }, d = decode(encode(m)); assert.deepEqual(d.pieces, m.pieces);
  const t = buildOwn(m.pieces, 2), line = t.strips.flat().filter(p => p.x > 10 && p.x < 36); let turn = 0; for (let i = 2; i < line.length; i++) { const a = Math.atan2(line[i - 1].y - line[i - 2].y, line[i - 1].x - line[i - 2].x), b = Math.atan2(line[i].y - line[i - 1].y, line[i].x - line[i - 1].x); turn = Math.max(turn, Math.abs(b - a)); } assert.ok(turn < 0.3, `kink ${turn}`);
  assert.equal(drawn(finger.slice(0, 2), { x: 8, y: 5 }), null); assert.equal(drawn([...finger].reverse(), { x: 8, y: 5 }), null);
  for (const bad of ['LOOP1-2-z1-10', 'LOOP1-2-z1()-10', 'LOOP1-2-z1(0h0h)-10', 'LOOP1-2-g1(ab12)-10']) assert.ok(!decode(bad), bad);
});

test('every world has a painting that is free to use, a ride for the start screen and music', () => {
  const s = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), rides = / list: \[([\d, ]+)\]/.exec(s)[1].split(',').map(Number), there = f => fs.existsSync(new URL('../public/' + f, import.meta.url));
  assert.deepEqual(GALLERY.map(g => g.id), WORLDS.map(w => w.id)); assert.deepEqual(rides.map(i => LEVELS[i].world), WORLDS.map((w, i) => i));
  WORLDS.forEach((w, i) => { assert.ok(there(fileOf(i)) && there(smallOf(i)), w.id); assert.match(GALLERY[i].link, /^https:\/\/(www\.metmuseum\.org|www\.si\.edu|archive\.org\/details|commons\.wikimedia\.org\/wiki\/File:)/); assert.ok(there(`songs/${SCORE[w.id]}.ogg`), 'music for ' + w.id); });
  assert.ok(there(`songs/${SCORE.halle}.ogg`)); assert.equal(new Set(Object.values(SCORE)).size, WORLDS.length + 1, 'a piece of its own for each');
  for (const name of [...Object.values(SCORE), 'chronos', 'specular-city', 'fireworks', 'trance-adventure', 'west-end', 'favorite']) assert.ok(TITLE[name].name && TITLE[name].by, `${name} has a name for the label`);
});

test('own tracks survive the way through their code', () => {
  for (const [k] of PIECES) if (k !== 'z') for (const size of [0, 1, 2]) { const m = { world: 3, pieces: [['g', 1], [k, size]], par: 12.3 }, d = decode(encode(m)); assert.deepEqual([d.world, d.pieces, d.par], [m.world, m.pieces, m.par]); assert.ok(guessPar(buildOwn(m.pieces, 3)) > 0); }
  for (const bad of ['', 'quatsch', 'LOOP1-', `LOOP1-${WORLDS.length}-g1-10`, 'LOOP1-99-g1-10']) assert.ok(!decode(bad), bad);
});

test('damaged saved data is dropped piece by piece, good data stays', async () => {
  const box = { looping: JSON.stringify({ neu: 1, pace: 1, best: { block1: { t: 12, s: 3, bike: 'flitzer' }, canyon2: { t: 'x' } }, maps: [{ id: 'a' }, { id: 'b', name: 'Meine', world: 1, pieces: [['g', 1]], par: 5 }], bike: 'weg', last: 999, design: { flitzer: 'hai', retro: 'weg', weg: 'hai' },
    ride: { seed: 7, x: 300, lives: 5, far: 310, flips: 0, worlds: 1, before: 0, time: 20, jump: 9, run: '1,2,3;oops' }, trip: { seed: 7, ghost: false, pace: 15, bike: 'flitzer', far: 900, run: '1,2,3;4,-5,6', ed: 2 } }) };
  globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  const { store, save } = await import('../src/store.js?with-data');
  assert.deepEqual(Object.keys(store.best), ['block1']); assert.deepEqual(store.design, { flitzer: 'hai' }); assert.deepEqual(store.maps.map(m => m.id), ['b']); assert.equal(store.bike, 'flitzer'); assert.equal(store.last, 0);
  assert.equal(store.waits.flitzer.lives, 5); assert.equal(store.waits.flitzer.run, '', 'a damaged recording costs only the ghost, not the ride'); assert.equal(store.trip.far, 900);
  box.looping = JSON.stringify({ neu: 1, pace: 1, waits: { retro: store.waits.flitzer, flitzer: { ...store.waits.flitzer, lives: 9 }, weg: store.waits.flitzer }, rides: { retro: { block1: { t: 9, s: 2 }, canyon2: { t: -1, s: 2 } }, weg: {}, holz: 3 }, fars: { retro: 500, holz: 'x', weg: 9 }, trip: { ...store.trip, run: 'x' } }); const { store: other } = await import('../src/store.js?damaged'); assert.deepEqual(Object.keys(other.waits), ['retro']); assert.deepEqual(other.rides, { retro: { block1: { t: 0, s: 2, k: 1, o: 9 } } }); assert.deepEqual(other.fars, { retro: 500 }); assert.equal(other.trip, null);
  assert.ok(save()); assert.equal(JSON.parse(box.looping).best.block1.t, 12);
});

test('a vehicle that was made slower keeps its stars, its best times begin anew, and the old ones are not thrown away', async () => {
  const box = { looping: JSON.stringify({ neu: 1, pace: 1, rides: { geist: { block1: { t: 9, s: 3 }, 'map-a': { t: 4, s: 2 } }, super: { block1: { t: 8, s: 3 } }, flitzer: { block1: { t: 11, s: 2 } } } }) }; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  const { store, save, renew } = await import('../src/store.js?slower'), g = store.rides.geist; assert.deepEqual([g.block1.t, g.block1.s, g.block1.o, g['map-a'].t, g['map-a'].s], [0, 3, 9, 0, 2]); assert.equal(store.rides.super.block1.t, 8); assert.equal(store.rides.flitzer.block1.t, 11);
  g.block1 = { ...g.block1, t: 12 }; save(); const { store: next } = await import('../src/store.js?slower-again'); assert.deepEqual([next.rides.geist.block1.t, next.rides.geist.block1.o], [12, 9], 'only once'); assert.equal(renew('geist', { t: 5, s: 1, k: 1 }).t, 5);
});

test('a game saved before the vehicles were told apart keeps everything: stars, times, recorded rides, the endless distance and the ride that waits', () => { // in a process of its own, the store is read once
  const steps = n => ['300,467,0', ...Array.from({ length: n - 1 }, (_, i) => `${4 + i % 9},${-(i % 3)},${i % 2}`)].join(';'), run = steps(149), short = steps(60), ride = { seed: 7, x: 300, lives: 2, far: 310, flips: 0, worlds: 1, before: 0, time: 20, jump: 9, run: '1,2,3;4,5,6' };
  const box = { looping: JSON.stringify({ v: 1, neu: 1, pace: 1, best: { block1: { t: 9.9, s: 3, bike: 'super', run }, canyon2: { t: 11.5, s: 3, bike: 'flitzer', run, v: 1 }, dschungel3: { t: 9, s: 3, bike: 'super', run }, 'map-a': { t: 4, s: 2, bike: 'retro', run: short }, block3: { t: 0, s: 2, bike: 'flitzer' } }, bike: 'super', far: 4200, ride }) };
  const go = (code, full) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = ${JSON.stringify(box)}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { if (${!!full} && k !== 'looping') throw new Error('full'); box[k] = v; } };
    const { store, unpack } = await import('./src/store.js'), r = await import('./src/records.js'); ${code}`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  const q = go(`r.settle(); console.log(JSON.stringify({ store, box, a: r.runOf('super', 'block1'), b: r.runOf('retro', 'map-a'), c: r.runOf('flitzer', 'block1'), goals: [r.goalsOf('super', 'block1'), r.goalsOf('flitzer', 'block1')], stars: r.starsWith('super') }));`);
  assert.deepEqual(['block1', 'canyon2', 'block3', 'map-a'].map(k => q.store.best[k].s), [3, 3, 2, 2], 'the stars that open the garage'); assert.deepEqual(q.a, { run: unpack(run), bike: 'super' }); assert.deepEqual(q.b, { run: unpack(short), bike: 'retro' }); assert.equal(q.c, null);
  assert.equal(q.store.rides.super.block1.t, 9.9); assert.equal(q.store.rides.super.block1.s, 1 + (9.9 <= q.goals[0][1]) + (9.9 <= q.goals[0][0]), 'measured by what this vehicle can do'); assert.equal(q.store.rides.flitzer.canyon2.s, 3); assert.equal(q.stars, q.store.rides.super.block1.s + 1); assert.deepEqual([q.store.rides.flitzer.block3.t, q.store.rides.flitzer.block3.s, q.store.rides.super.dschungel3.t, q.store.rides.super.dschungel3.s], [0, 2, 0, 1], 'rebuilt since: the stars of the Flitzer stay, for the others it is certain only that they arrived');
  assert.deepEqual(q.store.fars, { super: 4200 }); assert.equal(q.store.far, 4200); assert.equal(q.store.waits.super.far, 310); assert.equal(q.store.waits.super.run, ride.run); assert.ok(!('ride' in q.store)); assert.equal(JSON.parse(q.box.looping).best.block1.run, undefined);
  const tight = go(`r.settle(); console.log(JSON.stringify({ box, a: r.runOf('super', 'block1') }));`, true); assert.deepEqual(tight.a.run, unpack(run)); assert.equal((JSON.parse(tight.box.looping).best.block1).run, run, 'no room for the new place: the ride stays where it was');
  const next = go(`r.settle(); const run = Array.from({ length: 128 }, (_, i) => [i, 2, 0]), before = r.enter('super', 'block1', 8.5, 3, run); r.enter('holz', 'block1', 12, 1, [[1, 2, 3]]); r.enter('super', 'block1', 9, 2, [[0, 0, 0]]); console.log(JSON.stringify({ before, best: store.best.block1, s: store.rides.super.block1, h: store.rides.holz.block1, run: r.runOf('super', 'block1'), had: r.forgetRides('block1'), gone: r.runOf('super', 'block1'), left: store.rides.super }));`);
  assert.equal(next.before.t, 9.9); assert.deepEqual([next.best.t, next.best.s, next.best.bike], [8.5, 3, 'super']); assert.deepEqual([next.s.t, next.s.s, next.h.t, next.h.s], [8.5, 3, 12, 1]); assert.deepEqual([next.run.bike, next.run.run.length, next.run.run[9]], ['super', 128, [9, 2, 0]]); assert.ok(next.had && !next.gone && !next.left.block1);
});

test('a game saved while everything rode 1.3 times as fast is turned back into the times of today, once; an older one stays exactly as it is', () => { // in a process of its own, the store is read once
  const go = pace => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
    const run = Array.from({ length: 151 }, (_, i) => [i * 0.6, 5, 0]), { pack, tight, at, today } = await import('./src/store.js?tools'), pace = ${pace}; // ten seconds at 9 m/s
    box.looping = JSON.stringify({ v: 1, neu: 1, ...pace && { pace }, best: { canyon2: { t: 10, s: 3, bike: 'flitzer', v: 1 }, 'map-a': { t: 10, s: 2, bike: 'retro', run: pack(run) }, block1: { t: 0, s: 1, bike: 'flitzer' } }, rides: { flitzer: { canyon2: { t: 10, s: 3, v: 1 } } }, maps: [{ id: 'a', name: 'x', world: 1, pieces: [['g', 1]], par: 10 }], fars: { flitzer: 500 }, far: 500 });
    box['looping-fahrten-flitzer'] = JSON.stringify({ ...pace && { pace }, canyon2: tight(run), broken: '!' });
    const { store, save } = await import('./src/store.js'), r = await import('./src/records.js'); r.settle(); const own = r.runOf('flitzer', 'canyon2').run, early = r.runOf('retro', 'map-a').run; r.enter('flitzer', 'block3', 9, 2, [[1, 2, 3], [4, 5, 6]]); save();
    const { store: again } = await import('./src/store.js?again');
    console.log(JSON.stringify({ store, half: at(own, 5 * (pace || 1)), end: own.length / 15, early: early.length / 15, again, kept: JSON.parse(box['looping-fahrten-flitzer']).canyon2 === tight(own), twice: today(today({ ...pace && { pace }, best: { a: { t: 10 } } })).best.a.t }));`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  for (const [pace, k] of [[1.3, 1.3], [0, 1]]) { const q = go(pace), by = t => Math.round(t * k * 100) / 100; assert.deepEqual([q.store.best.canyon2.t, q.store.best.canyon2.s, q.store.rides.flitzer.canyon2.t, q.store.best['map-a'].t, q.store.best.block1.t, q.store.maps[0].par, q.store.fars.flitzer, q.store.pace], [by(10), 3, by(10), by(10), 0, by(10), 500, 1]);
    assert.ok(Math.abs(q.half[0] - 45) < 0.3, 'halfway through the time the ghost is halfway along'); assert.ok(Math.abs(q.end - 10 * k) < 0.1 && Math.abs(q.early - 10 * k) < 0.1); assert.ok(q.kept); assert.equal(q.again.best.canyon2.t, 10 * k, 'only once'); assert.equal(q.twice, 10 * k); }
});

test('the strong vehicles come last; a vehicle that was open stays open, only a strong one waits again, and that is said once', () => { // in processes of their own, the store is read once
  const strong = BIKES.filter(b => powerOf(b) > 200); assert.deepEqual(BIKES.slice(-4).map(b => b.id), ['blitz', 'super', 'kanone', 'rakete'], 'the cannon among them, it is as good'); assert.ok(BIKES.every((b, i) => !i || b.stars > BIKES[i - 1].stars), 'the garage is sorted by stars'); assert.equal(BIKES[0].stars, 0); assert.ok(BIKES.at(-1).stars <= LEVELS.length * 2.6, 'without three stars everywhere'); assert.ok(BIKES.slice(0, -4).every(b => b.stars < strong[0].stars && b.was >= 0));
  const game = (stars, more) => JSON.stringify({ v: 1, pace: PACE, neu: 1, best: Object.fromEntries(LEVELS.slice(0, stars).map(l => [l.id, { t: 0, s: 1, bike: 'flitzer', v: l.rev }])), ...more });
  const go = text => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = ${text ? `{ looping: ${JSON.stringify(text)} }` : '{}'}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
    const one = await import('./src/store.js'), { has, sum } = await import('./src/records.js'), { BIKES } = await import('./src/bikes.js'), open = BIKES.filter(has).map(b => b.id), first = { bike: one.store.bike, said: one.later, sum: sum() }; one.save(); const two = await import('./src/store.js?again');
    console.log(JSON.stringify({ ...first, open, again: two.store.open, twice: two.later, fars: two.store.fars, copied: one.opened(JSON.parse(box.looping)), old: one.opened({ best: { canyon1: { s: 3 } } }) }));`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  const late = go(game(60, { bike: 'super', fars: { super: 4200 } })); assert.equal(late.sum, 60); assert.deepEqual(late.open, BIKES.filter(b => b.was <= 60 || b.stars <= 60).map(b => b.id)); assert.ok(!late.open.some(id => strong.some(b => b.id === id))); assert.deepEqual([late.bike, late.said, late.twice, late.fars.super], ['flitzer', true, false, 4200], 'what was ridden with it stays'); assert.deepEqual(late.again, late.copied); assert.deepEqual(late.old, ['flitzer'], 'three stars of the old game: nothing that is still here');
  const early = go(game(12, { bike: 'geist' })); assert.deepEqual([early.bike, early.said], ['geist', false], 'the vehicle in use stays'); assert.ok(early.open.includes('geist'));
  const none = go(''); assert.deepEqual([none.open, none.said], [['flitzer'], false]);
});

test('a vehicle that left the garage takes nothing with it: its stars, times and rides count on, what waited goes on with its successor', () => { // in a process of its own, the store is read once
  for (const [id, q] of Object.entries(PAST)) { assert.ok(!BIKES.some(b => b.id === id) && BIKES.some(b => b.id === q.like), id); assert.equal(leadOf(id), leadOf(q.like), 'of the same class'); }
  const wait = { seed: 7, x: 300, lives: 2, far: 310, flips: 0, worlds: 1, before: 0, time: 20, jump: 9, run: '1,2,3;4,5,6' }, c = draw(5, LEVELS.map((_, i) => i), BIKES.map(b => b.id)), race = JSON.parse(JSON.stringify(c)); race.legs[0].bikes = ['chopper', 'roller']; race.legs[1].bikes = ['mond', 'bmx']; race.mine = [12]; race.rode = ['roller']; race.runs = ['']; race.now = { bike: 'mond', used: 1, t: 11, run: '' }; for (const f of race.field) { f[0] = [[10], [11]]; f[1] = [[12], [13]]; }
  const now = newer(JSON.parse(JSON.stringify(race))); assert.ok(!goodRace(race) && goodRace(now)); assert.deepEqual([now.legs[0].bikes, now.legs[1].bikes, now.rode, now.now.bike, now.field[0][0], now.field[0][1]], [['flitzer'], ['libelle', 'bmx'], ['flitzer'], 'libelle', [[10]], [[12], [13]]]);
  const run = Array.from({ length: 180 }, (_, i) => [i, 2, 0]), best = Object.fromEntries(LEVELS.slice(0, 20).map(l => [l.id, { t: 0, s: 3, bike: 'retro', v: l.rev }])), box = { looping: JSON.stringify({ v: 1, neu: 1, pace: 1, best, open: ['flitzer', 'mond', 'retro'], bike: 'mond', rides: { mond: { block1: { t: 12, s: 3, k: 2 } } }, fars: { mond: 900, ninja: 4000 }, waits: { mond: wait, ninja: { ...wait, far: 99 } } }), 'looping-fahrten-mond': JSON.stringify({ pace: 1, block1: tight(run) }) };
  const q = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = ${JSON.stringify(box)}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
    const { store, save } = await import('./src/store.js'), r = await import('./src/records.js'); save(); const { store: again } = await import('./src/store.js?again'); console.log(JSON.stringify({ store, again, sum: r.sum(), best: r.bestOf('flitzer', 'block1'), run: r.runOf('bmx', 'block1'), far: [r.farOf('hexe'), r.farOf('blitz')] }));`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  assert.equal(q.sum, 60); assert.equal(q.store.bike, 'libelle'); assert.deepEqual([q.best.t, q.best.s, q.best.by, q.run.bike, q.run.run.length], [12, 3, 'mond', 'mond', 180]); assert.deepEqual(q.far, [900, 4000]);
  assert.equal(q.store.waits.libelle.far, 310); assert.ok(!q.store.waits.mond); assert.equal(q.store.waits.ninja.far, 99, 'his successor is still locked: it waits'); assert.deepEqual(q.again, q.store, 'read once more, nothing changes');
});

test('at the wish of the player everything begins anew, once: the old game is laid aside as it was, own tracks and settings stay', () => { // in a process of its own, the store is read once
  const old = JSON.stringify({ v: 1, pace: 1.3, best: { block1: { t: 9, s: 3, bike: 'super' } }, rides: { super: { block1: { t: 9, s: 3 } } }, bike: 'super', design: { flitzer: 'hai' }, far: 4200, fars: { super: 4200 }, maps: [{ id: 'a', name: 'x', world: 1, pieces: [['g', 1]], par: 10 }], tilt: 'sanft', motor: false, music: 'modern', found: { einhorn: 2 }, seen: ['gas'] });
  const go = full => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = { looping: ${JSON.stringify(old)} }; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { if (${full} && k !== 'looping') throw new Error('full'); box[k] = v; } };
    const one = await import('./src/store.js'), kept = box['looping-vorher'] ?? null, stars = Object.keys(one.store.best).length, first = { ...one.store }; one.store.best.block1 = { t: 12, s: 1, bike: 'flitzer' }; one.save(); const two = await import('./src/store.js?later');
    console.log(JSON.stringify({ kept, stars, first, news: [one.anew, two.anew], later: two.store.best, still: box['looping-vorher'] ?? null }));`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  const q = go(false), f = q.first; assert.equal(q.kept, old); assert.equal(q.still, old); assert.equal(q.stars, 0); assert.deepEqual([f.bike, f.far, f.fars, f.rides, f.found, f.design, f.trip], ['flitzer', 0, {}, {}, {}, {}, null]);
  assert.deepEqual([f.maps.length, f.maps[0].name, f.tilt, f.motor, f.music, f.seen], [1, 'x', 'sanft', false, 'modern', ['gas']]); assert.deepEqual(q.news, [true, false]); assert.equal(q.later.block1.t, 12, 'only once');
  const g = go(true); assert.equal(g.kept, null); assert.equal(g.stars, 1, 'no room to lay it aside: nothing is thrown away');
});

test('there are two times for each track, one with 100 PS and one with more: whoever rode them, they count for the whole class', () => {
  const go = code => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
    const { store } = await import('./src/store.js'), r = await import('./src/records.js'), run = Array.from({ length: 300 }, (_, i) => [i, 2, 0]); ${code}`], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  const q = go(`r.enter('holz', 'block1', 20, 2, run); const old = r.enter('geist', 'block1', 25, 3, run); r.enter('super', 'block1', 12, 1, run); store.fars = { holz: 300, geist: 700, ninja: 900 };
    console.log(JSON.stringify({ old, slow: r.bestOf('flitzer', 'block1'), fast: r.bestOf('blitz', 'block1'), by: r.runOf('bmx', 'block1').bike, none: r.bestOf('bmx', 'block2'), stars: [r.starsWith('roller'), r.starsWith('rakete')], far: [r.farOf('flitzer'), r.farOf('blitz')], own: store.rides, goals: [r.goalsOf('geist', 'block1'), r.goalsOf('flitzer', 'block1'), r.goalsOf('super', 'block1'), r.goalsOf('blitz', 'block1')] }));`);
  assert.deepEqual([q.old.t, q.old.by], [20, 'holz'], 'what was best before, with whatever vehicle of the class'); assert.deepEqual([q.slow.t, q.slow.s, q.slow.by, q.by], [20, 3, 'holz', 'holz']); assert.deepEqual([q.fast.t, q.fast.s], [12, 1]); assert.equal(q.none, null); assert.deepEqual(q.stars, [3, 1]); assert.deepEqual(q.far, [700, 900]);
  assert.deepEqual([q.own.holz.block1.t, q.own.geist.block1.t], [20, 25], 'nothing that was ridden is thrown away'); assert.deepEqual(q.goals[0], q.goals[1]); assert.deepEqual(q.goals[2], q.goals[3]);
});

test('the short form of a recorded ride gives back every place, and a damaged one gives nothing', () => {
  const rows = [[[3, 60, 0], [3, 60, 0], [2.5, -40, 3.14], [900, 12.34, -6.28], [900.01, 12.33, -6.27]], ...LEVELS.slice(0, 5).map(l => loose(RUNS[l.id][1]))]; for (const r of rows) assert.deepEqual(loose(tight(r)), r);
  assert.equal(loose('!'), null); assert.equal(loose('PP'), null); assert.equal(loose('ää~~'), null);
});

test('whoever has more than 100 PS has goals of his own on every track and the Blitz to beat', () => {
  const missing = []; for (const b of BIKES) { if (b.id !== 'blitz') continue; const rides = JSON.parse(fs.readFileSync(new URL(`../public/geister/${b.id}.json`, import.meta.url), 'utf8')); let faster = 0, n = 0;
    LEVELS.forEach((l, i) => { const q = rides[l.id], three = GOALS[b.id][l.id]; assert.equal(!!q, !!three, `${b.id} ${l.id}`); if (!q) { missing.push(`${b.id} ${l.id}`); return; }
      const [a, two, master] = goalsOf(b.id, l.id), run = loose(q[1]), end = trackOf(i).end, z = run[run.length - 1]; assert.ok(q[0] < master && master < a && two > a * 1.1, `${b.id} ${l.id}: rides ${q[0]}, goals ${a} ${two}`); assert.ok(Math.abs(run.length / RATE - q[0]) < 0.3, 'as long as it says'); assert.ok(Math.abs(run[0][0] - trackOf(i).start.x) < 1.5 && (trackOf(i).goal ? Math.abs(z[0] - end.x) < 4 && z[1] > end.y - 1 && z[1] < end.y + 9 : z[0] > end.x - 4 && z[1] > end.y - 3), `${b.id} ${l.id} arrives at ${z}`); n++; if (a < TIMES[l.id][0]) faster++; });
    assert.ok(faster > n * 0.9, `${b.id} has to be quicker than the Flitzer on ${faster} of ${n} tracks`); }
  assert.ok(missing.length < 25, `${missing.length} without a ride: ${missing.join(', ')}`);
});

const flat = () => { const t = new Track(6).straight(80).finish(); t.gravity = GRAVITY; return t; };
const settled = (track, id) => { const s = new Sim(track, bikeById(id)); for (let i = 0; i < 60; i++) s.step({ gas: 0, brake: 0, lean: 0 }); s.state = 'run'; return s; };
const run = (s, seconds, cmd, each) => { for (let i = 0; i < seconds * 120 && s.state === 'run'; i++) { s.step(cmd); each?.(s); } return s; };
const upside = (s, height) => { const V = s.bike.getPosition().constructor, p = s.bike.getPosition(); for (const b of [s.rear, s.front]) { const q = b.getPosition(); b.setTransform(new V(2 * p.x - q.x, 2 * p.y - q.y + height), 0); } s.bike.setTransform(new V(p.x, p.y + height), Math.PI); };

test('every vehicle has four designs with names of their own', () => {
  assert.deepEqual(Object.keys(LOOKS).sort(), BIKES.map(b => b.id).sort());
  for (const [k, all] of Object.entries(LOOKS)) { assert.equal(all.length, 4, k); assert.equal(new Set(all.map(d => d.id)).size, 4, k); }
});

test('the cage: landing on the roof is a crash for others, the buggy gets back on its wheels', () => {
  for (const [id, end] of [['flitzer', 'crashed'], ['buggy', 'run']]) { const s = settled(flat(), id); upside(s, 1.6); run(s, 1, { gas: 0, brake: 0, lean: 0 }); assert.equal(s.state, end, id); if (id === 'buggy') { run(s, 1.5, { gas: 0, brake: 0, lean: 1 }, q => { if (Math.cos(q.bike.getAngle()) > 0.8) q.up = true; }); assert.ok(s.up, 'stands again'); } }
  const s = settled(flat(), 'buggy'); upside(s, 1.6); run(s, 6, { gas: 0, brake: 0, lean: 0 }); assert.equal(s.state, 'crashed', 'does not lie there forever');
});

test('the engine never brakes: every ride up the same ramp leaves it equally fast', () => {
  const lip = [22, 22.4, 22.9, 23.3, 23.8].map(run0 => { const t = new Track(9).straight(run0).kick(22, 8).gap(9, -1).straight(60).finish(); t.gravity = GRAVITY; const s = settled(t, 'flitzer'), x = t.strips[0].at(-1).x; let v = 0; run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { if (!v && q.bike.getPosition().x > x) v = q.speed; }); return v; });
  assert.ok(Math.max(...lip) - Math.min(...lip) < 0.25 && Math.min(...lip) > 14.3, lip.map(v => v.toFixed(2)).join(' '));
});

test('without springs the wheels stay where they are bolted on', () => {
  const s = settled(flat(), 'holz'), away = () => { const p = s.bike.getPosition(), q = s.rear.getPosition(); return Math.hypot(p.x - q.x, p.y - q.y); }, d = away(); let most = 0; run(s, 5, { gas: 1, brake: 0, lean: 0 }, () => { most = Math.max(most, Math.abs(away() - d)); }); assert.ok(most < 0.03, most.toFixed(3));
});

test('the magnet passes a loop that is too slow for others', () => {
  for (const [id, end] of [['flitzer', false], ['magnet', true]]) { const t = new Track(6).straight(14).loop(3).straight(30).finish(); t.gravity = GRAVITY; const s = settled(t, id); let past = false; for (let i = 0; i < 1500 && s.state === 'run'; i++) { s.step({ gas: s.speed < 3 ? 1 : 0, brake: 0, lean: 0 }); past ||= s.bike.getPosition().x > t.loops[0].cx + 5; } assert.equal(past, end, id); }
});

test('the magnet lets go at the end of the line and jumps at least as far as the first bike', () => {
  const far = ['flitzer', 'magnet'].map(id => { const t = new Track(9).straight(24).kick(22, 8).gap(40).straight(5).finish(); t.gravity = GRAVITY; const s = settled(t, id); run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { if (q.bike.getPosition().y > 8) q.x = q.bike.getPosition().x; }); return s.x; });
  assert.ok(far[1] > far[0] - 0.8, far.map(x => x.toFixed(1)).join(' '));
});

test('the spring bike bounces lower each time with gas, and not at all without', () => {
  const land = gas => { const t = new Track(9).straight(24).kick(22, 8).gap(9, -1).straight(90).finish(); t.gravity = GRAVITY; const r = settled(t, 'feder'), tops = [], lip = t.strips[0].at(-1).x; let down = false; for (let i = 0; i < 1000 && r.state === 'run'; i++) { const x = r.bike.getPosition().x; r.step({ gas: x > lip ? gas : 1, brake: 0, lean: 0 }); if (r.events.some(e => e.type === 'spring')) { tops.push(0); down = true; } if (down) tops[tops.length - 1] = Math.max(tops.at(-1), r.bike.getPosition().y - 8); } assert.notEqual(r.state, 'crashed'); return tops; };
  const on = land(1); assert.ok(on.length >= 2 && on.length <= 5, on.length + ' bounces'); for (let i = 1; i < on.length; i++) assert.ok(on[i] < on[i - 1], on.map(x => x.toFixed(2)).join(' ')); assert.equal(land(0).length, 0);
});

test('a landing keeps the swing: down to a slope, to the flat and into a bowl, but nobody comes out faster than in', () => {
  const height = s => { const p = s.bike.getPosition(), u = s.bike.getLinearVelocity(); return Math.sqrt(Math.max(0, u.x * u.x + u.y * u.y + 2 * GRAVITY * (p.y - 40.68))); };
  const roll = (id, build) => { const t = new Track(40).straight(14); build(t); t.straight(24).finish(); t.gravity = GRAVITY; const s = settled(t, id), V = s.bike.getPosition().constructor; for (const b of s.bodies) b.setLinearVelocity(new V(12, 0)); for (const b of [s.rear, s.front]) b.setAngularVelocity(-12 / s.spec.r); const to = s.track.end.x - 6; run(s, 9, { gas: 0, brake: 0, lean: 0 }, q => { if (q.bike.getPosition().x > to) q.state = 'there'; }); assert.equal(s.state, 'there', id); return height(s); };
  for (const id of ['flitzer', 'chopper', 'super']) for (const [name, build] of [['flat', t => t.gap(3, -3, 0)], ['slope', t => t.gap(6, -3, -28).straight(8).to(0, 9)], ['valley', t => t.to(-30, 9).straight(3).to(0, 8).to(30, 8).straight(3).to(0, 9)]]) { const v = roll(id, build); assert.ok(v > 9.6 && v < 12.6, `${id} ${name}: ${v.toFixed(1)} of 12`); }
});

test('the garage has three speeds and no more: 100 PS, two with 300, and one with 350', () => {
  const at = id => { const s = settled(flat(), id); let x = 0; run(s, 4, { gas: 1, brake: 0, lean: 0 }, q => { x = q.bike.getPosition().x; }); return x; }, ps = id => powerOf(bikeById(id));
  BIKES.forEach(b => assert.equal(powerOf(b), b.id === 'super' ? 350 : ['blitz', 'rakete'].includes(b.id) ? 300 : 100, b.id)); assert.equal(new Set(BIKES.map(b => `${b.top} ${b.pull}`)).size, 3, 'the same power also means the same top speed');
  const slow = at('flitzer'), mid = at('blitz'), fast = at('super'); assert.ok(mid > slow * 1.25 && fast > slow * 1.45, [slow, mid, fast].map(x => x.toFixed(0)).join(' '));
});

// falling free, high above the ground: how long it takes to turn that far (degrees)
const spinning = (id, cmd, deg = 360) => {
  const s = settled(flat(), id), V = s.bike.getPosition().constructor; for (const b of s.bodies) { const p = b.getPosition(); b.setTransform(new V(p.x, p.y + 300), 0); b.setLinearVelocity(new V(12, 0)); b.setAngularVelocity(b === s.bike ? 0 : -12 / s.spec.r); } for (let i = 0; i < 4; i++) s.step({ gas: 0, brake: 0, lean: 0 });
  const a = s.bike.getAngle(), t = s.time; let at = 0; run(s, 4, { gas: 0, brake: 0, lean: 0, ...cmd }, q => { if (!at && Math.abs(q.bike.getAngle() - a) * 57.3 >= deg) at = q.time - t; }); return at || Math.abs(s.bike.getAngle() - a) * 57.3;
};
test('in the air all turn alike: both ways, evenly, half the tilt half as fast, whatever gas and brake do', () => {
  const near = (a, b, by, what) => assert.ok(Math.abs(a / b - 1) < by, `${what}: ${a.toFixed(2)} and ${b.toFixed(2)}`), one = spinning('flitzer', { lean: -1 }); near(one, 1.23, 0.04, 'a full turn');
  for (const b of BIKES) { const own = spinning(b.id, { lean: -1 }); if (b.id === 'super') near(own, 0.9, 0.06, b.id); else if (b.id === 'bmx') assert.ok(own < 0.75, own); else near(own, one, 0.06, b.id);
    for (const cmd of [{ lean: 1 }, { lean: -1, gas: 1 }, { lean: 1, gas: 1 }, { lean: 1, brake: 1 }, { lean: -1, brake: 1 }]) near(spinning(b.id, cmd), own, 0.04, `${b.id} ${JSON.stringify(cmd)}`); for (const cmd of [{ gas: 1 }, { brake: 1 }]) assert.ok(spinning(b.id, cmd) < 2.5, `${b.id}: ${JSON.stringify(cmd)} alone does not turn it`); }
  near(spinning('flitzer', { lean: -0.5 }) - 0.11, 2 * (one - 0.11), 0.05, 'half the tilt'); near(spinning('flitzer', { lean: -1 }, 90) - 0.11, (one - 0.11) / 4, 0.1, 'it begins softly, but then it turns evenly');
});

// dropped onto the flat: how high the lower wheel comes up again, and how fast it is a second later
const dropped = (id, height, deg, speed = 12) => {
  const s = settled(Object.assign(new Track(9).straight(120).finish(), { gravity: GRAVITY }), id), V = s.bike.getPosition().constructor, a = deg / 57.3, { ax, ay, r } = s.spec, y0 = 9 + r + height + ax * Math.abs(Math.sin(a)) - ay * Math.cos(a), put = (b, x, y) => { b.setTransform(new V(14 + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)), a); b.setLinearVelocity(new V(speed, 0)); b.setAngularVelocity(b === s.bike ? 0 : -speed / r); };
  put(s.bike, 0, 0); put(s.rear, -ax, ay); put(s.front, ax, ay); let down = 0, up = 0; for (let i = 0; i < 400 && s.state === 'run' && !(down && i > down + 120); i++) { s.step({ gas: 0, brake: 0, lean: 0 }); if (s.grounded && !down) down = i; if (down) up = Math.max(up, Math.min(s.rear.getPosition().y, s.front.getPosition().y) - 9 - r); } assert.equal(s.state, 'run', id); return { up, v: s.bike.getLinearVelocity().x };
};
test('it is speed that makes it hop on one wheel, not a deep fall; slowly, on both wheels or with springs it stays down', () => {
  for (const id of ['flitzer', 'blitz', 'super', 'geist']) for (const way of [1, -1]) { const hop = [4, 12, 20].map(v => dropped(id, 2, 25 * way, v).up); assert.ok(hop[0] < 0.05 && hop[1] > 0.04 && hop[2] > hop[1] * 1.5 && hop[2] < 0.45, `${id}: ${hop.map(x => x.toFixed(2)).join(' ')}`);
    const deep = [2, 6, 12].map(h => dropped(id, h, 25 * way, 14).up); assert.ok(Math.max(...deep) - Math.min(...deep) < 0.1, `${id}, falling from 2, 6 and 12 m: ${deep.map(x => x.toFixed(2)).join(' ')}`); for (const v of [3, 20]) assert.ok(dropped(id, 9, 5 * way, v).up < 0.05, id + ' on both wheels'); }
  for (const id of ['retro', 'magnet']) assert.ok(dropped(id, 4, 25, 18).up < 0.12, id); const flatly = dropped('flitzer', 5, 0).v, crooked = dropped('flitzer', 5, 25).v; assert.ok(Math.abs(flatly - crooked) < 1, `the hop costs no swing: ${flatly.toFixed(1)} ${crooked.toFixed(1)}`);
});

test('the brake holds both wheels, on the ground and in the air, and does not tip the bike while it flies', () => {
  for (const b of BIKES) { const s = settled(flat(), b.id), V = s.bike.getPosition().constructor; for (const q of s.bodies) { const p = q.getPosition(); q.setTransform(new V(p.x, p.y + 200), 0); q.setLinearVelocity(new V(12, 0)); q.setAngularVelocity(q === s.bike ? 0 : -12 / s.spec.r); } run(s, 0.25, { gas: 0, brake: 1, lean: 0 });
    for (const w of [s.rear, s.front]) assert.ok(Math.abs(w.getAngularVelocity()) * s.spec.r < 0.5, `${b.id}: a wheel still turns`); assert.ok(Math.abs(s.bike.getAngle()) < 0.06, `${b.id} tips by ${(s.bike.getAngle() * 57.3).toFixed(0)} degrees`); }
});

test('a ghost swings over its rear wheel: it leaves the line for a moment and comes down on the front wheel on the other side', () => {
  for (const id of ['geist', 'ninja', 'super']) { const s = settled(flat(), id); let one = false, air = 0, down = 0, turned = 0, last = 0; run(s, 2.5, { gas: 0, brake: 0, lean: -1 }, q => { const a = q.bike.getAngle(); turned += Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a; if (down) return; if (q.grounded === 1) one = true; if (one && !q.grounded) air++; if (one && q.grounded & 2 && turned > 1) down = turned * 57.3; });
    assert.ok(down > 140 && down < 260 && air > 24 && air < 90, `${id}: ${down.toFixed(0)} degrees, ${(air / 120).toFixed(2)} s in the air`); }
});

test('the frog jumps once per press and only from the ground', () => {
  const s = settled(flat(), 'frosch'), y0 = s.bike.getPosition().y; let top = 0, jumps = 0; run(s, 3, { gas: 1, brake: 0, lean: 0, hop: true }, q => { top = Math.max(top, q.bike.getPosition().y - y0); jumps += q.events.filter(e => e.type === 'spring').length; });
  assert.equal(jumps, 1); assert.ok(top > 1.5 && top < 2.6, `${top.toFixed(2)} m`); assert.equal(s.state, 'run');
  const f = settled(flat(), 'flitzer'); run(f, 1, { gas: 0, brake: 0, lean: 0, hop: true }, q => assert.ok(!q.events.length, 'others do not jump'));
});

test('the rocket flies further than the first vehicle', () => {
  const far = ['flitzer', 'rakete'].map(id => { const t = new Track(9).straight(24).kick(22, 8).gap(9, -1).straight(90).finish(); t.gravity = GRAVITY; const s = settled(t, id), lip = t.strips[0].at(-1).x; let x = 0; run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { const p = q.bike.getPosition().x; if (!x && p > lip + 3 && q.grounded) x = p - lip; }); return x; });
  assert.ok(far[1] > far[0] + 3, far.map(x => x.toFixed(1)).join(' '));
});

const leap = (id, low, steer, after = 0.7) => { // off a ramp, steered in the air; how far, how high, how fast after the landing
  const t = new Track(60).straight(40).kick(26, 9).gap(9, low).straight(160).finish(); t.gravity = GRAVITY; const s = settled(t, id), lip = t.strips[0].at(-1).x, energy = () => s.speed ** 2 / 2 + GRAVITY * s.bike.getPosition().y; let down = 0, far = 0, most = 0, start = 0;
  for (let i = 0; i < 1500 && s.state === 'run' && !(down && i > down + after * 120); i++) { const p = s.bike.getPosition(), fly = p.x > lip && !s.grounded && !down; if (fly) { start ||= energy(); most = Math.max(most, energy() / start); } if (!down && p.x > lip + 4 && s.grounded) { down = i; far = p.x - lip; } s.step(fly ? steer(s) : { gas: 1, brake: down && steer.brake ? 1 : 0, lean: 0 }); } return { far, most, v: s.speed, flips: s.flips, state: s.state };
};
const hold = angle => s => ({ gas: 0, brake: 0, lean: Math.max(-1, Math.min(1, (s.bike.getAngle() - angle) * 3 + s.bike.getAngularVelocity() * 0.5)) });
const somersault = s => s.flips ? hold(2 * Math.PI)(s) : { gas: 0, brake: 0, lean: -1 };

test('the unicorn gets swing from a clean somersault, others do not, and whoever brakes gives it away', () => {
  const plain = leap('einhorn', -4, hold(0)), turned = leap('einhorn', -4, somersault), brakes = leap('einhorn', -4, Object.assign(s => somersault(s), { brake: true })), other = [hold(0), somersault].map(q => leap('blitz', -7, q)); for (const q of [plain, turned, other[0], other[1]]) assert.equal(q.state, 'run'); assert.equal(turned.flips, 1); assert.equal(other[1].flips, 1);
  assert.ok(turned.v > plain.v + 1 && turned.v < plain.v + 4, `${plain.v.toFixed(1)} without, ${turned.v.toFixed(1)} with`); assert.ok(brakes.v < plain.v); assert.ok(other[1].v < other[0].v + 0.4, 'nothing for the others');
});

test('the cannon fires once a jump, only for a brake pressed in the air, and never makes it faster than a somersault may', () => {
  const fly = (press, id = 'kanone') => { let shots = 0; const cmd = Object.assign(s => { shots += s.events.filter(e => e.type === 'shot').length; s.events.length = 0; return { ...hold(0)(s), brake: press(s) ? 1 : 0 }; }, {}); const q = leap(id, -7, cmd, 0.2); return { ...q, shots }; };
  const none = fly(() => false), once = fly(s => s.aloft > 0.15 && s.aloft < 0.3), often = fly(s => s.aloft > 0.15 && s.aloft * 10 % 2 < 1), other = [fly(() => false, 'flitzer'), fly(s => s.aloft > 0.15 && s.aloft < 0.3, 'flitzer')];
  assert.deepEqual([none, once, often, ...other].map(q => q.shots), [0, 1, 1, 0, 0]); assert.ok(once.far > none.far + 4, `${none.far.toFixed(1)} without, ${once.far.toFixed(1)} with`); assert.ok(Math.abs(other[0].far - other[1].far) < 0.5, 'nothing for the others');
  const held = settled(flat(), 'kanone'); held.braked = true; for (const b of held.bodies) { const p = b.getPosition(); b.setTransform(new p.constructor(p.x, p.y + 60), 0); b.setLinearVelocity(new p.constructor(19, 0)); } const shots = []; const go = (brake, n) => { for (let i = 0; i < n; i++) { held.step({ gas: 0, brake, lean: 0 }); shots.push(...held.events.filter(e => e.type === 'shot')); held.events.length = 0; } };
  go(1, 60); assert.equal(shots.length, 0, 'who only keeps braking does not fire'); go(0, 5); go(1, 5); assert.equal(shots.length, 1); assert.ok(held.bike.getLinearVelocity().x < bikeById('kanone').top * 1.35 + 0.1, 'there is a limit');
});

test('the broom flies where its handle points, but never gains anything out of nothing', () => {
  const [up, level, down] = [0.5, 0, -0.5].map(a => leap('hexe', -14, hold(a))), other = [0.5, -0.5].map(a => leap('blitz', -14, hold(a))); assert.ok(up.far > level.far + 10 && level.far > down.far + 10, [up, level, down].map(q => q.far.toFixed(0)).join(' ')); assert.ok(Math.abs(other[0].far - other[1].far) < 3, 'others fall as they fall');
  for (const q of [up, level, down]) assert.ok(q.most < 1.03, q.most.toFixed(3));
});

test('the rainbow follows in the air only: longer the quicker, wider with every turn, gone soon after the landing', () => {
  const ride = (v, turns, on = true) => { const r = new Rainbow(); for (let i = 0; i < 120; i++) r.follow({ x: v * i / 60, y: 5 }, 1 / 60, on, turns); return r; }, long = r => r.way.length ? r.now.x - r.way[0].x : 0;
  assert.ok(long(ride(20, 0)) > long(ride(8, 0)) * 2 && long(ride(20, 0)) < 14); assert.ok(ride(20, 1).now.w > ride(20, 0).now.w * 1.2 && ride(20, 0).now.w > ride(8, 0).now.w); assert.equal(ride(20, 0, false).way.length, 0);
  const r = ride(20, 0), n = r.way.length; r.follow(r.now, 0, true); assert.equal(r.way.length, n, 'stands still in the pause'); for (let i = 0; i < 40; i++) r.follow({ x: 41 + i / 3, y: 5 }, 1 / 60, false); assert.equal(r.way.length, 0);
  r.follow({ x: 90, y: 5 }, 1 / 60, true); r.follow({ x: 0, y: 5 }, 1 / 60, true); assert.equal(r.way.length, 1, 'no ribbon across the world after a new start');
});

test('both wheels on the ground pull as well as one, and a hill costs little unless it is very steep', () => {
  const start = deg => { const t = new Track(9).straight(9).to(deg, 6).straight(160).finish(); t.gravity = GRAVITY; const s = settled(t, 'flitzer'); let at = null, time = null; run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { if (at === null && q.speed > 2) at = q.time; if (time === null && q.speed > 10) time = q.time - at; }); return time; };
  const flatOut = start(0), hill = start(20); assert.ok(flatOut < 1.1, `flat ${flatOut}`); assert.ok(hill < flatOut * 1.45, `20 degrees ${hill} against ${flatOut}`);
});

test('a point in the line: tyres roll over it, the frame does not, and a ghost does not care', () => {
  const over = (id, turned) => { const t = new Track(9).straight(24).peak(0.8, 3.2).straight(40).finish(); t.gravity = GRAVITY; const s = settled(t, id), p = t.tips[0]; assert.ok(p); if (!turned) return run(s, 6, { gas: 0.6, brake: 0, lean: 0 }).state; const V = s.bike.getPosition().constructor, q = s.bike.getPosition(), dx = p.x - q.x, dy = p.y + 1.6 - q.y; for (const b of s.bodies) { const u = b.getPosition(); b.setTransform(new V(u.x + dx, u.y + dy), b.getAngle()); } return run(s, 1, { gas: 0, brake: 0, lean: 0 }).state; };
  assert.equal(over('flitzer', true), 'crashed', 'the frame comes down on the point'); assert.notEqual(over('geist', true), 'crashed', 'ghost');
});

test('the note about the backup in Nextcloud is read, and a broken one does no harm', () => {
  const now = new Date(2026, 11, 23, 18), note = (on, at, message = '') => readCloud(JSON.stringify({ v: 1, on, apps: at ? { looping: { at } } : {}, tries: { looping: { message } } })), day = (d, h = 9, m = 5) => new Date(2026, 11, d, h, m).getTime();
  assert.equal(cloudLine(note(true, day(23)), now), 'Spielstand in Nextcloud gesichert: heute um 9:05.');
  assert.equal(cloudLine(note(true, day(22, 23, 59)), now), 'Spielstand in Nextcloud gesichert: gestern um 23:59.');
  assert.equal(cloudLine(note(true, day(3), 'Kein Netz.'), now), 'Spielstand in Nextcloud gesichert: am 3. Dezember. Kein Netz.');
  assert.match(cloudLine(note(true), now), /Nach der ersten Fahrt/);
  for (const raw of [null, '', '{', 'null', '{"v":2}', '{"v":1,"apps":null,"tries":3}', '{"v":1,"on":"ja"}']) { assert.match(cloudLine(readCloud(raw), now), /nur auf diesem Handy/); assert.equal(cloudSign(readCloud(raw), false, true, now), null); }
  assert.deepEqual(cloudSign(note(true, day(23)), false, true, now), ['ok', 'In Nextcloud gesichert: heute um 9:05']);
  assert.equal(cloudSign(note(true, day(23), 'Kein Netz.'), true, true, now)[0], 'sync');
  assert.equal(cloudSign(note(true, day(23), 'Kein Netz.'), false, true, now)[0], 'off');
  assert.equal(cloudSign(note(true, day(23)), false, false, now)[0], 'off');
  assert.equal(cloudSign(note(true), false, true, now), null);
});

test('the endless track never ends, never breaks off and never looks the same for long', () => {
  const many = Object.keys(KINDS).length, sizes = [];
  for (const seed of [1, 2, 3, 4]) {
    const t = new Endless(seed), kinds = new Set(), worlds = new Set(), seen = new Set(); let end = 0, last = '', metres = 0, own = 0;
    for (let x = 0; x < 6000; x += 6) {
      t.advance(x, 9e9); assert.ok(t.x > x + 129, 'built ahead'); assert.ok(t.chunks.length < 9, 'forgets what is far behind');
      for (const c of t.chunks) if (!seen.has(c)) {
        seen.add(c); assert.ok(Math.abs(c.x0 - end) < 0.01, 'no hole between stretches'); end = c.x1; worlds.add(c.world); for (const k of c.kind.split('+')) { kinds.add(k); assert.ok(k !== last || k === 'gerade' || KINDS[k].ever, `${k} twice`); last = k; metres += (c.x1 - c.x0) / c.kind.split('+').length; if (KINDS[k]?.ever) own += (c.x1 - c.x0) / c.kind.split('+').length; }
        const y = c.strips.flatMap(s => s.map(p => p.y)); assert.ok(Math.max(...y) - Math.min(...y) < 115 && Math.abs(y[0]) < 2000 && y.every(Number.isFinite), `height ${Math.min(...y)} ${Math.max(...y)}`);
      }
    }
    sizes.push(kinds.size); assert.ok(kinds.size > many * 0.2, `${kinds.size} kinds`); assert.ok(own / metres > 0.4 && own / metres < 0.85, `${(own / metres * 100).toFixed(0)} % thought up on the way`); assert.ok(worlds.size > 1 && worlds.size < 5, `${worlds.size} worlds`);
  }
  assert.ok(sizes.reduce((n, k) => n + k) / sizes.length > many * 0.26, `${sizes} kinds on average`); // more than half of the way is thought up anew every time, the finished shapes are something special between them
  const a = new Endless(5), b = new Endless(5), c = new Endless(6); assert.deepEqual(a.strips, b.strips); assert.notDeepEqual(a.strips, c.strips);
});

test('a painting stays for minutes, longer the faster the vehicle, and only a frame leads out of it', () => {
  for (const pace of [15, 24.2]) for (const seed of [1, 2, 3, 4]) {
    const t = new Endless(seed, 0, 0, false, pace), all = []; for (let x = 0; x < 16000; x += 40) { t.advance(x, 9e9); t.here = t.chunks.find(c => x < c.x1) || t.here; for (const c of t.chunks) if (!all.includes(c)) all.push(c); }
    let from = 0, torn = 0; for (let i = 1; i < all.length; i++) {
      const a = all[i - 1], b = all[i]; assert.equal(!!b.gate, a.world !== b.world || a.g !== b.g || (a.mode === 'riss') !== (b.mode === 'riss'), 'a frame wherever something else begins, and nowhere else'); assert.ok(b.stage === a.stage || b.stage === a.stage + 1); if (!b.gate) assert.equal(b.g, a.g, 'things weigh the same until the next frame');
      if (b.mode === 'riss' && b.gate) { torn++; assert.equal(b.world, a.world, 'the painting one knows is torn'); } if (a.world !== b.world) { const long = b.x0 - from, k = pace / 15; assert.ok(long > 1800 * k && long < 2800 * k + 1700, `${long.toFixed(0)} m`); assert.equal(b.room.x, b.x0); from = b.x0; }
    }
    assert.ok(torn > 0 && torn < 7, `${torn} times the torn world`); const n = all.at(-1).stage, part = all.at(-1).x0 / n; assert.ok(part > 400 && part < 570, `a part is ${part.toFixed(0)} m`);
  }
});

test('a rider gets far on the endless track, also after falls, and through the gates into other gravity', () => {
  const t = new Endless(12), hall = t.hall; t.room.long = 0; t.hall = () => { hall.call(t); t.room.long = 0; }; let x = 0, falls = 0, tries = 0, gates = 0, bodies = 0, spot = null;
  while (x < 1500 && falls < 60) { // every part in another painting here, or there would hardly be a gate on the way
    const s = settled(t, 'flitzer'), limit = [13, 10, 16, 8, 30][tries % 5]; let c, i = 0; s.state = 'run';
    while (s.state === 'run' && x < 1500 && i < 40000) { if (i++ % 3 === 0) c = steer(s, t, limit); s.step(c); x = s.bike.getPosition().x; for (const e of s.events) if (e.type === 'gate') { gates++; assert.equal(-s.world.getGravity().y, t.chunks.find(q => q.gate?.x === e.x).g); } bodies = Math.max(bodies, s.world.getBodyCount()); }
    if (x < 1500) { falls++; tries = t.here === spot ? tries + 1 : 0; spot = t.here; t.again(); assert.ok(t.start.x <= t.here.x1 && t.start.x >= t.here.x0, 'begins again where the last stretch began'); x = 0; }
  }
  assert.ok(falls < 60, `${falls} falls`); assert.ok(gates > 2, `${gates} gates`); assert.ok(bodies < 60, `${bodies} bodies`);
});

test('the ceiling of a cave stops the helmet but leaves room to ride', () => {
  const t = new Track(5).straight(10).cave(q => q.straight(40), 3.8, 0.9, 7).straight(12).finish(); t.gravity = GRAVITY; const r = t.roofs[0];
  assert.ok(Math.min(...r.line.map(p => p.y)) > 5 + 2.6); const s = settled(t); run(s, 12, { gas: 1, brake: 0, lean: 0 }); assert.equal(s.state, 'done');
  const f = settled(t, 'frosch'); f.bike.setTransform({ x: 30, y: 5.6 }, 0); run(f, 1.5, { gas: 0, brake: 0, lean: 0, hop: true }); assert.ok(f.bike.getPosition().y < 9, 'nobody gets through the rock');
});

test('an endless ride goes on at the same place later', () => {
  const a = new Endless(31); for (let x = 0; x < 4000; x += 5) a.advance(x, 99);
  const b = new Endless(31, 0, a.here.start.x); assert.deepEqual(b.start, a.here.start); assert.equal(b.first, a.here.world); assert.equal(b.gravity, a.here.g);
  const s = settled(b, 'flitzer'); for (let i = 0; i < 240; i++) s.step({ gas: 1, brake: 0, lean: 0 }); assert.ok(s.far > b.start.x + 3, 'rides on from there');
  for (let x = 4000; x < 5000; x += 5) { a.advance(x, 99); b.advance(x, 99); } assert.deepEqual(b.here.strips, a.here.strips); assert.deepEqual(b.here.gate, a.here.gate);
  const seeds = new Set(Array.from({ length: 50 }, () => new Endless().seed)); assert.ok(seeds.size > 48, 'every new ride is another track');
});

const clip = (t, id, x, rearUp) => { // sets a bike onto the line with one wheel above and one below it
  const s = settled(t, id), a = (rearUp ? -1 : 1) * Math.asin(0.7 / (2 * s.spec.ax)), y = t.strips[0].find(p => p.x > x).y, V = s.bike.getPosition().constructor, up = -s.spec.ay;
  s.bike.setTransform(new V(x - Math.sin(a) * up, y + Math.cos(a) * up), a); for (const [b, k] of [[s.rear, -1], [s.front, 1]]) b.setTransform(new V(x + k * Math.cos(a) * s.spec.ax, y + k * Math.sin(a) * s.spec.ax), 0); return s;
};

test('a ghost rides on with the line between its wheels: forward and faster with the rear wheel on top, backward the other way round', () => {
  const long = () => { const t = new Track(6).straight(160).finish(); t.gravity = GRAVITY; return t; };
  const s = clip(long(), 'geist', 14, true); run(s, 5, { gas: 1, brake: 0, lean: -0.7 }); assert.equal(s.state, 'run'); assert.ok(s.above(s.rear) * s.above(s.front) < 0, 'still holds on'); assert.ok(s.speed > s.spec.top * 1.1, s.speed.toFixed(1));
  const b = clip(long(), 'geist', 90, false); run(b, 3, { gas: 1, brake: 0, lean: 0.7 }); assert.ok(b.bike.getPosition().x < 75, b.bike.getPosition().x.toFixed(1));
});

test('only tyres may touch the track: the frame on it or the line between the wheels ends the ride, unless it is a ghost', () => {
  const long = () => { const t = new Track(6).straight(160).finish(); t.gravity = GRAVITY; return t; };
  for (const b of BIKES) for (const over of [true, false]) { const s = clip(long(), b.id, 14, over); run(s, 1, { gas: 1, brake: 0, lean: over ? -0.7 : 0.7 }); assert.equal(s.state, b.ghost ? 'run' : 'crashed', `${b.id}, line between the wheels`); }
  for (const id of ['flitzer', 'chopper', 'brocken', 'geist']) { // set down on the end of the line: it meets the frame between the wheels, and they hang free
    const t = new Track(9).straight(20).gap(40, 0).straight(40).finish(); t.gravity = GRAVITY; const s = settled(t, id), V = s.bike.getPosition().constructor, p = t.strips[0].at(-1), a = -0.5, up = 0.9; const x = p.x, y = p.y + up; s.bike.setTransform(new V(x, y), a);
    for (const [q, k] of [[s.rear, -1], [s.front, 1]]) q.setTransform(new V(x + k * Math.cos(a) * s.spec.ax - Math.sin(a) * s.spec.ay, y + k * Math.sin(a) * s.spec.ax + Math.cos(a) * s.spec.ay), 0); let why = ''; run(s, 1.2, { gas: 0, brake: 0, lean: 0 }, q => { for (const e of q.events) if (e.type === 'crash') why = e.why; }); if (id === 'geist') assert.notEqual(why, 'frame'); else assert.ok(['frame', 'hung'].includes(why), `${id}: ${why || s.state}`); }
});

test('landing flat costs nobody the frame, however deep the fall and however soft the springs', () => {
  for (const b of BIKES) for (const h of [3, 9, 24]) { const s = settled(flat(), b.id), V = s.bike.getPosition().constructor; for (const q of s.bodies) { const p = q.getPosition(); q.setTransform(new V(p.x, p.y + h), 0); q.setLinearVelocity(new V(10, 0)); } run(s, 4, { gas: 0, brake: 0, lean: 0 }); assert.equal(s.state, 'run', `${b.id} from ${h} m`); }
});

test('on no fixed track one line runs through another, and nothing stands in the way: also not the wall behind the start', () => {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9;
  LEVELS.forEach((l, i) => { const t = trackOf(i), S = t.strips, wall = { x: t.start.x - 3, y: t.start.y, top: t.start.y + (t.fence || 6) };
    S.forEach((s, a) => { for (let j = 1; j < s.length; j++) { const p = s[j - 1], q = s[j]; if ((p.x - wall.x) * (q.x - wall.x) < 0) assert.ok(p.y < wall.y - 2.2 || p.y > wall.top, `${l.name}: the wall behind the start stands in the way`);
      for (let b = a + 1; b < S.length; b++) for (let k = 1; k < S[b].length; k++) { const c = S[b][k - 1], d = S[b][k]; if (Math.abs(c.x - p.x) < 2 && Math.abs(c.y - p.y) < 2) assert.ok(!cross(p, q, c, d), `${l.name}: two lines cross at ${q.x.toFixed(0)}, ${q.y.toFixed(0)}`); } } });
  });
});

test('gas alone flips no vehicle over, however little it weighs', () => {
  for (const g of [GRAVITY, GRAVITY * 0.78, GRAVITY * 0.6]) for (const b of BIKES) { const t = new Track(6).straight(80).finish(); t.gravity = g; const s = settled(t, b.id); let up = 0; run(s, 3, { gas: 1, brake: 0, lean: 0 }, q => { up = Math.max(up, q.bike.getAngle() * 57.3); }); assert.ok(up < 25 && s.state !== 'crashed', `${b.id} at ${g.toFixed(1)}: ${up.toFixed(0)} degrees`); }
});

test('leaning back and then forward throws the bike further than gas alone', () => {
  const fly = lead => { const t = new Track(9).straight(24).kick(20, 8).gap(9, -1).straight(120).finish(); t.gravity = GRAVITY; const s = settled(t, 'flitzer'), lip = t.strips[0].at(-1).x; let far = 0; for (let i = 0; i < 1200 && s.state === 'run' && !far; i++) { const x = s.bike.getPosition().x, soon = (lip - x) / Math.max(1, s.speed); s.step({ gas: 1, brake: 0, lean: x > lip + 0.4 ? Math.max(-1, Math.min(1, s.bike.getAngle() * 2)) : lead && soon < lead ? -1 : 0 }); if (x > lip + 3 && s.grounded) far = x - lip; } return far; };
  assert.ok(fly(0.3) > fly(0) * 1.06, `${fly(0).toFixed(1)} ${fly(0.3).toFixed(1)}`);
});

test('every painting brings its own shapes, and what goes up is never too steep to start again on it', () => {
  assert.equal(HOME.length, WORLDS.length); for (const own of HOME) assert.ok(own.length > 1 && own.every(k => KINDS[k]), own.join());
  for (const k of [...Object.keys(STEEP), ...Object.keys(SKILL)]) for (let n = 0; n < 12; n++) { const make = KINDS[k].make(dice(n * 31 + 7), 1, n / 11); const t = new Track(90); lay(t, k, make, n + 1); let run = 0, most = 0; for (const s of t.strips) for (let i = 1; i < s.length; i++) { const dx = s[i].x - s[i - 1].x, dy = s[i].y - s[i - 1].y, a = Math.atan2(dy, dx) * 57.3; run = a > 53.5 ? run + Math.hypot(dx, dy) : 0; most = Math.max(most, run); } assert.ok(most < 0.6, `${k} #${n}: ${most.toFixed(1)} m too steep`); }
});

test('a hard road hangs well above the easy one, a heart at its end, and whoever touches it has it once', () => {
  for (const k of HEARTS) for (let n = 0; n < 12; n++) {
    const t = new Track(90); t.straight(14); lay(t, k, KINDS[k].make(dice(n * 31 + 7), n % 3 ? 1 : 1.6, n / 11), n + 1); t.straight(5).finish(); t.gravity = GRAVITY; assert.equal(t.hearts.length, 1, k); const h = t.hearts[0], low = t.strips[t.strips.length - 1];
    if (t.strips.length > 1) for (const s of t.strips.slice(1, -1)) for (const p of s) { const y = low.filter(q => Math.abs(q.x - p.x) < 0.2).map(q => q.y); if (y.length) assert.ok(p.y - Math.max(...y) > 2.9, `${k} #${n}: ${(p.y - Math.max(...y)).toFixed(1)} m of air`); }
    const s = settled(t); s.state = 'run'; const V = s.bike.getPosition().constructor; for (const b of [s.bike, s.rear, s.front]) b.setTransform(new V(h.x, h.y - 0.35), 0); let got = 0; for (let i = 0; i < 8; i++) { s.step({ gas: 0, brake: 0, lean: 0 }); got += s.events.filter(e => e.type === 'heart').length; } assert.equal(got, 1, k);
  }
});

test('the endless track climbs and falls and has hard roads for good riders, for ghosts as well', () => {
  let up = 0, down = 0, m = 0, hearts = 0; for (let n = 0; n < 4; n++) for (const ghost of [false, true]) { const t = new Endless(n + 40, 0, 0, ghost), seen = new Set(); for (let x = 0; x < 4000; x += 25) { t.advance(x, 9e9); t.here = t.chunks.find(c => x < c.x1) || t.here; for (const c of t.chunks) if (!seen.has(c)) { seen.add(c); const d = c.after.y - c.before.y; m += c.x1 - c.x0; if (d > 0) up += d; else down -= d; hearts += c.hearts.length; } } }
  assert.ok(up / m > 0.045 && Math.abs(down - up) / m < 0.025, `up ${(up / m * 1000).toFixed(0)}, down ${(down / m * 1000).toFixed(0)} m per km`); assert.ok(hearts / m * 1000 > 0.7 && hearts / m * 1000 < 2.5, `${(hearts / m * 1000).toFixed(1)} hearts per km`);
});

test('nothing rattles, and every wall leaves room to land and to take a new run', () => {
  const waves = (kind, n) => { setPace(15); const make = KINDS[kind].make(dice(n), 1, 1, 14), t = new Track(90); t.straight(5); const x0 = t.x; lay(t, kind, make, n); const p = t.strips.flat().filter(q => q.x > x0 + 4 && q.x < t.x - 4), tops = p.filter((q, i) => i && i < p.length - 1 && q.y > p[i - 1].y && q.y >= p[i + 1].y).map(q => q.x); return tops.slice(1).map((x, i) => x - tops[i]).filter(d => d > 0.5); };
  for (const kind of ['huckel', 'wildes', 'geroell']) for (let n = 1; n <= 30; n++) { const d = waves(kind, n).sort((a, b) => a - b); if (d.length > 2) assert.ok(d[d.length >> 1] > 4.2, `${kind} #${n}: the bumps are only ${d[d.length >> 1].toFixed(1)} m apart`); }
  for (const kind of ['mauer', 'treppauf', 'kehlen']) for (let n = 1; n <= 30; n++) { setPace(15); const t = new Track(90); t.straight(5); lay(t, kind, KINDS[kind].make(dice(n), 1, 1, 14), n); const p = t.strips.flat(); let from = null, steep = false; for (let i = 1; i < p.length; i++) { const up = (p[i].y - p[i - 1].y) / Math.max(0.001, p[i].x - p[i - 1].x) > 0.7; if (up && !steep && from != null) assert.ok(p[i].x - from > 10.5, `${kind} #${n}: only ${(p[i].x - from).toFixed(1)} m between two walls`); if (!up && steep) from = p[i].x; steep = up; } }
  for (const from of [4, 8, 10, 20]) assert.ok(new Endless(3, from).here, `begins ${from} parts further on`); // for the tools
});

test('no line of the endless track runs through another one: nobody hangs on a wall that sticks through the road', () => {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9;
  for (let n = 0; n < 16; n++) { const t = new Endless(n * 7 + 1, n % 4 * 4, 0, n % 3 === 2, n % 2 ? 24.2 : 15), seen = new Set(), near = new Map(); let id = 0;
    for (let x = 0; x < 3500; x += 25) { t.advance(x, 9e9); t.here = t.chunks.find(c => x < c.x1) || t.here; for (const c of t.chunks) if (!seen.has(c)) { seen.add(c); for (const s of c.strips) { id++; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; for (let q = Math.floor(Math.min(a.x, b.x) / 4); q <= Math.floor(Math.max(a.x, b.x) / 4); q++) { const l = near.get(q) || []; near.set(q, l); for (const o of l) assert.ok(o.id === id && Math.abs(o.i - i) < 3 || !cross(o.a, o.b, a, b), `${o.kind} x ${c.kind} at ${a.x.toFixed(0)} of ${n * 7 + 1}`); l.push({ a, b, id, i, kind: c.kind }); } } } } } }
});

test('the great fall has something to do on every storey, and a careful rider gets down', () => {
  let down = 0; for (let n = 0; n < 12; n++) { setPace(15); const t = new Track(90); t.straight(20); lay(t, 'riesensturz', KINDS.riesensturz.make(dice(n * 7919 + 77), 1, 1, 24), n + 1); t.straight(8).finish(); t.gravity = GRAVITY; assert.ok(t.strips.length + t.pegs.length > 6, `${t.strips.length} lines, ${t.pegs.length} circles`);
    const s = settled(t, 'flitzer'); s.state = 'run'; let c; for (let i = 0; i < 9000 && s.state === 'run'; i++) { if (i % 3 === 0) c = steer(s, t, 13); s.step(c); } down += s.state === 'done'; }
  assert.ok(down >= 6, `${down} of 12 at the first try`);
});

test('the same number lays the same ground as before, or the ghosts of old rides are told apart', () => { // fails after a change to the endless track: then raise EDITION and write the new sum here
  let sum = 0; for (const seed of [1, 2, 3]) { const t = new Endless(seed); for (let x = 0; x < 1500; x += 20) { t.advance(x, 9e9); t.here = t.chunks.find(c => x < c.x1) || t.here; for (const c of t.chunks) sum = (sum * 31 + Math.round(c.x1 * 10) + Math.round(c.after.y * 10) * 7) % 1e9; } }
  assert.deepEqual([EDITION, sum], [11, 597652798]);
});

test('in Endlos a painting ends together with its piece of music, and the same track can be laid once more', () => {
  const play = seed => { const t = new Endless(seed), gates = []; let left = 150, world = t.first;
    for (let x = 0; x < 7000; x += 3) { left -= 3 / 11; if (Math.round(x / 3) % 20 === 0) t.hear(left, 11); t.advance(x, 9e9); for (const q of t.gates) if (q.x <= x && q.x > x - 3 && q.world !== world) { world = q.world; gates.push({ x: q.x, off: -left }); left = 150; } t.here = t.chunks.find(c => x < (c.gate ? c.gate.x : c.x0) ? false : x < c.x1) || t.here; }
    return { t, gates }; };
  const { t, gates } = play(77), all = [gates]; for (let seed = 1; seed <= 24; seed++) all.push(play(seed).gates); assert.ok(all.filter(g => g.length >= 3).length > all.length * 0.8, 'several paintings in seven kilometres'); // many rides instead of one, for a single one says little: some parts are long and cannot be cut short
  const off = all.flat().map(g => Math.round(g.off)).sort((a, b) => a - b), share = fit => off.filter(fit).length / off.length; assert.ok(off.length > 70 && share(d => Math.abs(d) < 12) > 0.55 && share(d => d > 30) < 0.12 && off[0] > -40 && off.at(-1) < 70, `the next painting comes ${off} s after the end`);
  const turns = JSON.parse(JSON.stringify(t.turns)), again = new Endless(77, 0, 0, false, 15, 0, turns), marks = []; for (let y = 0; y < 6500; y += 40) { again.advance(y, 9e9); again.here = again.chunks.find(c => y < c.x1) || again.here; for (const q of again.gates) if (!marks.includes(q.x)) marks.push(q.x); }
  for (const g of gates) if (g.x < 6400) assert.ok(marks.includes(g.x), `a frame at ${g.x} once more`); const later = new Endless(77, 0, t.here.start.x, false, 15, 0, turns); assert.deepEqual(later.start, t.here.start, 'a ride that waited goes on at its place'); assert.equal(later.first, t.here.world);
  assert.deepEqual(Object.keys(LENGTH).sort(), Object.values(SCORE).sort());
  for (const [name, s] of Object.entries(LENGTH)) { const b = fs.readFileSync(`public/songs/${name}.ogg`); let parts = 0, last = 0; for (let i = b.indexOf('OggS'); i >= 0; i = b.indexOf('OggS', i + 4)) { if (b[i + 5] & 2) parts++; const g = Number(b.readBigInt64LE(i + 6)); if (g > 0) last = g; } const real = (parts - 1) * 24 + last / 48000; assert.ok(Math.abs(real - s) < 0.6, `${name}: ${real.toFixed(1)} s, not ${s}`); }
});
test('the way behind leaves out the falls, and on the same track it comes back as the ghost', () => {
  const w = new Trail(), go = (from, n, v) => { for (let i = 0; i < n; i++) w.add([from + i * v, 5, 0], i / RATE); };
  go(0, 30, 0.5); w.keep(); for (let i = 30; i < 45; i++) w.add([i * 0.5, 5, 0], i / RATE); assert.equal(w.time(45 / RATE), 3); w.fall(); assert.equal(w.lost.length, 15, 'what was ridden since the last stretch began');
  w.begin(); assert.equal(w.time(0), 2, 'the clock goes back to where the stretch begins'); go(15, 20, 1); w.keep(); const run = unpack(w.text); assert.equal(run.length, 50); assert.equal(w.n, 50); for (let i = 1; i < run.length; i++) assert.ok(run[i][0] > run[i - 1][0], 'only forward, no fall in it');
  const on = new Trail(w.text); on.add([35, 5, 0], 0); on.keep(); assert.deepEqual(unpack(on.text).slice(-2), [[34, 5, 0], [35, 5, 0]]); assert.equal(on.n, 51); assert.equal(w.text, pack(run)); assert.ok(Math.abs(lead(run, 15, 1.5) - 0.5) < 1e-9); assert.ok(lead(run, 15, 3) < 0); assert.equal(lead(run, 99, 1), null);
});

test('the endless track suits the vehicle, goes as far up as down and knows no floor', () => {
  const finds = new Set(), run = (pace, seed = 8) => { const t = new Endless(seed, 0, 0, false, pace); let low = 99, high = -99; for (let x = 0; x < 9000; x += 40) { t.advance(x, 9e9); t.here = t.chunks.find(c => x < c.x1) || t.here; low = Math.min(low, t.y); high = Math.max(high, t.y); for (const c of t.chunks) for (const q of c.finds || []) { finds.add(q); const near = c.strips.flat().filter(p => Math.abs(p.x - q.x) < 8).map(p => p.y); assert.ok(near.length && q.y - Math.max(...near) < 4, 'what there is to find hangs right above the line, also far down'); } } return { low, high, t }; };
  const a = run(15), b = run(24.2); for (let n = 20; n < 26; n++) run(15, n); assert.ok(finds.size > 0, 'finds'); assert.ok(a.low < 0 && a.low > -120 && a.high < 150 && a.high - a.low > 40, `${a.low.toFixed(0)} to ${a.high.toFixed(0)}`); assert.notDeepEqual(a.t.strips.length && a.t.x, b.t.x); const again = new Endless(8, 0, b.t.here.start.x, false, 24.2); assert.deepEqual(again.start, b.t.here.start);
});

test('no trampolines and no turbo any more, springs are the exception and loops are rare', () => {
  assert.ok(!PIECES.some(([k]) => 'ftda'.includes(k))); assert.ok(!Object.keys(KINDS).some(k => ['trampolin', 'turm', 'turbo', 'spitzen'].includes(k)));
  assert.deepEqual(BIKES.filter(b => b.hz).map(b => b.id), ['feder']); assert.ok(LEVELS.reduce((n, _, i) => n + trackOf(i).loops.length, 0) <= 5);
  let loops = 0, km = 0; for (let seed = 1; seed <= 12; seed++) { const e = new Endless(seed); const seen = new Set(); for (let x = 0; x < 3000; x += 60) { e.advance(x, 20); for (const c of e.chunks) if (!seen.has(c)) { seen.add(c); loops += c.loops.length; } } km += 3; } assert.ok(loops / km < 0.7, `${(loops / km).toFixed(2)} loops per km`);
});

test('the brake alone tips no springless bike over, uphill, downhill or flat, and then it rolls backward', () => {
  for (const id of ['flitzer', 'bmx', 'blitz', 'geist', 'brocken']) for (const deg of [-20, 0, 20, 35]) for (const fast of [5, 99]) {
    const t = new Track(40).straight(9).to(deg, 6).straight(60).finish(); t.gravity = GRAVITY; const s = settled(t, id); while (s.bike.getPosition().x < 19) s.step({ gas: s.speed < fast ? 1 : 0, brake: 0, lean: 0 }); let low = 99, back = 0; for (let i = 0; i < 480 && s.state === 'run'; i++) { s.step({ gas: 0, brake: 1, lean: 0 }); low = Math.min(low, s.bike.getAngle() * 57.3); back = Math.min(back, s.along()); }
    assert.notEqual(s.state, 'crashed', `${id} ${deg} ${fast}`); assert.ok(low > Math.min(0, deg) - 21, `${id} at ${deg}: ${low.toFixed(0)} degrees`); if (!deg) assert.ok(back < -3, `${id} ${back.toFixed(1)} m/s`);
  }
});

test('ice: little grip, so the brake takes long and the engine lifts nothing', () => {
  const stop = icy => { const t = new Track(6).straight(20); icy ? t.ice(q => q.straight(200)) : t.straight(200); t.finish(); t.gravity = GRAVITY; const s = settled(t, 'flitzer'); while (s.bike.getPosition().x < 28) s.step({ gas: 1, brake: 0, lean: 0 }); const x = s.bike.getPosition().x; for (let i = 0; i < 1200 && s.along() > 0.2; i++) s.step({ gas: 0, brake: 1, lean: 0 }); return s.bike.getPosition().x - x; };
  const dry = stop(false), ice = stop(true); assert.ok(ice > dry * 3 && ice < 60, `${dry.toFixed(0)} m, on ice ${ice.toFixed(0)} m`);
  const m = decode('LOOP1-2-g1i1h0-90'); assert.ok(m && buildOwn(m.pieces, m.world).strips.flat().some(p => p.ice), 'ice in own tracks');
});

test('the ride to music is one line without a hole, a new one every time, never too steep, and ends with its piece', () => {
  for (const [name, world] of [['kueken', 5], ['bergkoenig', 23], ['hoerner', 20]]) {
    const lay = seed => { const t = new Concert(name, world, bikeById('flitzer'), seed), line = []; let last = null, x = 3; for (; !t.over && x < 4000; x += 5) { t.clock = t.run.log.length ? t.due(x, 1).t : 0; t.advance(x, 9e9); for (const c of t.chunks) if (!last || c.x0 >= last.x1 - 1e-6) { assert.equal(c.strips.length, 1, 'one line'); assert.equal(c.pegs.length + c.blocks.length + c.seesaws.length + c.roofs.length, 0, 'nothing but the line'); line.push(...c.strips[0]); last = c; } } return { t, line }; };
    const { t, line } = lay(3), other = lay(4).line; assert.ok(t.over && t.end.x < Infinity, name); for (let i = 1; i < line.length; i++) { const dx = line[i].x - line[i - 1].x, dy = line[i].y - line[i - 1].y; assert.ok(dx > -1e-6 && Math.hypot(dx, dy) < 0.9, `${name}: a hole at ${line[i].x.toFixed(0)}`); if (dx > 0.05) assert.ok(dy / dx < Math.tan(52 * Math.PI / 180), `${name}: too steep at ${line[i].x.toFixed(0)}, ${(Math.atan2(dy, dx) * 57.3).toFixed(0)} degrees`); }
    assert.notDeepEqual(line.slice(60, 90).map(p => p.y), other.slice(60, 90).map(p => p.y), 'never the same twice'); const end = t.run.log.at(-4); assert.ok(Math.abs(end - LENGTH[name]) < 14, `${name}: ends at ${end.toFixed(0)} of ${LENGTH[name]} s`); assert.ok(melody(name).length > 60);
  }
});

test('to music one feels the beats, whoever rides and with whatever: far more often than by chance, and one always arrives', () => {
  for (const [name, world, id, who, least] of [['kueken', 5, 'flitzer', 'gas', 0.8], ['kueken', 5, 'flitzer', 'person', 0.7], ['hoerner', 20, 'super', 'person', 0.65], ['hoerner', 20, 'rakete', 'lazy', 0.6], ['tuilerien', 16, 'holz', 'person', 0.6]]) {
    const q = play(new Concert(name, world, bikeById(id), 11), bikeById(id), 2, who), m = match(q, name), by = [3.31, -2.7, 7.6].map(s => match(q, name, s)).reduce((a, b) => a + b.hit / b.n / 3, 0);
    assert.ok(q.done, `${name} ${id} ${who}: arrives`); assert.ok(q.falls <= 1, `${q.falls} falls`); assert.ok(m.hit / m.n > least && m.hit / m.n > by + 0.25, `${name} ${id} ${who}: ${Math.round(m.hit / m.n * 100)} % of the beats, by chance ${Math.round(by * 100)} %`); assert.ok(m.right / m.all > 0.55, `${name}: ${Math.round(m.right / m.all * 100)} % up and down with the melody`);
  }
});

test('after a fall the ride to music goes on where the music is by then, also after a long rest', () => {
  const t = new Concert('hoerner', 20, bikeById('flitzer'), 5), ride = sec => { const s = settled(t, 'flitzer'); s.state = 'run'; for (let i = 0; i < sec / STEP && s.state === 'run'; i++) s.step({ gas: 1, brake: 0, lean: 0 }); return s; };
  const x = ride(12).bike.getPosition().x; t.hear(t.clock + 9, true); t.again(); assert.ok(t.start.x < x && x - t.start.x < 80, `${(x - t.start.x).toFixed(0)} m back`); const s = ride(5); assert.equal(s.state, 'run'); assert.ok(Math.abs(t.lag(s.bike.getPosition().x)) < 0.3, `${t.lag(s.bike.getPosition().x).toFixed(2)} s beside the beat`); assert.ok(Math.abs(t.clock - 26) < 0.6, `${t.clock.toFixed(1)} s`);
});

test('over the golden bars every note is hit on its moment, from the right side, and ends with the piece', () => {
  for (const name of new Set(Object.values(SCORE))) {
    const l = hits(name), own = LEDGER[name]; assert.ok(l.length > 150, `${name}: ${l.length} notes`); assert.ok(l.at(-1).t < LENGTH[name] && l.at(-1).t > LENGTH[name] - 14, `${name}: the last note at ${l.at(-1).t} of ${LENGTH[name]} s`); assert.ok(own.forms || new Set(own.seeds).size >= 6, `${name}: more than one ride`);
    if (own.seeds) { const back = again(name), all = own.seeds.map(s => invent(l, s, back).plan.forms); assert.equal(back.length, l.length); assert.ok(back.every((j, i) => j < i - 9 || j < 0), `${name}: a repetition points back`); assert.equal(new Set(all.map(f => JSON.stringify(f))).size, 6, `${name}: every ride is another one`); assert.ok(new Set(all.flat().map(f => f.kind || f.k)).size >= 8, `${name}: all kinds of figures`); }
    for (const [seed, id] of (own.seeds || [0]).slice(0, 2).map((s, i) => [s, ['flitzer', 'mond'][i]])) {
      const spec = bikeById(id), b = new Bars(name, 0, spec, seed), set = [...b.set].sort((a, c) => a.t - c.t), q = judge(b); assert.equal(set.length, l.length - 1, `${name}: a bar for every note, the last one is the line it comes to rest on`);
      for (const [i, s] of set.entries()) { assert.ok(Math.abs(s.t - l[i].t) < 1e-9, `${name}: bar ${i} on its note`); const p = b.pose(s.t), v = -(p.x - s.x) * Math.sin(s.a) + (p.y - s.y) * Math.cos(s.a); assert.ok(Math.abs(v - (spec.r - spec.ay)) < 0.02, `${name}: ${v.toFixed(2)} m above bar ${i}`); }
      assert.ok(q.bad < (id === 'flitzer' ? 7 : 12), `${name} ${id} ${seed}: ${q.bad.toFixed(1)}`); assert.ok(b.stop <= LENGTH[name] + 1.5 && b.stop > l.at(-1).t, `${name}: over at ${b.stop.toFixed(1)} of ${LENGTH[name]} s`); assert.ok(own.forms || q.kinds.length >= 6, `${name} ${seed}: only ${q.kinds}`); assert.ok(q.same > 60, `${name} ${seed}: the same music looks the same in ${q.same.toFixed(0)} %`);
    }
  }
});

test('the goal is the painting and all above it and to the right of it, but not what lies below', () => {
  const arrive = (x, y, vx, vy = 0, i = 1) => { const track = trackOf(i), s = settled(track, 'flitzer'), e = track.end; assert.ok(!track.round); s.state = 'run'; const p = s.bike.getPosition(), dx = e.x + x - p.x, dy = e.y + y - p.y; for (const b of s.bodies) { const q = b.getPosition(); b.setPosition({ x: q.x + dx, y: q.y + dy }); b.setLinearVelocity({ x: vx, y: vy }); } for (let n = 0; n < 60 && s.state === 'run'; n++) s.step({ gas: 0, brake: 0, lean: 0 }); return s.state; };
  assert.equal(arrive(-4, 25, 15), 'done', 'flying over it'); assert.equal(arrive(-1.5, 1, 0), 'run', 'just come in'); assert.notEqual(arrive(-3, -14, 14, -2), 'done', 'falling past below it');
  assert.ok(LEVELS.filter((l, i) => trackOf(i).round).length === 7, 'where the way itself leads past above the goal, only the painting counts');
});

const ALL = LEVELS.map((_, i) => i), HALF = [0, 1, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120], IDS = BIKES.map(b => b.id);
const ridden = c => { for (let n = c.mine.length; n < LEGS; n++) { const b = c.legs[n].bikes.find(b => free(c, b)); assert.ok(b); choose(c, b); tried(c, 10); count(c); } return c; };
test('a race: five tracks from five paintings, each with two vehicles of one class from the garage that can ride it, each ridden once, and never the last race again', () => {
  let old = null; const seen = new Set(), hard = [0, 0, 0, 0, 0];
  for (let k = 0; k < 300; k++) {
    const own = k % 3 ? IDS.slice(0, 5 + k % 18) : IDS, c = draw(k * 7919, k % 2 ? ALL : HALF, own, old, []), ids = c.legs.map(l => l.id), at = ids.map(id => LEVELS.findIndex(l => l.id === id));
    assert.ok(goodRace(c)); assert.deepEqual(draw(k * 7919, k % 2 ? ALL : HALF, own, old, []), c, 'the same dice, the same race'); assert.equal(new Set(at.map(i => LEVELS[i].world)).size, LEGS); if (old) assert.ok(!old.legs.some(l => ids.includes(l.id)), 'other tracks than the last time');
    c.legs.forEach((l, n) => { assert.ok(l.bikes.length === 2 || own.length < 7 || !(k % 2), `a choice: ${own.length} ${l.id} ${l.bikes}`); assert.equal(new Set(l.bikes.map(leadOf)).size, 1, 'both with the same power'); for (const b of l.bikes) assert.ok(own.includes(b) && (k % 2 || HALF.includes(at[n])) && PAIRS[l.id][b], `${l.id} ${b}`); if (k % 2 && k % 3 === 0) hard[n] += PAIRS[l.id][l.bikes[0]][0] / 50; seen.add(l.id); });
    if (own.length >= 11 && k % 2) assert.equal(new Set(c.legs.flatMap(l => l.bikes)).size, 10, 'nothing is offered twice');
    for (const f of c.field) f.forEach((two, n) => two.forEach(([t, spot], i) => { const [three, twoStars, master] = goalsOf(c.legs[n].bikes[i], ids[n]); assert.ok(t >= master * 0.9 - 0.01 && t < twoStars * 1.9 && (spot === undefined || spot > 0.2 && spot < 0.9), `${ids[n]} ${t} ${three}`); }));
    old = ridden(c); assert.equal(new Set(old.rode).size, LEGS, 'another vehicle on each track'); assert.ok(over(old) && goodRace(old));
  }
  assert.ok(seen.size > 85, `much of the game comes up: ${seen.size}`); for (let n = 1; n < 5; n++) assert.ok(hard[n] > hard[n - 1] + 3, `from easy to hard: ${hard.map(v => v.toFixed(0))}`);
  for (let k = 0; k < 60; k++) { const c = draw(k, HALF, ['flitzer']); assert.ok(goodRace(ridden(c))); assert.equal(new Set(c.legs.map(l => l.id)).size, LEGS); for (const b of IDS) assert.ok(goodRace(ridden(draw(k, [0, 5, 10, 15, 20], [b])))); } // at the very beginning the garage holds one, and every vehicle finds its way
});

test('the rivals ride at about two stars to three, follow the last results a little, and each has a character', () => {
  const all = last => Array.from({ length: 150 }, (_, k) => draw(k, ALL, IDS, null, last)), mean = last => { let sum = 0; for (const c of all(last)) for (const f of c.field) f.forEach((q, n) => { sum += q[0][0] / goalsOf(c.legs[n].bikes[0], c.legs[n].id)[0]; }); return sum / 2250; }, even = mean([]), quick = mean([0.95, 1, 0.9]), slow = mean([0.2, 0.2, 0.2]);
  assert.ok(quick < even * 0.99 && slow > even * 1.02 && slow < even * 1.25, `${quick.toFixed(2)} ${even.toFixed(2)} ${slow.toFixed(2)}`);
  const t = [[], [], []], fell = [0, 0, 0]; for (const c of all([])) c.field.forEach((f, r) => f.forEach(([q], n) => { const [a, b] = goalsOf(c.legs[n].bikes[0], c.legs[n].id); t[r].push(q[0] / a); if (q[1]) fell[r]++; })); const mid = l => l.reduce((a, b) => a + b, 0) / l.length, wide = l => Math.sqrt(mid(l.map(v => (v - mid(l)) ** 2)));
  assert.ok(mid(t[0]) < mid(t[1]) && mid(t[0]) < mid(t[2]), 'the Direktorin is the quickest'); assert.ok(fell[0] > fell[1] * 1.5 && fell[1] > fell[2] * 3 && fell[2] < 30, `and falls the most, the Wärter hardly ever: ${fell}`); assert.ok(wide(t[1]) > wide(t[2]) * 1.2, 'the Maler is good one day and bad the next');
});

test('three tries, the best one counts, and one may go on after any that arrived', () => {
  const c = draw(5, ALL, IDS), [a] = c.legs[0].bikes; choose(c, a); assert.ok(goodRace(c)); assert.ok(!tried(c)); assert.equal(soFar(c), c); assert.ok(tried(c, 12, 'x')); assert.deepEqual(soFar(c).mine, [12]); assert.equal(c.mine.length, 0, 'only as if'); assert.ok(!tried(c, 13, 'y')); assert.equal(c.now, null, 'the third ends it'); assert.deepEqual([c.mine, c.runs, c.rode], [[12], ['x'], [a]]); assert.ok(goodRace(c));
  const [b] = c.legs[1].bikes; choose(c, b); tried(c, 9, 'z'); assert.equal(c.now.used, 1); assert.ok(goodRace(JSON.parse(JSON.stringify(c))), 'it waits between the tries'); count(c); assert.equal(c.mine[1], 9);
  choose(c, c.legs[2].bikes[1]); for (let i = 0; i < TRIES; i++) tried(c); assert.equal(c.mine[2], 0); assert.equal(orderOf(c, 2)[3].who, null, 'three falls: the last place, even if others fell as well');
});

test('the finale hangs where no plaque hangs yet, and every painting can get its own', () => {
  const ALL = LEVELS.map((_, i) => i), IDS = BIKES.map(b => b.id), id = c => WORLDS[LEVELS.find(l => l.id === c.legs[LEGS - 1].id).world].id, plates = []; let last = null;
  for (let n = 0; n < WORLDS.length; n++) { last = draw(n * 31 + 7, ALL, IDS, last, [], plates); assert.ok(goodRace(last)); assert.ok(!plates.includes(id(last)), `race ${n + 1}: ${id(last)} once more`); plates.push(id(last)); }
  assert.deepEqual([...plates].sort(), WORLDS.map(w => w.id).sort()); for (let k = 0; k < 20; k++) assert.ok(goodRace(draw(k, ALL, IDS, last, [], plates)), 'with all of them the races go on');
});

test('the rival in Endlos rides on the same ground, changes nothing for the rider, can be left behind, and the next one waits further on', () => {
  const trip = (mate, pace) => { // somebody rides with three lives
    const t = new Endless(4711), spec = bikeById('flitzer'), way = []; let m = null, left = 0, s = null, near = 0, n = 0;
    for (let life = 0; life < 3 && !(s?.far > 2200); life++) {
      if (life) t.again(); const far = s?.far; s = new Sim(t, spec); if (mate) m ? m.again(t.here, far) : m = new Mate(t, spec, 3); if (m) assert.ok(Math.abs(m.pose.bike.x - t.here.start.x) < 1.5 && m.here, 'he begins where I begin');
      s.state = 'run'; let cmd; for (let i = 0; s.state === 'run' && i < 120 * 200 && s.far < 2200; i++) { if (i % 3 === 0) cmd = steer(s, t, spec.top * pace); s.step(cmd); if (m) { const was = m.far; if (m.step(s.bike.getPosition().x, s.far, s.speed)) { left++; assert.ok(s.far - was > LOST - 5 || !t.chunks.some(c => was < c.x1), 'not before he is far behind'); } n++; if (m.here && Math.abs(m.far - s.far) < LOST) near++; assert.ok(m.form >= FORM[0] && m.form <= FORM[1]); } if (i % 60 === 0) way.push(+s.bike.getPosition().x.toFixed(4), +s.bike.getPosition().y.toFixed(4)); }
    }
    return { way, left, near: near / n, hearts: t.hearts.length, m };
  };
  const alone = trip(false, 1), both = trip(true, 1), slow = trip(true, 0.6); assert.deepEqual(both.way, alone.way, 'my own ride is the same with and without him'); assert.equal(both.hearts, alone.hearts, 'he takes no heart away');
  assert.ok(both.near > 0.6, `beside me ${Math.round(both.near * 100)} % of the way`); assert.ok(both.left >= 1 && both.m.beaten === both.left, `${both.left} left behind`); assert.ok(slow.near > 0.5, 'whoever rides slowly has him near as well: he waits'); assert.ok(slow.m.form <= both.m.form);
});

test('points for places, twice as many in the finale: level points go to whoever did better there, and the same race once more remembers the last try', () => {
  const p = t => [[t], [t]], c = { ...draw(5, ALL, IDS), field: [[p(10), p(10), p(10), p(10), p(10)], [p(11), p(11), p(11), p(11), p(11)], [[[12, 0.5], [12, 0.5]], p(9), p(12), p(12), p(12)]] }; c.mine = [9.99, 11]; c.rode = c.legs.slice(0, 2).map(l => l.bikes[0]); c.runs = ['', '']; assert.ok(goodRace(c));
  assert.deepEqual(orderOf(c, 0).map(q => q.who), [null, 0, 1, 2]); assert.deepEqual(orderOf(c, 1).map(q => q.who), [2, 0, null, 1], 'level means the place is mine'); const all = table(c); assert.deepEqual(all.map(q => q.p), [7, 6, 6, 3]); assert.deepEqual(all.map(q => q.who), [null, 2, 0, 1]); assert.equal(placeIn(all), 1); assert.ok(!over(c));
  assert.deepEqual([0, 1, 2, 3].map(k => worth(LEGS - 1, k)), POINTS.map(p => p * 2)); assert.equal(MOST, 30);
  const d = { ...c, mine: [20, 20, 20, 20, 20], rode: c.legs.map(l => l.bikes[0]), runs: ['a', 'b', 'c', 'd', 'e'] }; assert.ok(over(d)); assert.equal(placeIn(table(d)), 4); assert.equal(table(d).reduce((a, q) => a + q.p, 0), (LEGS + 1) * POINTS.reduce((a, b) => a + b)); const e = sameRace(d); assert.ok(goodRace(e) && !over(e) && !e.mine.length && e.was.mine.length === 5 && e.legs === d.legs && e.field === d.field && !sameRace(e).was.was);
  for (const bad of [null, {}, { ...c, legs: c.legs.slice(1) }, { ...c, legs: c.legs.map(l => ({ ...l, id: 'weg1' })) }, { ...c, legs: c.legs.map(l => ({ ...l, v: 99 })) }, { ...c, field: [] }, { ...c, mine: ['x'] }, { ...c, was: {} }, { ...c, now: {} }, { ...c, rode: [] }]) assert.ok(!goodRace(bad), 'a race that no longer fits is dropped, not ridden');
});

test('a race that waits from before the three tries goes on by the new rules', () => {
  const c = draw(5, ALL, IDS), old = { seed: 5, legs: c.legs.map(({ bikes, ...l }) => ({ ...l, bike: bikes[0] })), field: c.field.map((f, r) => f.map(([[t]], n) => r + n === 2 ? [t, 0.5, 2] : [t])), mine: [10, 11], runs: ['a', 'b'], was: { mine: [9, 9, 9, 9, 9], runs: ['', '', '', '', ''] } }, d = newer(JSON.parse(JSON.stringify(old)));
  assert.ok(goodRace(d)); assert.deepEqual(d.mine, [10, 11]); assert.deepEqual(d.rode, old.legs.slice(0, 2).map(l => l.bike)); assert.ok(Math.abs(d.field[0][2][0][0] - c.field[0][2][0][0] - 2) < 0.011, 'the seconds his fall cost'); assert.ok(over(ridden(d))); assert.equal(newer(c), c); assert.equal(newer(null), null); assert.equal(newer({ legs: [{ bike: 'x' }] }), null);
});

test('a rival is measured where one is oneself, also in a circle, and once he has fallen he comes by no more', () => {
  const run = Array.from({ length: 150 }, (_, i) => i < 75 ? [i, 0, 0] : [150 - i, 6, 0]), s = new Rival(run, 10, [15]); for (let i = 0; i < 60; i++) assert.ok(Math.abs(s.passed(i, 0) - i / 10) < 0.1);
  const q = new Rival(run, 10, [15, 0.4]); assert.ok(Math.abs(q.at(3) - 2) < 1e-9); assert.equal(q.at(6.1), null, 'he has fallen'); assert.equal(s.at(15.1), null, 'he has arrived'); for (let i = 0; i < 70; i += 5) q.passed(i, 0); assert.equal(q.passed(70, 0), Infinity);
  for (const b of BIKES) assert.ok(Math.abs(liftOf(b.id)) < 0.6, b.id); assert.equal(liftOf('flitzer'), 0);
});
