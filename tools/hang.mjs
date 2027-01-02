// How hard is each painting, and is gas alone enough there? For the order in which they hang (HANGING in src/levels.js): node tools/hang.mjs <part> <parts>
// A learner (late, a little shaky) rides every track nine times with the Flitzer, and once somebody who only presses the gas.
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Sim } = await import('../src/sim.js'), { LEVELS, WORLDS, trackOf } = await import('../src/levels.js'), { BIKES } = await import('../src/bikes.js'), { person } = await import('./flow.mjs');
const [part = 0, parts = 1] = process.argv.slice(2).map(Number), LEARNS = { late: 12, shaky: 0.35, top: 0.9 };
WORLDS.forEach((w, n) => { if (n % parts !== part) return; let gas = 0, fell = 0, rides = 0;
  LEVELS.forEach((l, i) => { if (l.world !== n) return; const t = trackOf(i), s = new Sim(t, BIKES[0]); for (let k = 0; k < 60; k++) s.step({ gas: 0, brake: 0, lean: 0 }); s.state = 'run'; while (s.state === 'run' && s.time < 40) s.step({ gas: 1, brake: 0, lean: 0 }); if (s.state === 'done') gas++;
    for (let k = 0; k < 9; k++, rides++) if (!person(t, BIKES[0], LEARNS, k * 77 + i + 1, { pace: [1, 0.85, 0.7][k % 3], max: 45 }).done) fell++; });
  console.log(String(n).padStart(2), w.name.padEnd(18), `falls ${Math.round(fell / rides * 100)} %`.padEnd(13), `gas alone does ${gas} of 5`);
});
