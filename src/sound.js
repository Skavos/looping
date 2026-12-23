// All sounds are made on the spot, no files.
import { store } from './store.js';
let ac, out, music, noise, engine, timer, song = null, step = 0, next = 0;

export function wake() { // browsers allow sound only after a tap
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = 0.9; out.connect(comp); music = ac.createGain(); music.gain.value = 0.32; music.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
const on = () => ac && store.sound;

function tone(f, len, { type = 'triangle', vol = 0.2, to = f, wait = 0, bus = out } = {}) {
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
}
function hiss(len, f, vol, { q = 1, type = 'bandpass', to = f, wait = 0 } = {}) {
  const t = ac.currentTime + wait, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len);
}
let lastHit = 0;
export const play = {
  land(k) { if (!on() || ac.currentTime - lastHit < 0.12) return; lastHit = ac.currentTime; const v = Math.min(1, k / 3); hiss(0.1, 260, 0.35 * v, { type: 'lowpass' }); tone(110, 0.12, { type: 'sine', vol: 0.4 * v, to: 52 }); },
  knock() { if (on()) { const f = 700 + Math.random() * 500; tone(f, 0.06, { vol: 0.13, to: f * 0.7 }); } },
  crash() { if (!on()) return; hiss(0.4, 1800, 0.5, { to: 200, q: 0.6 }); tone(220, 0.35, { type: 'square', vol: 0.14, to: 45 }); tone(900, 0.09, { vol: 0.14, wait: 0.12, to: 500 }); tone(740, 0.08, { vol: 0.1, wait: 0.27, to: 420 }); },
  boost() { if (on()) { hiss(0.5, 500, 0.35, { to: 3800, q: 1.4 }); tone(180, 0.45, { type: 'sawtooth', vol: 0.09, to: 720 }); } },
  spring() { if (on()) { tone(150, 0.32, { type: 'triangle', vol: 0.3, to: 620 }); tone(300, 0.2, { type: 'sine', vol: 0.1, to: 900, wait: 0.03 }); } },
  flip(n) { if (on()) { tone(520 + n * 60, 0.1, { vol: 0.16 }); tone(780 + n * 60, 0.16, { vol: 0.16, wait: 0.07 }); } },
  shutter() { if (on()) { hiss(0.05, 5000, 0.4); hiss(0.05, 3500, 0.3, { wait: 0.09 }); } },
  star(i) { if (on()) { const f = [523, 659, 784][i]; tone(f, 0.4, { vol: 0.24 }); tone(f * 2, 0.5, { type: 'sine', vol: 0.12, wait: 0.02 }); } },
  record() { if (on()) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, { vol: 0.2, wait: i * 0.09 })); },
  tap() { if (on()) tone(420, 0.05, { vol: 0.1, to: 620 }); },
  put() { if (on()) { tone(300, 0.05, { vol: 0.14, to: 190 }); hiss(0.03, 2500, 0.15); } },
};

const VOICE = { flitzer: [58, 'sawtooth'], retro: [40, 'square'], akrobat: [84, 'sawtooth'], geist: [120, 'sine'], krebs: [52, 'square'], blitz: [66, 'sawtooth'], libelle: [104, 'triangle'], brocken: [32, 'sawtooth'], ninja: [74, 'sawtooth'], super: [70, 'sawtooth'], roller: [92, 'square'], buggy: [38, 'sawtooth'], bmx: [150, 'sine'], chopper: [30, 'square'], frosch: [62, 'square'], magnet: [88, 'triangle'], rakete: [80, 'sawtooth'], feder: [70, 'square'], mond: [110, 'triangle'] };
export function startEngine(id) {
  stopEngine(); if (!on()) return;
  const [f, type] = VOICE[id], a = ac.createOscillator(), b = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
  a.type = type; b.type = 'triangle'; b.detune.value = 8; lp.type = 'lowpass'; lp.frequency.value = 300; g.gain.value = 0.0001;
  a.connect(lp); b.connect(lp); lp.connect(g).connect(out); a.start(); b.start(); engine = { a, b, lp, g, f };
}
export function rev(spin, gas) { // spin 0..1
  if (!engine) return; const t = ac.currentTime, f = engine.f * (1 + spin * 2.1 + gas * 0.25);
  engine.a.frequency.setTargetAtTime(f, t, 0.05); engine.b.frequency.setTargetAtTime(f / 2, t, 0.05);
  engine.lp.frequency.setTargetAtTime(260 + gas * 900 + spin * 500, t, 0.06); engine.g.gain.setTargetAtTime(gas ? 0.085 : 0.04, t, 0.07);
}
export function stopEngine() { if (!engine) return; const e = engine; engine = null; e.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); setTimeout(() => { e.a.stop(); e.b.stop(); }, 300); }

