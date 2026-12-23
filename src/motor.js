// The engine, made of single firings like a real one: a train of pulses, its speed is the engine speed, through a pipe of fixed size.
// Four gears: the engine climbs, shifts, climbs again. Every vehicle has its own.
const KINDS = { // when the cylinders fire within one turn and how hard; rough: share of noise
  single: { fire: [[0, 1]], rough: 0.5 }, twin: { fire: [[0, 1], [0.4, 0.86]], rough: 0.5 }, two: { fire: [[0, 1], [0.5, 0.74]], rough: 0.75 }, four: { fire: [[0, 1], [0.25, 0.9], [0.5, 0.96], [0.75, 0.88]], rough: 0.35 }, ticks: { fire: [[0, 1]], rough: 0.1 },
};
// kind, turns a second standing still and at full speed, size of the pipe (small is bright), loudness
const VOICE = {
  flitzer: ['single', 21, 92, 1, 1], holz: ['two', 17, 66, 0.86, 1], retro: ['single', 15, 62, 1.3, 1.1], roller: ['two', 27, 104, 0.66, 0.8], akrobat: ['single', 25, 108, 0.84, 0.95], buggy: ['four', 11, 44, 1.35, 1.05], krebs: ['two', 22, 82, 0.95, 0.9],
  blitz: ['four', 15, 66, 0.92, 1], chopper: ['twin', 11, 44, 1.5, 1.2], brocken: ['twin', 10, 40, 1.7, 1.25], frosch: ['two', 19, 76, 1.15, 0.9], ninja: ['four', 16, 72, 0.8, 0.9], super: ['four', 16, 74, 1, 1.05], feder: ['single', 23, 96, 0.76, 0.9], bmx: ['ticks', 0, 34, 0.45, 0.7],
  geist: ['hum', 150, 420], libelle: ['hum', 170, 390], mond: ['hum', 120, 330], magnet: ['hum', 95, 360], rakete: ['jet', 0, 0],
};
const TURN = 1024, TURNS = 12, UP = [0.24, 0.45, 0.7, 9], trains = {};

function train(ac, kind) { // twelve turns, none exactly like the other
  if (trains[kind]?.rate === ac.sampleRate) return trains[kind].buffer; const { fire, rough } = KINDS[kind], buffer = ac.createBuffer(1, TURN * TURNS, ac.sampleRate), d = buffer.getChannelData(0); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let t = 0; t < TURNS; t++) for (const [at, hard] of fire) {
    const i0 = Math.round((t + at + (R() - 0.5) * 0.014) * TURN), v = hard * (0.86 + R() * 0.28), len = kind === 'ticks' ? 60 : 420; let n = 0;
    for (let i = 0; i < len; i++) { n += (R() * 2 - 1 - n) * 0.55; const k = i / TURN, a = Math.min(1, i / 9); d[(i0 + i + d.length) % d.length] += v * a * (Math.exp(-k * 26) * 1.5 - Math.exp(-k * 11) * 0.55 + n * rough * Math.exp(-k * 14)); }
  }
  trains[kind] = { rate: ac.sampleRate, buffer }; return buffer;
}

export function motor(ac, out, noise, id) {
  const [kind, slow, fast, pipe, loud = 1] = VOICE[id] || VOICE.flitzer, g = ac.createGain(), all = []; g.gain.value = 0.0001; g.connect(out);
  const src = (buffer, to) => { const s = ac.createBufferSource(); s.buffer = buffer; s.loop = true; s.connect(to); s.start(0); all.push(s); return s; }, osc = (type, to, detune = 0) => { const o = ac.createOscillator(); o.type = type; o.detune.value = detune; o.connect(to); o.start(0); all.push(o); return o; };
  const filter = (type, f, q, gain) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (gain) b.gain.value = gain; return b; };
  let gear = 0, was = 0, set;
  if (kind === 'hum') { // electric, or something nobody can explain
    const lp = filter('lowpass', 900, 0.7), a = osc('triangle', lp), b = osc('sawtooth', lp, 7); lp.connect(g);
    set = (n, gas, t) => { a.frequency.setTargetAtTime(slow + (fast - slow) * n, t, 0.07); b.frequency.setTargetAtTime((slow + (fast - slow) * n) / 2, t, 0.07); lp.frequency.setTargetAtTime(500 + n * 900 + gas * 600, t, 0.08); g.gain.setTargetAtTime(0.016 + n * 0.018 + gas * 0.024, t, 0.08); };
  } else if (kind === 'jet') { // air and fire
    const bp = filter('bandpass', 500, 0.6), low = filter('lowpass', 190, 1), k = ac.createGain(); k.gain.value = 1.6; src(noise, bp); src(noise, low); bp.connect(g); low.connect(k).connect(g);
    set = (n, gas, t) => { bp.frequency.setTargetAtTime(360 + n * 500 + gas * 700, t, 0.12); g.gain.setTargetAtTime(0.03 + n * 0.04 + gas * 0.13, t, 0.1); };
  } else { // the pipe: three resonances that stay where they are while the engine revs
    const s = src(train(ac, kind), g), bend = ac.createWaveShaper(), lp = filter('lowpass', 1500, 0.5), p = [[210, 1.4, 7], [560, 1.8, 9], [1250, 1.6, 6]].map(([f, q, db]) => filter('peaking', f / pipe, q, db)), thin = filter('highpass', 70, 0.5), base = ac.sampleRate / TURN;
    s.disconnect(); bend.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.2)); s.connect(bend); [bend, ...p, thin, lp, g].reduce((a, b) => a.connect(b));
    set = (n, gas, t) => { s.playbackRate.setTargetAtTime(Math.max(0.02, (slow + (fast - slow) * n) / base), t, 0.045); lp.frequency.setTargetAtTime((900 + n * 1500 + gas * 2300) / Math.sqrt(pipe), t, 0.05); g.gain.setTargetAtTime(kind === 'ticks' ? 0.05 * Math.min(1, n * 4) : loud * (0.03 + gas * 0.04 + n * 0.012), t, 0.05); };
  }
  return {
    rev(spin, gas, t = ac.currentTime) { // spin: 0 standing, 1 as fast as wheels turn
      let n = spin; if (kind !== 'hum' && kind !== 'jet' && kind !== 'ticks') {
        if (spin > UP[gear] && t - was > 0.35) { gear++; was = t; g.gain.setTargetAtTime(0.012, t, 0.02); } else if (gear && spin < UP[gear - 1] * 0.72) { gear--; was = t; }
        n = Math.min(1, 0.1 * gas + (gear ? 0.3 : 0) + (gear ? 0.62 : 0.92) * Math.min(1, spin / (gear === 3 ? 0.95 : UP[gear]))); if (t - was < 0.07 && gear) return;
      }
      set(n, gas, t);
    },
    stop() { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.05); setTimeout(() => { for (const s of all) s.stop(); g.disconnect(); }, 320); },
  };
}
