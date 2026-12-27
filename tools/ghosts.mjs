// The Blitz rides every track: from this come the goals for everybody with more than 100 PS (src/goals.js) and the rival (public/geister/blitz.json). For 100 PS that is the Flitzer (record.mjs).
// The skilled rider begins with the ways of those who already know the track, so a few seconds are enough for each.
//   node tools/ghosts.mjs ride <part> <parts> <seconds each> <file> [vehicles] [tracks]    rides and writes line by line, goes on where the file ends
//   node tools/ghosts.mjs write <files>                                                    takes over what is faster than before ("write neu <files>": also what is slower, after a change of the physics; "neu:blitz,mond": all new rides, but only the goals of these may get stricter)
//   node tools/ghosts.mjs odd <limit> <files>                                              which rides are missing or slower than vehicle and track let expect (0.1: by 10 %), worst first: ride those again with more seconds
import fs from 'node:fs';
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES, LEADS } from '../src/bikes.js';
import { RUNS } from '../src/runs.js';
import { TIMES } from '../src/times.js';
import { tight, loose } from '../src/store.js';
import { scout, follow } from './scout.mjs';

const [job, ...rest] = process.argv.slice(2), others = BIKES.filter(b => LEADS.slice(1).includes(b.id)), fileOf = b => `public/geister/${b.id}.json`;
const known = Object.fromEntries(others.map(b => { try { return [b.id, JSON.parse(fs.readFileSync(fileOf(b)))]; } catch { return [b.id, {}]; } }));

if (job === 'ride') {
  const [part, parts, secs] = rest.slice(0, 3).map(Number), out = rest[3], bikes = rest[4] && rest[4] !== 'alle' ? rest[4].split(',') : null, tracks = rest[5]?.split(',');
  const done = new Map((fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(Boolean) : []).map(l => { const r = JSON.parse(l); return [r.bike + ' ' + r.id, r]; }));
  LEVELS.forEach((l, i) => { if (i % parts !== part || tracks && !tracks.includes(l.id)) return;
    const t = trackOf(i), first = { t: RUNS[l.id][0], run: loose(RUNS[l.id][1]) }, found = others.filter(b => known[b.id][l.id]).map(b => ({ t: known[b.id][l.id][0], run: loose(known[b.id][l.id][1]) })); // whoever has ridden it before shows the others the way
    for (const b of others) { if (bikes && !bikes.includes(b.id)) continue; const had = done.get(b.id + ' ' + l.id); if (had) { if (had.run) found.push({ t: had.t, run: loose(had.run) }); continue; }
      const old = known[b.id][l.id], guides = [old && loose(old[1]), first.run, found[found.length - 1]?.run, [...found].sort((a, c) => a.t - c.t)[0]?.run].filter((q, n, all) => q && all.indexOf(q) === n);
      const r = scout(t, b, { secs, seed: i * 31 + b.stars + 1, guides }), run = []; const line = { bike: b.id, id: l.id, t: null, at: Math.round(r.at?.x || 0) };
      if (r.ok) { const f = follow(t, b, r.tape, s => { while (run.length / 15 <= s.time) { const p = s.bike.getPosition(); run.push([p.x, p.y, s.bike.getAngle()]); } }); line.t = Math.round(f.time * 1000) / 1000; line.run = tight(run); found.push({ t: line.t, run }); }
      fs.appendFileSync(out, JSON.stringify(line) + '\n');
    }
  });
}

if (job === 'odd') {
  const T = {}; for (const f of rest.slice(1)) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l), k = r.bike + ' ' + r.id; if (!(k in T) || r.t && (!T[k] || r.t < T[k])) T[k] = r.t; }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1] || 0, P = Object.entries(T).map(([k, t]) => [...k.split(' '), t && Math.log(t)]), A = Object.fromEntries(P.map(q => [q[0], 0])), B = Object.fromEntries(P.map(q => [q[1], 0]));
  for (let n = 0; n < 12; n++) { for (const b in A) A[b] = med(P.filter(q => q[0] === b && q[2]).map(q => q[2] - B[q[1]])); for (const i in B) B[i] = med(P.filter(q => q[1] === i && q[2]).map(q => q[2] - A[q[0]])); }
  for (const [b, i, r] of P.map(([b, i, t]) => [b, i, t ? t - A[b] - B[i] : 9]).filter(q => q[2] > +rest[0]).sort((a, b) => b[2] - a[2])) console.log(b, i, r === 9 ? 'missing' : r.toFixed(2));
}

if (job === 'write') { // a goal never gets stricter behind the player's back: for that say "neu" first
  const fresh = /^neu/.test(rest[0]), stern = rest[0].split(':')[1]?.split(','), files = fresh ? rest.slice(1) : rest, { GOALS } = await import('../src/goals.js'), { threeOf } = await import('../src/records.js'), goals = {}, open = [];
  for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l), old = known[r.bike][r.id]; if (r.t && (!old || fresh && !old.now || r.t < old[0])) known[r.bike][r.id] = Object.assign([r.t, r.run], { now: true }); else if (fresh && !r.t && old && !old.now) delete known[r.bike][r.id]; } // no longer rideable: the Flitzer's goal counts there
  fs.mkdirSync('public/geister', { recursive: true });
  for (const b of others) {
    const mine = known[b.id], ids = LEVELS.map(l => l.id).filter(id => mine[id]); open.push(...LEVELS.filter(l => !mine[l.id]).map(l => `${b.id} ${l.id}`));
    goals[b.id] = Object.fromEntries(ids.map(id => [id, fresh && (!stern || stern.includes(b.id)) ? threeOf(mine[id][0], id) : Math.max(threeOf(mine[id][0], id), GOALS[b.id]?.[id] || 0)]));
    fs.writeFileSync(fileOf(b), `{\n${ids.map(id => `"${id}":${JSON.stringify([mine[id][0], mine[id][1]])}`).join(',\n')}\n}\n`);
  }
  fs.writeFileSync('src/goals.js', `// Written by tools/ghosts.mjs: seconds for three stars with more than 100 PS, ridden by the Blitz; for 100 PS see times.js. Two stars follow from it (records.js).\nexport const GOALS = {\n${others.map(b => `  ${b.id}: { ${Object.entries(goals[b.id]).map(([k, v]) => `${k}: ${v}`).join(', ')} },`).join('\n')}\n};\n`);
  console.log(`${others.reduce((n, b) => n + Object.keys(goals[b.id]).length, 0)} rides, open: ${open.join(', ') || 'none'}`);
}