// one small loop per world: chords in semitones, a picked pattern, a bass
const SONGS = [
  { bpm: 104, root: 196, type: 'triangle', chords: [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17]], pick: '0.2.13.20.2.31..' },
  { bpm: 112, root: 220, type: 'sine', chords: [[0, 3, 7, 10], [0, 3, 7, 12], [5, 8, 12, 15], [3, 7, 10, 14]], pick: '0..2..1.3..2.1..' },
  { bpm: 88, root: 262, type: 'sine', chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 19]], pick: '0...1...2...3.2.' },
  { bpm: 84, root: 147, type: 'triangle', chords: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [-2, 2, 5, 10]], pick: '0.....2...1...3.' },
  { bpm: 92, root: 175, type: 'sawtooth', chords: [[0, 7, 11, 14], [-3, 4, 7, 11], [5, 12, 16, 19], [7, 14, 17, 21]], pick: '0.1.2.3.2.1.2.1.' },
  { bpm: 120, root: 262, type: 'triangle', chords: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]], pick: '0.12.1.30.12.3..' },
  { bpm: 116, root: 233, type: 'square', chords: [[0, 4, 7, 9], [2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 12]], pick: '0..1.2..3..1.2..' },
  { bpm: 80, root: 165, type: 'sine', chords: [[0, 3, 7, 14], [-4, 3, 8, 12], [3, 7, 10, 15], [-2, 5, 10, 14]], pick: '0..1..2..3..2.1.' },
  { bpm: 108, root: 185, type: 'sawtooth', chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], pick: '0.1.2.1.3.1.2.1.' },
  { bpm: 126, root: 233, type: 'triangle', chords: [[0, 4, 7, 12], [0, 4, 7, 12], [7, 11, 14, 17], [0, 4, 7, 16]], pick: '0.3.2.3.1.3.2.3.' },
  { bpm: 78, root: 208, type: 'sine', chords: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], pick: '0..1..2...3..1..' },
  { bpm: 100, root: 247, type: 'triangle', chords: [[0, 4, 7, 14], [5, 9, 12, 19], [-3, 0, 4, 12], [7, 11, 14, 16]], pick: '0..2.3..1..3.2..' },
  { bpm: 90, root: 156, type: 'triangle', chords: [[0, 3, 7, 11], [-1, 3, 6, 9], [0, 3, 8, 12], [-1, 2, 5, 8]], pick: '0.3...2.1.3...2.' },
  { bpm: 128, root: 262, type: 'sine', chords: [[0, 4, 7, 12], [5, 9, 12, 17], [2, 5, 9, 14], [7, 11, 14, 19]], pick: '0.2.3.2.0.2.3.1.' },
  { bpm: 118, root: 175, type: 'square', chords: [[0, 4, 7, 10], [0, 4, 7, 10], [5, 9, 12, 15], [-2, 2, 5, 10]], pick: '0.0.2..0.0.3..1.' },
  { bpm: 106, root: 220, type: 'triangle', chords: [[0, 4, 7, 9], [5, 9, 12, 14], [0, 4, 7, 12], [7, 11, 14, 16]], pick: '0..1.2..1..3.2..' },
];
export function playSong(world) {
  if (!ac || !store.music) { stopSong(); return; } if (song === SONGS[world] && timer) return;
  stopSong(); song = SONGS[world]; step = 0; next = ac.currentTime + 0.1;
  timer = setInterval(() => {
    if (document.hidden) return; if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const s = song, ch = s.chords[Math.floor(step / 16) % 4], p = s.pick[step % 16], wait = next - ac.currentTime, f = n => s.root * 2 ** (n / 12);
      if (p !== '.') tone(f(ch[+p] + 12), 0.34, { type: s.type, vol: s.type === 'sawtooth' || s.type === 'square' ? 0.05 : 0.15, wait, bus: music });
      if (step % 8 === 0) tone(f(ch[0]) / 2, 0.55, { type: 'triangle', vol: 0.2, wait, bus: music });
      step++; next += 15 / s.bpm;
    }
  }, 90);
}
export function stopSong() { clearInterval(timer); timer = null; song = null; }
