// Music: real recordings, free for anyone to use (public domain, see README). An orchestra plays one piece for every painting and the
// promenade in the halls between them, as in Mussorgsky's "Pictures at an Exhibition"; or modern songs come one after the other.
// Each file is a row of pieces of 24 seconds that overlap a little. Only two are unpacked at a time, a whole song would fill the memory.
import { SCORE, LENGTH } from './scores.js';
export { SCORE, LENGTH };
const LIFT = { bergkoenig: [[0, 3.5], [45, 3], [66, 2.4], [88, 1.5], [102, 1]] }; // it begins so softly that one would think there is no music: up to this second so many times as loud, and it still grows all the way
const STAY = 140, PAUSE = 1.5, WALK = 5; // seconds
const MODERN = ['chronos', 'specular-city', 'fireworks', 'trance-adventure', 'west-end', 'favorite'], LONG = 24, SEAM = 0.04;
export const LOUD = 0.5;
let ac, out, on = false, modern = false, place = 'halle', turn = Math.floor(Math.random() * MODERN.length);
let song = null, piece = 0, at = 0, bus = null, playing = [], busy = false, wait = 0, fails = 0, opening = null, came = 0, since = 0, final = false, walk = false; // came: when this piece took over, since: when it was at its beginning, final: it does not begin again, walk: it is over, and until the next painting the promenade plays, as between the pictures of the exhibition
const louder = (name, sec) => { const l = LIFT[name], i = l.findIndex(p => p[0] > sec); return i < 0 ? 1 : l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (sec - l[i - 1][0]) / (l[i][0] - l[i - 1][0]); };
const files = {}, kept = {}; // the files at hand, and where each piece was left: who comes back hears how it goes on
const tune = () => modern ? MODERN[turn] : !walk && SCORE[place] || SCORE.halle;

export function choose(kind, where) { // which music, and in front of which painting: another piece takes over softly
  modern = kind === 'modern'; if (where) { place = where; final = walk = false; } if (song && song !== tune()) { wait = 0; fade(1.6); if (on) feed(); }
}
export function left() { // seconds until the piece is over and the next painting may come; null: nobody knows
  if (!on || modern || !song || song !== tune() || !bus || walk || ac.state !== 'running') return null; const long = LENGTH[song], now = ac.currentTime; let r = since + long - now; while (now + r - came < STAY) r += long + PAUSE; return r;
}
export const playOut = v => { final = v; }; // the next painting is in sight: this piece ends and does not begin once more
export function prepareSong() { const name = tune(); opening ||= fetchSong(name).then(parts => parts && new OfflineAudioContext(2, 1, 48000).decodeAudioData(parts[0].slice(0))).then(buffer => buffer && { name, buffer }).catch(() => null); } // the beginning, fetched and unpacked before the first tap
export function fetchNext(where) { const name = SCORE[where]; if (modern || !on || !name) return; for (const k in files) if (![name, tune(), SCORE.halle].includes(k)) delete files[k]; fetchSong(name); }

