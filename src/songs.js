// Music: real songs, free for anyone to use (CC0, see README). One plays after the other, however often the world changes.
// Each file is a row of pieces of 24 seconds that overlap a little. Only two are unpacked at a time, a whole song would fill the memory.
const LIST = ['chronos', 'specular-city', 'fireworks', 'trance-adventure', 'west-end', 'favorite'], LONG = 24, SEAM = 0.04;
let ac, out, on = false, turn = Math.floor(Math.random() * LIST.length), song = null, piece = 0, at = 0, busy = false, wait = 0, fails = 0, playing = [];
const files = {};
let opening = null; // the beginning of the first song, fetched and unpacked before the first tap
export function prepareSong() { const name = LIST[turn]; opening ||= fetchSong(name).then(parts => parts && new OfflineAudioContext(2, 1, 48000).decodeAudioData(parts[0].slice(0))).then(buffer => buffer && { name, buffer }).catch(() => null); }

const fetchSong = name => files[name] ||= fetch(`songs/${name}.ogg`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(split).catch(() => { delete files[name]; return null; });
function split(buffer) { // every piece is a stream of its own and begins with a marked page
  const b = new Uint8Array(buffer), cuts = []; for (let i = 0; i < b.length - 6;) { if (b[i] === 79 && b[i + 1] === 103 && b[i + 2] === 103 && b[i + 3] === 83) { if (b[i + 5] & 2) cuts.push(i); let size = 27 + b[i + 26]; for (let k = 0; k < b[i + 26]; k++) size += b[i + 27 + k]; i += size; } else i++; }
  return cuts.map((c, i) => buffer.slice(c, cuts[i + 1] ?? b.length));
}
async function feed() { // the next piece is ready well before the last one ends
  if (!on || busy || ac.state !== 'running' || ac.currentTime < wait || at > ac.currentTime + 9) return; busy = true;
  try {
    const name = LIST[turn], parts = await fetchSong(name); if (!parts) { turn = (turn + 1) % LIST.length; piece = 0; wait = ac.currentTime + (++fails % LIST.length ? 0.2 : 30); return; } fails = 0;
    const early = piece ? null : await opening; if (!piece) opening = null; const buffer = early?.name === name ? early.buffer : await ac.decodeAudioData(parts[piece].slice(0)); if (!on) return;
    const first = piece === 0, last = piece === parts.length - 1, t = Math.max(at, ac.currentTime + 0.05), s = ac.createBufferSource(), g = ac.createGain(), end = t + buffer.duration;
    s.buffer = buffer; s.connect(g).connect(out); g.gain.setValueAtTime(first ? 1 : 0, t); if (!first) g.gain.linearRampToValueAtTime(1, t + SEAM); if (!last) { g.gain.setValueAtTime(1, t + LONG); g.gain.linearRampToValueAtTime(0, t + LONG + SEAM); }
    s.start(t); song = name; playing.push(s); s.onended = () => { playing = playing.filter(q => q !== s); g.disconnect(); };
    at = last ? end + 0.6 : t + LONG; if (last) { delete files[name]; turn = (turn + 1) % LIST.length; piece = 0; fetchSong(LIST[turn]); } else piece++;
  } catch { wait = ac.currentTime + 5; } finally { busy = false; }
}
export function startSongs(context, bus) { if (ac !== context) context.addEventListener('statechange', () => feed()); ac = context; out = bus; // the moment sound is allowed, it begins
  if (!on) { on = true; at = 0; out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LOUD, ac.currentTime, 0.12); } feed(); }
export function stopSongs() { if (!on) return; on = false; out.gain.setTargetAtTime(0, ac.currentTime, 0.12); const old = playing; playing = []; setTimeout(() => old.forEach(s => { try { s.stop(); } catch {} }), 700); if (piece) { piece = 0; turn = (turn + 1) % LIST.length; } } // switched on again: the next song
export const LOUD = 0.5, nowPlaying = () => on ? song : null;
setInterval(() => ac && feed(), 1000);
