// How good are the rides over the bars? A ride counts as good if every note is hit from above, no bar has to come out of nowhere or vanish at once, and nothing turns madly.
// node tools/bars.mjs                    looks at every ride that is in the game
// node tools/bars.mjs find <part> <parts> <how many>   draws so many for its share of the pieces and prints the best seeds
import { Bars } from '../src/bars.js'; import { LEDGER, again, hits } from '../src/notes.js'; import { BIKES } from '../src/bikes.js';
export function judge(b) {
  const o = b.notes, set = b.set, n = o.length; let from = 0, wild = 0, late = 0, soon = 0, sunk = 0, deep = 0;
  for (let i = 1; i < n - 1; i++) { const q = o[i]; if (!q.off && !q.held && !q.roll && !o[i - 1].roll && (q.hit < 0.2 || q.go < 0.2)) from++; const T = o[i + 1].t - q.t; if (!q.spin && Math.abs(o[i + 1].a - q.a) / T > 16) wild++; if (q.spin && Math.abs(o[i + 1].a - q.a) / T > 24) wild++; }
  for (const q of set) { if (q.from > 0 && q.t - q.from < 0.3) late++; if (q.to < 1e8 && q.to - (q.till ?? q.t) < 0.25) soon++; if (q.deep > 0.28) sunk++; } const y = o.map(q => q.y), wow = b.forms.reduce((s, f) => s + (f.k === 'jump' ? 1.5 : f.k === 'steps' || f.k === 'keys' ? 1 : f.k === 'loop' ? 3 : f.k === 'shaft' ? 2 : f.n / 4), 0) / o[n - 1].t * 10; // how much happens in ten seconds
  const kinds = [...new Set(b.forms.map(f => f.kind || f.k))];
  const at = new Map(hits(b.name).map((h, i) => [h.t, i])), figure = [], back = again(b.name); for (const f of b.forms) for (let k = 0; k < (f.n || 1); k++) figure[at.get(o[f.at + k].t)] = f.kind || f.k; // does the same music look the same? Two notes sooner or later do not count
  let same = 0, all = 0; for (const [i, j] of back.entries()) if (j >= 0 && (figure[i] || figure[j])) { all++; if ([0, -1, 1, -2, 2].some(d => figure[i] ? figure[j + d] === figure[i] : figure[i + d] === figure[j])) same++; }
  return { kinds, same: all ? same / all * 100 : 100, from, wild, late, soon, sunk, tall: Math.max(...y) - Math.min(...y), long: b.end.x, wow, bad: (from * 3 + wild * 2 + late * 1.5 + soon + sunk) / n * 100 };
}
const show = j => Object.entries(j).map(([k, v]) => `${k} ${k === 'kinds' ? v.length : k === 'bad' ? v.toFixed(1) : Math.round(v)}`).join('  '), [, me, job, part, parts, many] = process.argv;
if (me?.endsWith('bars.mjs')) {
  if (job === 'find') { const worth = q => q.bad + (100 - q.same) * 0.15; // clean, and the same music looks the same
    const names = Object.keys(LEDGER).filter((n, i) => LEDGER[n].seeds && i % parts == part); for (const name of names) { const l = []; for (let s = 1; s <= many; s++) l.push([s, judge(new Bars(name, 0, BIKES[0], s))]); const by = k => l.map(q => q[1][k]).sort((a, b) => a - b), wow = by('wow')[Math.floor(many * 0.4)], most = l.map(q => q[1].kinds.length).sort((a, b) => b - a)[Math.floor(many * 0.35)];
    const g = l.filter(q => q[1].wow >= wow && q[1].kinds.length >= most).sort((a, b) => worth(a[1]) - worth(b[1])).slice(0, 24), best = [], far = BIKES.find(b => b.id === 'buggy'); // only where much happens, and different things
    for (const q of g) q[1].bad = (q[1].bad + judge(new Bars(name, 0, far, q[0])).bad) / 2; // a long one has to get through as well
    while (best.length < 6 && g.length) { const like = q => { const l = Math.max(0, ...best.map(p => q[1].kinds.filter(k => p[1].kinds.includes(k)).length / Math.max(q[1].kinds.length, p[1].kinds.length))); return l === 1 ? 99 : l; }; g.sort((a, b) => worth(a[1]) + like(a) * 6 - worth(b[1]) - like(b) * 6); best.push(g.shift()); } // and every ride rather unlike the others
    console.log(JSON.stringify({ name, seeds: best.map(q => q[0]), bad: best.map(q => +q[1].bad.toFixed(1)), same: best.map(q => Math.round(q[1].same)), wow: best.map(q => +q[1].wow.toFixed(1)), kinds: best.map(q => q[1].kinds.length), all: new Set(best.flatMap(q => q[1].kinds)).size, tall: best.map(q => Math.round(q[1].tall)) })); } }
  else for (const [name, q] of Object.entries(LEDGER)) for (const seed of q.seeds || [0]) { const t = performance.now(), b = new Bars(name, 0, BIKES[0], seed); console.log(name.padEnd(14), String(seed).padStart(4), show(judge(b)), ` ${Math.round(performance.now() - t)} ms`); }
}