const fetchSong = name => files[name] ||= fetch(`songs/${name}.ogg`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(split).catch(() => { delete files[name]; return null; });
function split(buffer) { // every piece is a stream of its own and begins with a marked page
  const b = new Uint8Array(buffer), cuts = []; for (let i = 0; i < b.length - 6;) { if (b[i] === 79 && b[i + 1] === 103 && b[i + 2] === 103 && b[i + 3] === 83) { if (b[i + 5] & 2) cuts.push(i); let size = 27 + b[i + 26]; for (let k = 0; k < b[i + 26]; k++) size += b[i + 27 + k]; i += size; } else i++; }
  return cuts.map((c, i) => buffer.slice(c, cuts[i + 1] ?? b.length));
}
function fade(s) { // whatever plays now dies away
  if (song) kept[song] = at ? Math.max(0, Math.floor((ac.currentTime - since) / LONG)) : piece; song = null; at = 0; if (!bus) return; const t = ac.currentTime, old = bus; old.gain.setTargetAtTime(0, t, s / 4); for (const q of playing) try { q.stop(t + s); } catch { /* over already */ } playing = []; bus = null; setTimeout(() => old.disconnect(), s * 1000 + 300);
}
async function feed() { // the next piece is ready well before the last one ends
  if (!on || busy || ac.state !== 'running' || ac.currentTime < wait || at > ac.currentTime + 9) return; if (final && !walk && !modern && !piece && at && song === tune()) { walk = true; kept[song] = 0; song = tune(); at += WALK - PAUSE; }
  busy = true; const name = tune(), still = () => on && tune() === name;
  try {
    if (song !== name) { song = name; piece = modern ? 0 : kept[name] || 0; at = 0; }
    const parts = await fetchSong(name); if (!still()) return; if (!parts) { song = null; if (modern) turn = (turn + 1) % MODERN.length; wait = ac.currentTime + (modern && ++fails % MODERN.length ? 0.2 : 15); return; } fails = 0; if (piece >= parts.length) piece = 0;
    const early = piece ? null : await opening; opening = null; const buffer = early?.name === name ? early.buffer : await ac.decodeAudioData(parts[piece].slice(0)); if (!still()) return;
    if (!bus) { bus = ac.createGain(); bus.connect(out); if (piece) { bus.gain.value = 0; bus.gain.setTargetAtTime(1, ac.currentTime, 0.25); } } // in the middle of a piece it comes in softly
    const first = !piece, last = piece === parts.length - 1, t = Math.max(at, ac.currentTime + 0.05), s = ac.createBufferSource(), g = ac.createGain(), end = t + buffer.duration; if (!at) came = t; since = t - piece * LONG;
    s.buffer = buffer; s.connect(g).connect(bus); if (LIFT[name]) { const h = ac.createGain(); g.disconnect(); g.connect(h).connect(bus); h.gain.setValueAtTime(louder(name, piece * LONG), t); h.gain.linearRampToValueAtTime(louder(name, piece * LONG + LONG), t + LONG); } g.gain.setValueAtTime(first ? 1 : 0, t); if (!first) g.gain.linearRampToValueAtTime(1, t + SEAM); if (!last) { g.gain.setValueAtTime(1, t + LONG); g.gain.linearRampToValueAtTime(0, t + LONG + SEAM); }
    s.start(t); playing.push(s); s.onended = () => { playing = playing.filter(q => q !== s); g.disconnect(); };
    at = last ? end + (modern ? 0.6 : PAUSE) : t + LONG; piece = last ? 0 : piece + 1; if (last && modern) { delete files[name]; turn = (turn + 1) % MODERN.length; song = tune(); fetchSong(song); }
  } catch { wait = ac.currentTime + 5; } finally { busy = false; if (on && !still()) feed(); }
}
const use = (context, bus0) => { if (ac !== context) context.addEventListener('statechange', () => { feed(); recital(); }); ac = context; out = bus0; };
export function startSongs(context, bus0) { use(context, bus0); hush(1.6); // the moment sound is allowed, it begins
  if (!on) { on = true; at = 0; out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LOUD, ac.currentTime, 0.12); } feed(); }
export function stopSongs() { hush(0.5); if (!on) return; on = false; fade(0.5); }
export const nowPlaying = () => alone ? alone.name : on && bus ? song : null;

