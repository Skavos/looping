// The music, one song a world: chords, a picked pattern, bass, a melody that comes and goes, and drums as long as somebody rides. Played note by note.
// chords in semitones above root; pick: which note of the chord, sixteen a bar; beat: how the drums play
export const SONGS = [
  { bpm: 104, root: 196, type: 'triangle', beat: 'trab', chords: [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17]], pick: '0.2.13.20.2.31..' },
  { bpm: 112, root: 220, type: 'sine', beat: 'trommel', chords: [[0, 3, 7, 10], [0, 3, 7, 12], [5, 8, 12, 15], [3, 7, 10, 14]], pick: '0..2..1.3..2.1..' },
  { bpm: 88, root: 262, type: 'sine', beat: 'leise', chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 19]], pick: '0...1...2...3.2.' },
  { bpm: 84, root: 147, type: 'triangle', beat: 'leise', chords: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [-2, 2, 5, 10]], pick: '0.....2...1...3.' },
  { bpm: 92, root: 175, type: 'sawtooth', beat: 'gerade', chords: [[0, 7, 11, 14], [-3, 4, 7, 11], [5, 12, 16, 19], [7, 14, 17, 21]], pick: '0.1.2.3.2.1.2.1.' },
  { bpm: 120, root: 262, type: 'triangle', beat: 'trab', chords: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]], pick: '0.12.1.30.12.3..' },
  { bpm: 116, root: 233, type: 'square', beat: 'trab', chords: [[0, 4, 7, 9], [2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 12]], pick: '0..1.2..3..1.2..' },
  { bpm: 80, root: 165, type: 'sine', beat: 'leise', chords: [[0, 3, 7, 14], [-4, 3, 8, 12], [3, 7, 10, 15], [-2, 5, 10, 14]], pick: '0..1..2..3..2.1.' },
  { bpm: 108, root: 185, type: 'sawtooth', beat: 'gerade', chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], pick: '0.1.2.1.3.1.2.1.' },
  { bpm: 126, root: 233, type: 'triangle', beat: 'trab', chords: [[0, 4, 7, 12], [0, 4, 7, 12], [7, 11, 14, 17], [0, 4, 7, 16]], pick: '0.3.2.3.1.3.2.3.' },
  { bpm: 78, root: 208, type: 'sine', beat: 'leise', chords: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], pick: '0..1..2...3..1..' },
  { bpm: 100, root: 247, type: 'triangle', beat: 'leise', chords: [[0, 4, 7, 14], [5, 9, 12, 19], [-3, 0, 4, 12], [7, 11, 14, 16]], pick: '0..2.3..1..3.2..' },
  { bpm: 90, root: 156, type: 'triangle', beat: 'trommel', chords: [[0, 3, 7, 11], [-1, 3, 6, 9], [0, 3, 8, 12], [-1, 2, 5, 8]], pick: '0.3...2.1.3...2.' },
  { bpm: 128, root: 262, type: 'sine', beat: 'trab', chords: [[0, 4, 7, 12], [5, 9, 12, 17], [2, 5, 9, 14], [7, 11, 14, 19]], pick: '0.2.3.2.0.2.3.1.' },
  { bpm: 118, root: 175, type: 'square', beat: 'gerade', chords: [[0, 4, 7, 10], [0, 4, 7, 10], [5, 9, 12, 15], [-2, 2, 5, 10]], pick: '0.0.2..0.0.3..1.' },
  { bpm: 106, root: 220, type: 'triangle', beat: 'trommel', chords: [[0, 4, 7, 9], [5, 9, 12, 14], [0, 4, 7, 12], [7, 11, 14, 16]], pick: '0..1.2..1..3.2..' },
];
const BEATS = { // k kick, s snare, h hat, t low drum
  gerade: ['k...k...k...k...', '....s.......s...', '..h...h...h...h.'], trab: ['k.......k.k.....', '....s.......s...', 'h.h.h.h.h.h.h.hh'], leise: ['k.........k.....', '........s.......', '..h...h...h...h.'], trommel: ['k.....k...k.....', '....t.......t.tt', 'h..h..h.h..h..h.'],
};
const BASS = ['0.....0.0...7.0.', '0...0...7...0...', '0..0..7...0..12.'.replace('12', 'o')], TUNES = ['2...3.2.0.......', '3.....2...1.....', '..1.2...3...2...', '0...1.2...3.....', '3.2.1...0.......', '....2.3.2...1...'];

