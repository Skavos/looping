import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../src/sim.js';
import { BIKES, bikeById } from '../src/bikes.js';
import { DESIGNS } from '../src/designs.js';
import { Track } from '../src/track.js';
import { LEVELS, WORLDS, PIECES, trackOf, buildOwn, encode, decode, guessPar } from '../src/levels.js';
import { TIMES } from '../src/times.js';
import { RUNS } from '../src/runs.js';
import { cloudLine, cloudSign, readCloud } from '../src/cloud.js';
import { Endless, KINDS } from '../src/endless.js';
import { ride, steer } from '../tools/bot.mjs';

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
    const pieces = Array.from({ length: 1 + rnd(12) }, () => [PIECES[rnd(PIECES.length)][0], rnd(3)]), s = new Sim(buildOwn(pieces, rnd(WORLDS.length)), BIKES[rnd(BIKES.length)]); s.state = 'run';
    let still = 0; while (s.state === 'run' && s.time < 40) { s.step({ gas: 1, brake: 0, lean: 0 }); still = s.speed < 0.05 && s.grounded ? still + 1 : 0; assert.ok(still < 500, pieces.join(' ')); }
  }
});

test('own tracks survive the way through their code', () => {
  for (const [k] of PIECES) for (const size of [0, 1, 2]) { const m = { world: 3, pieces: [['g', 1], [k, size]], par: 12.3 }, d = decode(encode(m)); assert.deepEqual([d.world, d.pieces, d.par], [m.world, m.pieces, m.par]); assert.ok(guessPar(buildOwn(m.pieces, 3)) > 0); }
  for (const bad of ['', 'quatsch', 'LOOP1-', 'LOOP1-16-g1-10', 'LOOP1-99-g1-10']) assert.ok(!decode(bad), bad);
});

test('damaged saved data is dropped piece by piece, good data stays', async () => {
  const box = { looping: JSON.stringify({ best: { canyon1: { t: 12, s: 3, bike: 'flitzer' }, canyon2: { t: 'x' } }, maps: [{ id: 'a' }, { id: 'b', name: 'Meine', world: 1, pieces: [['g', 1]], par: 5 }], bike: 'weg', last: 999, design: { flitzer: 'hai', retro: 'weg', weg: 'hai' } }) };
  globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
  const { store, save } = await import('../src/store.js');
  assert.deepEqual(Object.keys(store.best), ['canyon1']); assert.deepEqual(store.design, { flitzer: 'hai' }); assert.deepEqual(store.maps.map(m => m.id), ['b']); assert.equal(store.bike, 'flitzer'); assert.equal(store.last, 0);
  assert.ok(save()); assert.equal(JSON.parse(box.looping).best.canyon1.t, 12);
});

const flat = () => { const t = new Track(6).straight(80).finish(); t.gravity = 10.6; return t; };
const settled = (track, id) => { const s = new Sim(track, bikeById(id)); for (let i = 0; i < 60; i++) s.step({ gas: 0, brake: 0, lean: 0 }); s.state = 'run'; return s; };
const run = (s, seconds, cmd, each) => { for (let i = 0; i < seconds * 120 && s.state === 'run'; i++) { s.step(cmd); each?.(s); } return s; };
const upside = (s, height) => { const V = s.bike.getPosition().constructor, p = s.bike.getPosition(); for (const b of [s.rear, s.front]) { const q = b.getPosition(); b.setTransform(new V(2 * p.x - q.x, 2 * p.y - q.y + height), 0); } s.bike.setTransform(new V(p.x, p.y + height), Math.PI); };

test('every vehicle has four designs with names of their own', () => {
  assert.deepEqual(Object.keys(DESIGNS).sort(), BIKES.map(b => b.id).sort());
  for (const [k, all] of Object.entries(DESIGNS)) { assert.equal(all.length, 4, k); assert.equal(new Set(all.map(d => d.id)).size, 4, k); }
});

test('the cage: landing on the roof is a crash for others, the buggy gets back on its wheels', () => {
  for (const [id, end] of [['flitzer', 'crashed'], ['buggy', 'run']]) { const s = settled(flat(), id); upside(s, 1.6); run(s, 1, { gas: 0, brake: 0, lean: 0 }); assert.equal(s.state, end, id); if (id === 'buggy') { run(s, 1.5, { gas: 0, brake: 0, lean: 1 }, q => { if (Math.cos(q.bike.getAngle()) > 0.8) q.up = true; }); assert.ok(s.up, 'stands again'); } }
  const s = settled(flat(), 'buggy'); upside(s, 1.6); run(s, 6, { gas: 0, brake: 0, lean: 0 }); assert.equal(s.state, 'crashed', 'does not lie there forever');
});

