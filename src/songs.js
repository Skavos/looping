// Music: real recordings, free for anyone to use (public domain, see README). An orchestra plays one piece for every painting and the
// promenade in the halls between them, as in Mussorgsky's "Pictures at an Exhibition"; or modern songs come one after the other.
// Each file is a row of pieces of 24 seconds that overlap a little. Only two are unpacked at a time, a whole song would fill the memory.
export const SCORE = {
  halle: 'promenade', canyon: 'tor', dschungel: 'gnom', antarktis: 'wanderung', hoehle: 'katakomben', all: 'air', zimmer: 'kueken', kueche: 'markt', nacht: 'schloss', neon: 'plauderei', jahrmarkt: 'figaro',
  wasser: 'sinfonie', wolken: 'sinfonie-zwei', spuk: 'schatten', zucker: 'ochsenkarren', bau: 'huette', suedsee: 'figaro-zwei', block: 'tuilerien', flipper: 'tor-finale', tafel: 'schloss-zwei',
  regenbogen: 'wassermusik', bergsee: 'hoerner', lagune: 'floeten', engel: 'mondschein', toledo: 'bergkoenig', stier: 'carmen',
};
const MODERN = ['chronos', 'specular-city', 'fireworks', 'trance-adventure', 'west-end', 'favorite'], LONG = 24, SEAM = 0.04;
export const LOUD = 0.5;
let ac, out, on = false, modern = false, place = 'halle', turn = Math.floor(Math.random() * MODERN.length);
let song = null, piece = 0, at = 0, bus = null, playing = [], busy = false, wait = 0, fails = 0, opening = null;
const files = {}, left = {}; // the files at hand, and where each piece was left: who comes back hears how it goes on
const tune = () => modern ? MODERN[turn] : SCORE[place] || SCORE.halle;

export function choose(kind, where) { // which music, and in front of which painting: another piece takes over softly
  modern = kind === 'modern'; if (where) place = where; if (song && song !== tune()) { fade(1.6); if (on) feed(); }
}
export function prepareSong() { const name = tune(); opening ||= fetchSong(name).then(parts => parts && new OfflineAudioContext(2, 1, 48000).decodeAudioData(parts[0].slice(0))).then(buffer => buffer && { name, buffer }).catch(() => null); } // the beginning, fetched and unpacked before the first tap
export function fetchNext(where) { const name = SCORE[where]; if (modern || !on || !name) return; for (const k in files) if (![name, tune(), SCORE.halle].includes(k)) delete files[k]; fetchSong(name); }

const fetchSong = name => files[name] ||= fetch(`songs/${name}.ogg`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(split).catch(() => { delete files[name]; return null; });
function split(buffer) { // every piece is a stream of its own and begins with a marked page
  const b = new Uint8Array(buffer), cuts = []; for (let i = 0; i < b.length - 6;) { if (b[i] === 79 && b[i + 1] === 103 && b[i + 2] === 103 && b[i + 3] === 83) { if (b[i + 5] & 2) cuts.push(i); let size = 27 + b[i + 26]; for (let k = 0; k < b[i + 26]; k++) size += b[i + 27 + k]; i += size; } else i++; }
  return cuts.map((c, i) => buffer.slice(c, cuts[i + 1] ?? b.length));
}
function fade(s) { // whatever plays now dies away
  if (song) left[song] = piece; song = null; at = 0; if (!bus) return; const t = ac.currentTime, old = bus; old.gain.setTargetAtTime(0, t, s / 4); for (const q of playing) try { q.stop(t + s); } catch { /* over already */ } playing = []; bus = null; setTimeout(() => old.disconnect(), s * 1000 + 300);
}
async function feed() { // the next piece is ready well before the last one ends
  if (!on || busy || ac.state !== 'running' || ac.currentTime < wait || at > ac.currentTime + 9) return; busy = true; const name = tune(), still = () => on && tune() === name;
  try {
    if (song !== name) { song = name; piece = modern ? 0 : left[name] || 0; at = 0; }
    const parts = await fetchSong(name); if (!still()) return; if (!parts) { song = null; if (modern) turn = (turn + 1) % MODERN.length; wait = ac.currentTime + (modern && ++fails % MODERN.length ? 0.2 : 15); return; } fails = 0; if (piece >= parts.length) piece = 0;
    const early = piece ? null : await opening; opening = null; const buffer = early?.name === name ? early.buffer : await ac.decodeAudioData(parts[piece].slice(0)); if (!still()) return;
    if (!bus) { bus = ac.createGain(); bus.connect(out); if (piece) { bus.gain.value = 0; bus.gain.setTargetAtTime(1, ac.currentTime, 0.25); } } // in the middle of a piece it comes in softly
    const first = !piece, last = piece === parts.length - 1, t = Math.max(at, ac.currentTime + 0.05), s = ac.createBufferSource(), g = ac.createGain(), end = t + buffer.duration;
    s.buffer = buffer; s.connect(g).connect(bus); g.gain.setValueAtTime(first ? 1 : 0, t); if (!first) g.gain.linearRampToValueAtTime(1, t + SEAM); if (!last) { g.gain.setValueAtTime(1, t + LONG); g.gain.linearRampToValueAtTime(0, t + LONG + SEAM); }
    s.start(t); playing.push(s); s.onended = () => { playing = playing.filter(q => q !== s); g.disconnect(); };
    at = last ? end + (modern ? 0.6 : 1.5) : t + LONG; piece = last ? 0 : piece + 1; if (last && modern) { delete files[name]; turn = (turn + 1) % MODERN.length; song = tune(); fetchSong(song); }
  } catch { wait = ac.currentTime + 5; } finally { busy = false; if (on && !still()) feed(); }
}
export function startSongs(context, bus0) { if (ac !== context) context.addEventListener('statechange', () => feed()); ac = context; out = bus0; // the moment sound is allowed, it begins
  if (!on) { on = true; at = 0; out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LOUD, ac.currentTime, 0.12); } feed(); }
export function stopSongs() { if (!on) return; on = false; fade(0.5); }
export const nowPlaying = () => on ? song : null;
setInterval(() => ac && feed(), 1000);
