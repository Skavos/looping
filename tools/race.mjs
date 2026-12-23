// Every vehicle on the same six tracks with the skilled test rider: node tools/race.mjs <part> <parts> <seconds each> [bikes]
import { BIKES } from '../src/bikes.js'; import { LEVELS, trackOf } from '../src/levels.js'; import { scout } from './scout.mjs';
const [part, parts, secs] = process.argv.slice(2).map(Number), only = process.argv[5]?.split(','), tracks = [1, 12, 27, 47, 63, 74]; let i = 0;
for (const b of BIKES) if (!only || only.includes(b.id)) { if (i++ % parts !== part) continue; const r = tracks.map(k => scout(trackOf(k), b, { secs, seed: 5 })); console.log(b.id.padEnd(9), r.map(q => q.ok ? q.time.toFixed(2) : '-').join(' ')); }