test('the engine never brakes: every ride up the same ramp leaves it equally fast', () => {
  const lip = [22, 22.4, 22.9, 23.3, 23.8].map(run0 => { const t = new Track(9).straight(run0).kick(22, 8).gap(9, -1).straight(60).finish(); t.gravity = 10.6; const s = settled(t, 'flitzer'), x = t.strips[0].at(-1).x; let v = 0; run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { if (!v && q.bike.getPosition().x > x) v = q.speed; }); return v; });
  assert.ok(Math.max(...lip) - Math.min(...lip) < 0.25 && Math.min(...lip) > 14.3, lip.map(v => v.toFixed(2)).join(' '));
});

test('without springs the wheels stay where they are bolted on', () => {
  const s = settled(flat(), 'holz'), away = () => { const p = s.bike.getPosition(), q = s.rear.getPosition(); return Math.hypot(p.x - q.x, p.y - q.y); }, d = away(); let most = 0; run(s, 5, { gas: 1, brake: 0, lean: 0 }, () => { most = Math.max(most, Math.abs(away() - d)); }); assert.ok(most < 0.03, most.toFixed(3));
});

test('the magnet passes a loop that is too slow for others', () => {
  for (const [id, end] of [['flitzer', false], ['magnet', true]]) { const t = new Track(6).straight(14).loop(3).straight(30).finish(); t.gravity = 10.6; const s = settled(t, id); let past = false; for (let i = 0; i < 1500 && s.state === 'run'; i++) { s.step({ gas: s.speed < 3 ? 1 : 0, brake: 0, lean: 0 }); past ||= s.bike.getPosition().x > t.loops[0].cx + 5; } assert.equal(past, end, id); }
});

test('the magnet lets go at the end of the line and jumps as far as others', () => {
  const far = ['flitzer', 'magnet'].map(id => { const t = new Track(9).straight(24).kick(22, 8).gap(40).straight(5).finish(); t.gravity = 10.6; const s = settled(t, id); run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { if (q.bike.getPosition().y > 8) q.x = q.bike.getPosition().x; }); return s.x; });
  assert.ok(Math.abs(far[0] - far[1]) < 0.25, far.map(x => x.toFixed(1)).join(' '));
});

test('the moon car flies further than others and still comes down in space', () => {
  const jump = (id, g) => { const t = new Track(9).straight(24).kick(22, 8).gap(9, -1).straight(90).finish(); t.gravity = g; const s = settled(t, id), lip = t.strips[0].at(-1).x; let far = 0; run(s, 9, { gas: 1, brake: 0, lean: 0 }, q => { const x = q.bike.getPosition().x; if (!far && x > lip + 3 && q.grounded) far = x - lip; }); assert.notEqual(s.state, 'crashed', id); return far; };
  assert.ok(jump('mond', 10.6) > jump('flitzer', 10.6) + 4); const space = [jump('flitzer', 6.4), jump('mond', 6.4)]; assert.ok(space[1] > space[0] && space[1] < 40, space.map(x => x.toFixed(1)).join(' '));
});

test('the spring bike bounces lower each time with gas, and not at all without', () => {
  const land = gas => { const t = new Track(9).straight(24).kick(22, 8).gap(9, -1).straight(90).finish(); t.gravity = 10.6; const r = settled(t, 'feder'), tops = [], lip = t.strips[0].at(-1).x; let down = false; for (let i = 0; i < 1000 && r.state === 'run'; i++) { const x = r.bike.getPosition().x; r.step({ gas: x > lip ? gas : 1, brake: 0, lean: 0 }); if (r.events.some(e => e.type === 'spring')) { tops.push(0); down = true; } if (down) tops[tops.length - 1] = Math.max(tops.at(-1), r.bike.getPosition().y - 8); } assert.notEqual(r.state, 'crashed'); return tops; };
  const on = land(1); assert.ok(on.length >= 2 && on.length <= 5, on.length + ' bounces'); for (let i = 1; i < on.length; i++) assert.ok(on[i] < on[i - 1], on.map(x => x.toFixed(2)).join(' ')); assert.equal(land(0).length, 0);
});

