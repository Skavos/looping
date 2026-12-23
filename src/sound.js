// All sounds are made on the spot, no files.
import { store } from './store.js';
import { motor } from './motor.js';
import { SONGS, strike, room } from './music.js';
let ac, out, music, echo, noise, engine, timer, song = null, step = 0, next = 0;

export function wake() { // browsers allow sound only after a tap
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = 0.9; out.connect(comp); music = ac.createGain(); music.gain.value = 0.32; music.connect(comp); echo = room(ac, music);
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

let riding = false;
export function startEngine(id) { stopEngine(); riding = true; if (on()) { engine = motor(ac, out, noise, id); engine.rev(0, 0); } }
export const rev = (spin, gas) => engine?.rev(spin, gas); // spin 0..1
export function stopEngine() { riding = false; engine?.stop(); engine = null; }

export function playSong(world) {
  if (!ac || !store.music) { stopSong(); return; } if (song === SONGS[world] && timer) return;
  stopSong(); song = SONGS[world]; step = 0; next = ac.currentTime + 0.1;
  timer = setInterval(() => {
    if (document.hidden) return; if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      strike({ ac, out: music, echo, noise }, song, step, next, riding); // the drums join in while riding
      step++; next += 15 / song.bpm;
    }
  }, 90);
}
export function stopSong() { clearInterval(timer); timer = null; song = null; }