// A ride to music has the stage for itself: its piece begins the moment one gives gas, stands still with the pause, and is over when it is over
let alone = null; // zero: when its first note sounded, by the clock of the sound card; null: it waits. next: which part comes next. then: what comes after it
export function solo(context, bus0, name, then) {
  use(context, bus0); hush(0.8); if (on) { on = false; fade(0.8); } out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LOUD, ac.currentTime, 0.12); for (const k in files) if (k !== name && k !== SCORE.halle) delete files[k];
  const q = alone = { name, then, zero: null, next: 0, bus: null, ready: {}, playing: [] }; unpack(q, 0).catch(() => {});
}
const unpack = async (q, i) => { const parts = await fetchSong(q.name); if (!parts) return null; q.count = parts.length; return q.ready[i] ||= i < parts.length ? await ac.decodeAudioData(parts[i].slice(0)) : null; };
export function soloGo(sec) { const q = alone; if (!q || q.zero != null) return; q.zero = ac.currentTime + 0.02 - sec; q.next = Math.max(0, Math.floor(sec / LONG)); recital(); } // this second of it is heard now
export function soloHold() { const q = alone; if (!q || q.zero == null) return; q.next = Math.max(0, Math.floor((ac.currentTime - q.zero) / LONG)); q.zero = null; silence(q, 0.25); unpack(q, q.next).catch(() => {}); }
export const soloAt = () => alone?.zero == null || ac.state !== 'running' ? null : ac.currentTime - alone.zero - (ac.outputLatency || ac.baseLatency || 0); // which second is heard right now; null: nobody knows
export const soloOn = () => !!alone, soloMute = v => { if (alone) { alone.mute = v; alone.bus?.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.1); } };
function silence(q, s) { const t = ac.currentTime, old = q.bus; for (const p of q.playing) { p.onended = null; try { p.stop(t + s); } catch { /* over already */ } } q.playing = []; q.bus = null; if (old) { old.gain.cancelScheduledValues(0); old.gain.setTargetAtTime(0, t, s / 4); setTimeout(() => old.disconnect(), s * 1000 + 300); } }
function hush(s) { const q = alone; alone = null; if (q) silence(q, s); }
async function recital() { // the next part is ready well before the last one ends. Whatever comes late joins in at the right place
  const q = alone, zero = q?.zero; if (zero == null || q.busy || ac.state !== 'running') return; const i = Math.max(q.next, Math.floor((ac.currentTime - zero) / LONG)); if (i >= q.count || zero + i * LONG > ac.currentTime + 9) return; q.busy = true;
  try {
    const buffer = await unpack(q, i); if (!buffer || alone !== q || q.zero !== zero) return; for (const k in q.ready) if (+k < i) delete q.ready[k];
    if (!q.bus) { q.bus = ac.createGain(); q.bus.connect(out); if (q.mute) q.bus.gain.value = 0; }
    const from = zero + i * LONG, t = Math.max(from, ac.currentTime + 0.01), skip = t - from, last = i === q.count - 1, s = ac.createBufferSource(), g = ac.createGain(), soft = i || skip > 0.1; if (skip < buffer.duration) {
      s.buffer = buffer; s.connect(g); if (LIFT[q.name]) { const h = ac.createGain(); g.connect(h).connect(q.bus); h.gain.setValueAtTime(louder(q.name, i * LONG + skip), t); h.gain.linearRampToValueAtTime(louder(q.name, (i + 1) * LONG), from + LONG); } else g.connect(q.bus);
      g.gain.setValueAtTime(soft ? 0 : 1, t); if (soft) g.gain.linearRampToValueAtTime(1, t + (skip > 0.1 ? 0.2 : SEAM)); if (!last && from + LONG > t + 0.2) { g.gain.setValueAtTime(1, from + LONG); g.gain.linearRampToValueAtTime(0, from + LONG + SEAM); }
      s.start(t, skip); q.playing.push(s); s.onended = () => { q.playing = q.playing.filter(p => p !== s); g.disconnect(); if (last) setTimeout(() => alone === q && q.then?.(), 2500); };
    } q.next = i + 1;
  } catch { /* the next try in a second */ } finally { q.busy = false; if (alone === q && q.zero != null && q.zero !== zero) recital(); }
}
setInterval(() => { if (ac) { feed(); recital(); } }, 1000);
