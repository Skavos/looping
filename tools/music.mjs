// In Endlos a painting is to end together with its piece of music. Whole rides against a clock for the music: how many seconds after the end of the piece does the next painting come?
//   node tools/music.mjs <rides> <first number> [vehicle] [ohne]     ohne: as it is without music, after so many metres
import { Endless } from '../src/endless.js';
import { STEP } from '../src/sim.js';
import { bikeById } from '../src/bikes.js';
import { WORLDS } from '../src/levels.js';
import { person } from './flow.mjs';
const [n = 4, a = 1, id = 'flitzer', off] = process.argv.slice(2), spec = bikeById(id), src = (await import('node:fs')).readFileSync(new URL('../src/songs.js', import.meta.url), 'utf8');
const LENGTH = Function(`return ${src.match(/LENGTH = ({[^}]*})/)[1]}`)(), SCORE = Function(`return ${src.match(/SCORE = ({[^}]*})/)[1]}`)(), late = [], long = [], metres = [];
for (let k = 0; k < +n; k++) {
  const seed = +a + k, t = new Endless(seed, 0, 0, !!spec.ghost, spec.top); let clock = 0, came = 0, from = 0, world = t.first, quick = spec.top * 0.7, was = 0, ear = 0, tries = 0, last = -99;
  const song = () => LENGTH[SCORE[WORLDS[world].id]], left = () => { let r = came + song() - clock; while (clock + r - came < 140) r += song() + 1.5; return r; };
  while (clock < 1500 && tries < 90) {
    const r = person(t, spec, { late: 7, shaky: 0.2, top: 0.95 }, seed * 17 + tries, { pace: [1, 0.85, 0.7, 0.55][tries % 4], max: 1500 - clock, watch: (s, q) => {
      clock += STEP; quick += (Math.max(0, q.x - was) / STEP - quick) * STEP / 12; was = q.x; if (!off && (ear += STEP) > 0.5) { ear = 0; t.hear(left(), quick); } if (q.x > last + 60) { last = q.x; tries = 0; }
      for (const e of s.events) if (e.type === 'gate' && e.world !== world) { const d = clock - came, L = song() + 1.5, turns = Math.max(1, Math.round(d / L)); late.push(d - (turns * L - 1.5)); long.push(d); metres.push(e.x - from); world = e.world; came = clock; from = e.x; }
    } });
    clock += 1.4; tries++; t.again(); was = t.start.x; if (r.done) break;
  }
}
const q = (l, k) => { const s = [...l].sort((x, y) => x - y); return Math.round(s[Math.floor(k * (s.length - 1))]); };
console.log(id, off || 'mit Musik', `${late.length} paintings, next one ${[0.05, 0.25, 0.5, 0.75, 0.95].map(k => q(late, k)).join(' / ')} s after the piece, within 8 s: ${Math.round(late.filter(d => Math.abs(d) < 8).length / late.length * 100)} %, a painting lasts ${q(long, 0.1)} to ${q(long, 0.9)} s, ${q(metres, 0.1)} to ${q(metres, 0.9)} m`);
