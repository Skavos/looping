// The engine: a real one, recorded at four speeds (CC0, see README). While it revs, one recording blends into the next.
const TURNS = [8.2, 13.1, 18.5, 26.2], LONG = 2, EDGE = 0.1, IDLE = 9, FULL = 34; // turns a second in each recording; each is a loop of two seconds with a bit more on both sides
const SIZE = { roller: 1.2, akrobat: 1.12, krebs: 1.06, feder: 1.08, frosch: 1.1, ninja: 1.1, blitz: 1.06, super: 1.08, retro: 0.9, buggy: 0.84, chopper: 0.78, brocken: 0.72, mond: 0.86, holz: 0.94 }; // small engines turn faster
const UP = [0.24, 0.45, 0.7, 9]; // four gears: it climbs, shifts, climbs again
let sample = null;
const load = ac => sample ||= fetch('motor.ogg').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => { sample = null; return null; });

export const prepareMotor = () => load(new OfflineAudioContext(1, 1, 48000));

// What makes it raw: the hum is driven into a bend, which gives it the growl in the middle a phone can play, and every turn is heard as a beat of its own.
const BEND = new Float32Array(1025).map((_, i) => { const x = (i - 512) / 512 * 5; return (Math.tanh(x + 0.55) - Math.tanh(0.55)) / 1.5; });
const beatOf = ac => ac.createPeriodicWave(new Float32Array([0, 0.25, 0.1, 0.05, 0.1]), new Float32Array([0, 0.3, 1, 0.18, 0.5]), { disableNormalization: true }); // two strokes that are not quite alike, twice round

export function motor(ac, out, id) {
  if (id === 'bmx') return { rev() {}, stop() {} }; // has pedals
  const g = ac.createGain(), lp = ac.createBiquadFilter(), mid = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), beat = ac.createGain(), drive = ac.createGain(), bend = ac.createWaveShaper(), turn = ac.createOscillator(), depth = ac.createGain(), size = SIZE[id] || 1;
  let loops = null, gear = 0, was = 0, wob = 0, cut = 0, gone = false; g.gain.value = 0; bend.curve = BEND; bend.oversample = '2x'; turn.setPeriodicWave(beatOf(ac)); turn.frequency.value = IDLE / 2; depth.gain.value = 0.3;
  hp.type = 'highpass'; hp.frequency.value = 130; mid.type = 'peaking'; mid.frequency.value = 430; mid.Q.value = 0.7; mid.gain.value = 8; lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5;
  turn.connect(depth).connect(beat.gain); turn.start(); drive.connect(bend).connect(hp).connect(mid).connect(beat).connect(lp).connect(g).connect(out);
  load(ac).then(buffer => {
    if (!buffer || gone) return;
    loops = TURNS.map((_, i) => { const s = ac.createBufferSource(), k = ac.createGain(), from = i * (LONG + EDGE * 2) + EDGE; s.buffer = buffer; s.loop = true; s.loopStart = from; s.loopEnd = from + LONG; k.gain.value = 0; s.connect(k).connect(drive); s.start(0, from + i * 0.37); return { s, k }; });
  });
  return {
    rev(spin, gas, t = ac.currentTime) { // spin: 0 standing, 1 as fast as wheels turn
      if (spin > UP[gear]) { gear++; cut = t + 0.07; } else if (gear && spin < UP[gear - 1] - 0.09) gear--;
      const lo = gear ? UP[gear - 1] * 0.62 : 0, hi = gear > 2 ? 1 : UP[gear], n = Math.max(0, Math.min(1, (spin - lo) / (hi - lo))) * 0.8 + gas * 0.14 + gear * 0.02; was += (n - was) * 0.3; wob += (Math.random() - 0.5) * 0.012 - wob * 0.08; // never quite even
      if (!loops) return; const turns = IDLE * (FULL / IDLE) ** Math.min(1, was) * (1 + wob), at = Math.log(turns), pull = t < cut ? 0 : gas; // the gas is off for a moment while it shifts
      loops.forEach(({ s, k }, i) => { // between two recordings both are heard, by their distance
        const me = Math.log(TURNS[i]), a = i ? Math.log(TURNS[i - 1]) : -9, b = i < 3 ? Math.log(TURNS[i + 1]) : 9, w = at < me ? (i ? (at - a) / (me - a) : 1) : (i < 3 ? (b - at) / (b - me) : 1);
        k.gain.setTargetAtTime(Math.sqrt(Math.max(0, w)), t, 0.04); s.playbackRate.setTargetAtTime(turns * size / TURNS[i], t, 0.05);
      });
      turn.frequency.setTargetAtTime(turns * size / 2, t, 0.05); depth.gain.setTargetAtTime(0.5 - was * 0.1, t, 0.06); drive.gain.setTargetAtTime(1 + pull * 1.6, t, 0.05); // it is rough when it has to pull, softer when it rolls
      lp.frequency.setTargetAtTime(800 + was * 700 + pull * 1300, t, 0.05); g.gain.setTargetAtTime(0.06 + was * 0.065 + pull * 0.02, t, 0.05);
    },
    stop() { gone = true; const t = ac.currentTime; g.gain.setTargetAtTime(0, t, 0.05); loops?.forEach(({ s }) => s.stop(t + 0.4)); turn.stop(t + 0.4); setTimeout(() => g.disconnect(), 600); },
  };
}
