// The garage: whoever stands here has to be ridden in a way of his own. Three speeds and no more: 100 PS, two with 300, and the Super 350. The better one is at the same goals, the later it comes (tools/fair.mjs); the frog stays at 100, it jumps instead. In the air all turn alike, the Super quicker, the BMX quickest. What tells them apart is what they can do.
// r wheel radius, ax/ay axle position, top speed, pull engine, spin how fast it turns in the air at full tilt (rad/s),
// hz/damp springs, front share of the engine at the front wheel, grip tyres, back reverse speed, stars needed to unlock (was: what it took before the strong ones moved to the end; whoever had it keeps it), head where the rider's helmet is
// ghost: only the wheels touch the track, bricks are air. glide: gas in the air slows the fall. cage: landing on the roof is no crash.
// hop: gas and brake together jump. shot: the brake, pressed in the air, fires once and throws it to where its nose points (m/s). magnet: pulls the wheels onto the line. thrust: gas in the air pushes forward.
// hz 0: no springs, the wheels are bolted to the frame; only two vehicles have some. bounce: landing with gas throws it up again with this share of the speed. salto: every full turn in the air makes it so much faster (m/s) once it is set down cleanly. wing: in the air it flies where its nose points, carried by at most this share of the gravity. high: how far up its picture reaches, if that is more than the rider's hat. slower: it was made slower since, for the best times (store.js).
export const GRAVITY = 9.6;
// How fast all of it runs on the clock. 1 is a motorbike of real size (1.36 m between the wheels) under real gravity; at 1.3 it fell and rode too fast to be steered well.
export const PACE = 1;
const base = { r: 0.34, ax: 0.68, ay: -0.32, top: 15, pull: 11.5, spin: 5.7, hz: 0, front: 0, grip: 2.4, back: 4.5, head: [0.02, 0.93] };
const QUICK = { spin: 8.1 }, STRONG = { top: 22, pull: 23.6 };

export const BIKES = [
  { ...base, id: 'flitzer', name: 'Flitzer', note: 'Der Klassiker', stars: 0, was: 0 },
  { ...base, id: 'feder', name: 'Sprungfeder', note: 'Gefedert: Mit Gas landen, und sie springt wieder hoch', stars: 4, was: 15, slower: 1, r: 0.32, ax: 0.64, ay: -0.46, grip: 3, hz: 7, damp: 0.75, bounce: 0.45 },
  { ...base, id: 'libelle', name: 'Libelle', note: 'Gas in der Luft lässt sie gleiten', stars: 16, was: 33, slower: 2, glide: 0.5 },
  { ...base, id: 'bmx', name: 'BMX', note: 'Federleicht, dreht am schnellsten', stars: 30, was: 22, slower: 1, spin: 10.4, r: 0.3, ax: 0.54, ay: -0.36 },
  { ...base, id: 'geist', name: 'Geist', note: 'Nur die Räder berühren die Strecke', stars: 42, was: 12, slower: 1, ghost: true },
  { ...base, id: 'buggy', name: 'Buggy', note: 'Mit Käfig: Auf dem Dach landen ist kein Sturz', front: 0.4, stars: 58, was: 10, slower: 1, r: 0.4, ax: 0.84, ay: -0.2, grip: 3.2, head: [-0.12, 0.6], cage: true, hull: [[-0.75, -0.14], [0.7, -0.16], [0.95, 0.06], [0.34, 0.8], [-0.42, 0.84], [-0.9, 0.2]] },
  { ...base, id: 'frosch', name: 'Frosch', note: 'Gas und Bremse zusammen: Sprung', stars: 72, was: 47, hop: 6.6 },
  { ...base, id: 'einhorn', name: 'Einhorn', note: 'Zieht im Flug einen Regenbogen, ein sauberer Salto gibt Schwung', stars: 92, was: 58, slower: 2, r: 0.3, ax: 0.66, ay: -0.36, grip: 2.8, salto: 2.6, high: 1.5 },
  { ...base, id: 'magnet', name: 'Magnet', note: 'Haftet auch kopfüber an der Strecke', front: 0.5, stars: 115, was: 80, slower: 2, magnet: 1.7, grip: 3 },
  { ...base, id: 'hexe', name: 'Hexe', note: 'Fliegt in der Luft dahin, wohin der Besenstiel zeigt', stars: 142, was: 55, slower: 2, r: 0.3, ax: 0.68, ay: -0.36, wing: 0.6, head: [0.06, 0.88], high: 1.48 },
  { ...base, ...STRONG, id: 'blitz', name: 'Blitz', note: 'Dreimal so stark wie der Flitzer', stars: 200, ax: 0.74, ay: -0.3 },
  { ...base, ...QUICK, id: 'super', name: 'Super', note: 'Der Stärkste: rast, dreht schnell und ist ein Geist', stars: 240, top: 24.2, pull: 24.95, ghost: true, ax: 0.74, ay: -0.3 },
  { ...base, id: 'kanone', name: 'Kanone', note: 'Bremse in der Luft: Ein Schuss wirft dich nach vorn', stars: 280, shot: 3.5, head: [0, 0.95], high: 1.5 },
  { ...base, ...STRONG, id: 'rakete', name: 'Rakete', note: 'Gas in der Luft schiebt nach vorn', stars: 320, thrust: 11 },
];
// Left the garage at the player's wish: they rode like another one, or could only what another one can as well. Whatever was ridden with them is kept and counts on; like: who takes their place, where a picture or an endless ride still needs one. slower: see above.
export const PAST = { holz: { like: 'flitzer', slower: 1 }, retro: { like: 'feder', slower: 1 }, roller: { like: 'flitzer', slower: 1 }, akrobat: { like: 'bmx', slower: 1 }, krebs: { like: 'buggy', slower: 1 }, chopper: { like: 'flitzer', slower: 2 }, mond: { like: 'libelle', slower: 2 }, brocken: { like: 'buggy', slower: 2 }, ninja: { like: 'super' } };
export const powerOf = b => Math.round(b.top * b.pull / 1.725 / 5) * 5; // what the engine brings to the ground at full speed, the Flitzer has 100
// Two classes, and no more: whoever has 100 PS shares one time on each track, and so does everybody faster. The first of each sets the goal and is the rival.
export const LEADS = ['flitzer', 'blitz'];
export const leadOf = id => powerOf(bikeById(id)) > 200 ? 'blitz' : 'flitzer';
export const classOf = id => [...BIKES.map(b => b.id), ...Object.keys(PAST)].filter(b => leadOf(b) === leadOf(id));
export const bikeById = id => BIKES.find(b => b.id === (PAST[id]?.like || id)) || BIKES[0];
export const known = id => BIKES.some(b => b.id === id) || Object.hasOwn(PAST, id); // in the garage now or once
