// How good are the rides over the bars? A ride counts as good if every note is hit from above, no bar has to come out of nowhere or vanish at once, and nothing turns madly.
// node tools/bars.mjs                    looks at every ride that is in the game
// node tools/bars.mjs find <part> <parts> <how many>   draws so many for its share of the pieces and prints the best seeds
import { Bars } from '../src/bars.js'; import { LEDGER } from '../src/notes.js'; import { BIKES } from '../src/bikes.js';
export function judge(b) {
  const o = b.notes, set = b.set, n = o.length; let from = 0, wild = 0, late = 0, soon = 0, sunk = 0, deep = 0;
  for (let i = 1; i < n - 1; i++) { const q = o[i]; if (!q.off && !q.held && (q.hit < 0.2 || q.go < 0.2)) from++; const T = o[i + 1].t - q.t; if (!q.spin && Math.abs(o[i + 1].a - q.a) / T > 16) wild++; if (q.spin && Math.abs(o[i + 1].a - q.a) / T > 24) wild++; }
  for (const q of set) { if (q.from > 0 && q.t - q.from < 0.3) late++; if (q.to < 1e8 && q.to - (q.till ?? q.t) < 0.25) soon++; if (q.deep > 0.28) sunk++; } const y = o.map(q => q.y), wow = b.forms.reduce((s, f) => s + (f.k === 'loop' ? 3 : f.k === 'shaft' ? 2 : f.k === 'jump' ? 1.5 : 1), 0) / o[n - 1].t * 10; // how much happens in ten seconds
  return { from, wild, late, soon, sunk, tall: Math.max(...y) - Math.min(...y), long: b.end.x, wow, bad: (from * 3 + wild * 2 + late * 1.5 + soon + sunk) / n * 100 };
}
const show = j => Object.entries(j).map(([k, v]) => `${k} ${k === 'bad' ? v.toFixed(1) : Math.round(v)}`).join('  '), [, me, job, part, parts, many] = process.argv;
if (me?.endsWith('bars.mjs')) {
  if (job === 'find') { const names = Object.keys(LEDGER).filter((n, i) => LEDGER[n].seeds && i % parts == part); for (const name of names) { const l = []; for (let s = 1; s <= many; s++) l.push([s, judge(new Bars(name, 0, BIKES[0], s))]); const wow = l.map(q => q[1].wow).sort((a, b) => a - b)[Math.floor(many * 0.65)], g = l.filter(q => q[1].wow >= wow).sort((a, b) => a[1].bad - b[1].bad); // only among the third in which most happens
    console.log(JSON.stringify({ name, seeds: g.slice(0, 6).map(q => q[0]), bad: g.slice(0, 6).map(q => +q[1].bad.toFixed(1)), wow: g.slice(0, 6).map(q => +q[1].wow.toFixed(2)), tall: Math.round(g[0][1].tall) })); } }
  else for (const [name, q] of Object.entries(LEDGER)) for (const seed of q.seeds || [0]) { const t = performance.now(), b = new Bars(name, 0, BIKES[0], seed); console.log(name.padEnd(14), String(seed).padStart(4), show(judge(b)), ` ${Math.round(performance.now() - t)} ms`); }
}
