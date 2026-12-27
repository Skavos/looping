// Music: real recordings, free for anyone to use (public domain, see README). An orchestra plays one piece for every painting and the
// promenade in the halls between them, as in Mussorgsky's "Pictures at an Exhibition"; or modern songs come one after the other.
// Each file is a row of pieces of 24 seconds that overlap a little. Only two are unpacked at a time, a whole song would fill the memory.
export const SCORE = {
  halle: 'promenade', canyon: 'tor', dschungel: 'gnom', antarktis: 'wanderung', hoehle: 'katakomben', all: 'air', zimmer: 'kueken', kueche: 'markt', nacht: 'schloss', neon: 'plauderei', jahrmarkt: 'figaro',
  wasser: 'sinfonie', wolken: 'sinfonie-zwei', spuk: 'schatten', zucker: 'ochsenkarren', bau: 'huette', suedsee: 'figaro-zwei', block: 'tuilerien', flipper: 'tor-finale', tafel: 'schloss-zwei',
  regenbogen: 'wassermusik', bergsee: 'hoerner', lagune: 'floeten', engel: 'mondschein', toledo: 'bergkoenig', stier: 'carmen',
};
// How long they are, in seconds: in Endlos a painting ends together with its piece. A short one is played twice before the next painting comes.
export const LENGTH = {
  promenade: 100.5, tor: 132.7, gnom: 162.4, wanderung: 99.1, katakomben: 113.2, air: 177.2, kueken: 78.9, markt: 99.9, schloss: 143.6, plauderei: 129.1, figaro: 107.7, sinfonie: 116.4, 'sinfonie-zwei': 242.1, schatten: 111.2,
  ochsenkarren: 139.4, huette: 212, 'figaro-zwei': 133.2, tuilerien: 94.1, 'tor-finale': 196.6, 'schloss-zwei': 141.7, wassermusik: 107.3, hoerner: 92.3, floeten: 259.5, mondschein: 288.9, bergkoenig: 153.5, carmen: 124.7,
};
const LIFT = { bergkoenig: [[0, 3.5], [45, 3], [66, 2.4], [88, 1.5], [102, 1]] }; // it begins so softly that one would think there is no music: up to this second so many times as loud, and it still grows all the way
const STAY = 140, PAUSE = 1.5, WALK = 5; // seconds
const MODERN = ['chronos', 'specular-city', 'fireworks', 'trance-adventure', 'west-end', 'favorite'], LONG = 24, SEAM = 0.04;
export const LOUD = 0.5;
let ac, out, on = false, modern = false, place = 'halle', turn = Math.floor(Math.random() * MODERN.length);
let song = null, piece = 0, at = 0, bus = null, playing = [], busy = false, wait = 0, fails = 0, opening = null, came = 0, since = 0, final = false, walk = false; // came: when this piece took over, since: when it was at its beginning, final: it does not begin again, walk: it is over, and until the next painting the promenade plays, as between the pictures of the exhibition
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
    s.buffer = buffer; s.connect(g).connect(bus); if (LIFT[name]) { const h = ac.createGain(), up = q => { const l = LIFT[name], i = l.findIndex(p => p[0] > q); return i < 0 ? 1 : l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (q - l[i - 1][0]) / (l[i][0] - l[i - 1][0]); }; g.disconnect(); g.connect(h).connect(bus); h.gain.setValueAtTime(up(piece * LONG), t); h.gain.linearRampToValueAtTime(up(piece * LONG + LONG), t + LONG); } g.gain.setValueAtTime(first ? 1 : 0, t); if (!first) g.gain.linearRampToValueAtTime(1, t + SEAM); if (!last) { g.gain.setValueAtTime(1, t + LONG); g.gain.linearRampToValueAtTime(0, t + LONG + SEAM); }
    s.start(t); playing.push(s); s.onended = () => { playing = playing.filter(q => q !== s); g.disconnect(); };
    at = last ? end + (modern ? 0.6 : PAUSE) : t + LONG; piece = last ? 0 : piece + 1; if (last && modern) { delete files[name]; turn = (turn + 1) % MODERN.length; song = tune(); fetchSong(song); }
  } catch { wait = ac.currentTime + 5; } finally { busy = false; if (on && !still()) feed(); }
}
export function startSongs(context, bus0) { if (ac !== context) context.addEventListener('statechange', () => feed()); ac = context; out = bus0; // the moment sound is allowed, it begins
  if (!on) { on = true; at = 0; out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LOUD, ac.currentTime, 0.12); } feed(); }
export function stopSongs() { if (!on) return; on = false; fade(0.5); }
export const nowPlaying = () => on ? song : null;
setInterval(() => ac && feed(), 1000);
