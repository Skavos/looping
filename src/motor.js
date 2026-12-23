// The engine: a real one, recorded at four speeds (CC0, see README). While it revs, one recording blends into the next.
const TURNS = [8.2, 13.1, 18.5, 26.2], LONG = 2, EDGE = 0.1, IDLE = 9, FULL = 34; // turns a second in each recording; each is a loop of two seconds with a bit more on both sides
const SIZE = { roller: 1.2, akrobat: 1.12, krebs: 1.06, feder: 1.08, frosch: 1.1, ninja: 1.1, blitz: 1.06, super: 1.08, retro: 0.9, buggy: 0.84, chopper: 0.78, brocken: 0.72, mond: 0.86, holz: 0.94 }; // small engines turn faster
const UP = [0.24, 0.45, 0.7, 9]; // four gears: it climbs, shifts, climbs again
let sample = null;
const load = ac => sample ||= fetch('motor.ogg').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => { sample = null; return null; });

export function motor(ac, out, id) {
  if (id === 'bmx') return { rev() {}, stop() {} }; // has pedals
  const g = ac.createGain(), lp = ac.createBiquadFilter(), size = SIZE[id] || 1; let loops = null, gear = 0, was = 0, gone = false; g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4; lp.connect(g).connect(out);
  load(ac).then(buffer => {
    if (!buffer || gone) return;
    loops = TURNS.map((_, i) => { const s = ac.createBufferSource(), k = ac.createGain(), from = i * (LONG + EDGE * 2) + EDGE; s.buffer = buffer; s.loop = true; s.loopStart = from; s.loopEnd = from + LONG; k.gain.value = 0; s.connect(k).connect(lp); s.start(0, from + i * 0.37); return { s, k }; });
  });
  return {
    rev(spin, gas, t = ac.currentTime) { // spin: 0 standing, 1 as fast as wheels turn
      if (spin > UP[gear]) gear++; else if (gear && spin < UP[gear - 1] - 0.09) gear--;
      const lo = gear ? UP[gear - 1] * 0.62 : 0, hi = gear > 2 ? 1 : UP[gear], n = Math.max(0, Math.min(1, (spin - lo) / (hi - lo))) * 0.8 + gas * 0.14 + gear * 0.02; was += (n - was) * 0.3;
      if (!loops) return; const turns = IDLE * (FULL / IDLE) ** Math.min(1, was), at = Math.log(turns);
      loops.forEach(({ s, k }, i) => { // between two recordings both are heard, by their distance
        const me = Math.log(TURNS[i]), a = i ? Math.log(TURNS[i - 1]) : -9, b = i < 3 ? Math.log(TURNS[i + 1]) : 9, w = at < me ? (i ? (at - a) / (me - a) : 1) : (i < 3 ? (b - at) / (b - me) : 1);
        k.gain.setTargetAtTime(Math.sqrt(Math.max(0, w)), t, 0.04); s.playbackRate.setTargetAtTime(turns * size / TURNS[i], t, 0.05);
      });
      lp.frequency.setTargetAtTime(700 + was * 1500 + gas * 2400, t, 0.06); g.gain.setTargetAtTime(0.2 + was * 0.12 + gas * 0.24, t, 0.06);
    },
    stop() { gone = true; const t = ac.currentTime; g.gain.setTargetAtTime(0, t, 0.05); loops?.forEach(({ s }) => s.stop(t + 0.4)); setTimeout(() => g.disconnect(), 600); },
  };
}