test('the frog jumps once per press and only from the ground', () => {
  const s = settled(flat(), 'frosch'), y0 = s.bike.getPosition().y; let top = 0, jumps = 0; run(s, 3, { gas: 1, brake: 0, lean: 0, hop: true }, q => { top = Math.max(top, q.bike.getPosition().y - y0); jumps += q.events.filter(e => e.type === 'spring').length; });
  assert.equal(jumps, 1); assert.ok(top > 1.5 && top < 2.6, `${top.toFixed(2)} m`); assert.equal(s.state, 'run');
  const f = settled(flat(), 'flitzer'); run(f, 1, { gas: 0, brake: 0, lean: 0, hop: true }, q => assert.ok(!q.events.length, 'others do not jump'));
});

test('the trampoline throws every vehicle up, the rocket flies further than the first vehicle', () => {
  const far = {}; for (const b of BIKES) { const t = new Track(6).straight(12).spring(9.5).straight(90).finish(); t.gravity = 10.6; const s = settled(t, b.id); let top = 0, x0 = 0; run(s, 5, { gas: 1, brake: 0, lean: 0 }, q => { const p = q.bike.getPosition(); if (!x0 && q.events.some(e => e.type === 'spring')) x0 = p.x; if (x0 && !far[b.id] && q.air > 0.2) q.fly = true; if (q.fly && q.grounded && !far[b.id]) far[b.id] = p.x - x0; top = Math.max(top, p.y - 6); }); assert.ok(top > 3.6 && top < (b.light ? 10.5 : 7.5), `${b.id} ${top.toFixed(1)} m`); }
  assert.ok(far.rakete > far.flitzer + 3, JSON.stringify(far));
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
  for (const seed of [1, 2, 3, 4]) {
    const t = new Endless(seed), kinds = new Set(), worlds = new Set(), seen = new Set(); let end = 0, last = '';
    for (let x = 0; x < 6000; x += 6) {
      t.advance(x, 99); assert.ok(t.x > x + 129, 'built ahead'); assert.ok(t.chunks.length < 9, 'forgets what is far behind');
      for (const c of t.chunks) if (!seen.has(c)) {
        seen.add(c); assert.ok(Math.abs(c.x0 - end) < 0.01, 'no hole between stretches'); end = c.x1; worlds.add(c.world); for (const k of c.kind.split('+')) { kinds.add(k); assert.ok(k !== last || k === 'gerade', 'no repeat'); last = k; }
        const y = c.strips.flatMap(s => s.map(p => p.y)); assert.ok(Math.min(...y) > 2.4 && Math.max(...y) < 60 && y.every(Number.isFinite), `height ${Math.min(...y)} ${Math.max(...y)}`);
      }
    }
    assert.ok(kinds.size > Object.keys(KINDS).length * 0.7, `${kinds.size} kinds`); assert.ok(worlds.size > 9, `${worlds.size} worlds`);
  }
  const a = new Endless(5), b = new Endless(5), c = new Endless(6); assert.deepEqual(a.strips, b.strips); assert.notDeepEqual(a.strips, c.strips);
});

test('a rider gets far on the endless track, also after falls, and through the gates into other gravity', () => {
  const t = new Endless(12); let x = 0, falls = 0, tries = 0, gates = 0, bodies = 0, spot = null;
  while (x < 1500 && falls < 60) {
    const s = settled(t, 'flitzer'), limit = [13, 10, 16, 8, 30][tries % 5]; let c, i = 0; s.state = 'run';
    while (s.state === 'run' && x < 1500 && i < 40000) { if (i++ % 3 === 0) c = steer(s, t, limit); s.step(c); x = s.bike.getPosition().x; for (const e of s.events) if (e.type === 'gate') { gates++; assert.equal(-s.world.getGravity().y, t.chunks.find(q => q.gate?.x === e.x).g); } bodies = Math.max(bodies, s.world.getBodyCount()); }
    if (x < 1500) { falls++; tries = t.here === spot ? tries + 1 : 0; spot = t.here; t.again(); assert.ok(t.start.x <= t.here.x1 && t.start.x >= t.here.x0, 'begins again where the last stretch began'); x = 0; }
  }
  assert.ok(falls < 60, `${falls} falls`); assert.ok(gates > 2, `${gates} gates`); assert.ok(bodies < 60, `${bodies} bodies`);
});

test('the ceiling of a cave stops the helmet but leaves room to ride', () => {
  const t = new Track(5).straight(10).cave(q => q.straight(40), 3.8, 0.9, 7).straight(12).finish(); t.gravity = 10.6; const r = t.roofs[0];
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