export function room(ac, out) { // what goes in here comes back twice, softer and darker
  const a = ac.createGain(), d = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = 0.29; f.gain.value = 0.32; lp.type = 'lowpass'; lp.frequency.value = 1900; a.connect(out); a.connect(d); d.connect(lp).connect(f); f.connect(d); f.connect(out); return a;
}

// ctx: { ac, out, echo, noise }; plays one sixteenth at time t
export function strike({ ac, out, echo, noise }, song, step, t, riding) {
  const n = SONGS.indexOf(song), beat = step % 16, bar = Math.floor(step / 16), part = Math.floor(bar / 4) % 4, chord = song.chords[bar % 4], hz = q => song.root * 2 ** (q / 12), len = 15 / song.bpm;
  const note = (f, l, vol, type, { to = out, soft = 0.006, dark = 0 } = {}) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + l);
    if (dark) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = dark; o.connect(lp).connect(g); } else o.connect(g); g.connect(to); o.start(t); o.stop(t + l + 0.02);
  };
  const hit = (l, f, vol, type = 'bandpass', q = 0.8) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + l); s.connect(b).connect(g).connect(out); s.start(t, (step * 0.137) % 0.8); s.stop(t + l); };
  const drum = (f, l, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 2.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g).connect(out); o.start(t); o.stop(t + l + 0.02); };

  // the picked pattern; in the third part it runs the other way round
  const loud = song.type === 'sawtooth' || song.type === 'square', p = part === 2 ? song.pick[(21 - beat) % 16] : song.pick[beat]; if (p !== '.') note(hz(chord[+p] + 12), 0.36, (loud ? 0.075 : 0.14) * (beat % 4 ? 0.78 : 1), song.type, { to: echo, dark: loud ? 2600 : 0 });
  // chords lie under everything, very softly
  if (!beat) for (const q of chord.slice(0, 3)) note(hz(q), len * 15.5, 0.028, 'triangle', { soft: len * 3 });
  // bass: a low tone for headphones and its overtone for the small speaker of a phone
  const b = BASS[(n + (part === 2)) % 3][beat]; if (b !== '.') { const f = hz(chord[0] + (b === '7' ? 7 : b === 'o' ? 12 : 0)) / 2; note(f, len * 2.6, 0.17, 'triangle'); note(f, len * 2, 0.045, 'sawtooth', { dark: 900 }); }
  // the melody rests in the first part, answers itself in the others
  if (part) { const q = TUNES[(n + part * 2 + bar % 4 * (part === 3 ? 5 : 1)) % TUNES.length][beat]; if (q !== '.' && !(bar % 4 === 3 && beat > 9)) note(hz(chord[+q] + (part === 3 ? 24 : 12) + (chord[+q] > 12 ? -12 : 0)), len * 3.4, (part === 3 ? 0.055 : 0.075) * (loud ? 1.7 : 1), loud ? 'triangle' : 'square', { to: echo, dark: 2100, soft: 0.015 }); }
  if (!riding) return;
  const [kick, snare, hat] = BEATS[song.beat], calm = song.beat === 'leise' ? 0.6 : 1, last = bar % 8 === 7 && beat > 11;
  if (kick[beat] === 'k') { drum(52, 0.22, 0.34 * calm); hit(0.02, 1400, 0.1 * calm); }
  if (snare[beat] === 's' || (last && beat % 2)) hit(0.13, 1900, 0.17 * calm, 'bandpass', 0.6); else if (snare[beat] === 't' || last) { drum(110 - (beat % 4) * 12, 0.2, 0.2 * calm); hit(0.03, 700, 0.06); }
  if (hat[beat] === 'h') hit(beat % 4 === 2 ? 0.07 : 0.035, 7600, 0.055 * calm, 'highpass', 0.5);
}
