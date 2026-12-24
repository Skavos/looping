// The garage. Same tracks, same star times, different feel. The later ones are on the whole a little faster (tools/race.mjs).
// r wheel radius, ax/ay axle position, top speed, pull engine, spin/twist rotation in the air,
// hz/damp springs, front share of the engine at the front wheel, grip tyres, back reverse speed, stars needed to unlock, head where the rider's helmet is
// ghost: only the wheels touch the track, bricks are air. glide: gas in the air slows the fall. cage: landing on the roof is no crash.
// hop: gas and brake together jump. magnet: pulls the wheels onto the line. thrust: gas in the air pushes forward.
// hz 0: no springs, the wheels are bolted to the frame; only two vehicles have some. lift: how much more leaning lifts it on the ground. light: share of the gravity it feels. bounce: landing with gas throws it up again with this share of the speed.
export const GRAVITY = 9.6;
const base = { r: 0.34, ax: 0.68, ay: -0.32, top: 15, pull: 11.5, spin: 6.1, twist: 28.8, hz: 0, front: 0, grip: 2.4, back: 4.5, head: [0.02, 0.93] };
const QUICK = { spin: 9, twist: 47.5 }, FAST = { top: 18.5, pull: 14.5 };

export const BIKES = [
  { ...base, id: 'flitzer', name: 'Flitzer', note: 'Der Klassiker', stars: 0 },
  { ...base, id: 'holz', name: 'Holzbock', note: 'Steigt leicht aufs Hinterrad, hüpft am höchsten', stars: 1, grip: 3, top: 15.2, pull: 12.2, lift: 1.3 },
  { ...base, id: 'retro', name: 'Retro', note: 'Weich gefedert, schluckt harte Landungen', stars: 3, r: 0.36, top: 15.3, pull: 12.4, hz: 4.5, damp: 0.7, grip: 3 },
  { ...base, id: 'roller', name: 'Roller', note: 'Kleine Räder, starker Antrieb', stars: 5, r: 0.25, ax: 0.62, ay: -0.36, top: 15.2, pull: 13, spin: 6.8, twist: 33.1, grip: 3.2 },
  { ...base, ...QUICK, id: 'akrobat', name: 'Akrobat', note: 'Dreht schneller', stars: 7, r: 0.3, ax: 0.6, ay: -0.34, top: 15.2, pull: 12 },
  { ...base, id: 'buggy', name: 'Buggy', note: 'Mit Käfig: Auf dem Dach landen ist kein Sturz', front: 0.4, stars: 10, r: 0.4, ax: 0.84, ay: -0.2, top: 15.4, pull: 12.8, spin: 5.5, twist: 25.9, grip: 3.2, head: [-0.12, 0.6], cage: true, hull: [[-0.75, -0.14], [0.7, -0.16], [0.95, 0.06], [0.34, 0.8], [-0.42, 0.84], [-0.9, 0.2]] },
  { ...base, id: 'geist', name: 'Geist', note: 'Nur die Räder berühren die Strecke', stars: 12, ghost: true, top: 15.4, pull: 12.4 },
  { ...base, id: 'feder', name: 'Sprungfeder', note: 'Gefedert: Mit Gas landen, und sie springt wieder hoch', stars: 15, r: 0.32, ax: 0.64, ay: -0.46, top: 16.2, grip: 3, spin: 8, twist: 40, hz: 7, damp: 0.75, bounce: 0.37, pull: 13.6 },
  { ...base, id: 'krebs', name: 'Krebs', note: 'Fährt rückwärts genauso schnell', front: 0.5, stars: 18, grip: 2.8, back: 15 },
  { ...base, id: 'bmx', name: 'BMX', note: 'Federleicht, dreht am schnellsten', stars: 22, r: 0.3, ax: 0.54, ay: -0.36, top: 15.2, pull: 12.6, spin: 11.5, twist: 66.2 },
  { ...base, ...FAST, id: 'blitz', name: 'Blitz', note: 'Fährt schneller', stars: 25, ax: 0.74, ay: -0.3, top: 17.2, pull: 13.6 },
  { ...base, id: 'chopper', name: 'Chopper', note: 'Lang und schnell, kippt kaum', stars: 29, r: 0.36, ax: 0.94, ay: -0.3, top: 17, pull: 13.5, spin: 5.3, twist: 24.5, grip: 3, head: [-0.2, 0.86] },
  { ...base, id: 'libelle', name: 'Libelle', note: 'Gas in der Luft lässt sie gleiten', stars: 33, glide: 0.5, top: 16.6, pull: 13.8 },
  { ...base, id: 'mond', name: 'Mondauto', note: 'Spürt weniger Schwerkraft, fliegt weit', front: 0.5, stars: 37, r: 0.38, ax: 0.88, ay: -0.24, top: 16.5, pull: 13, spin: 5.3, twist: 24.5, grip: 3.4, head: [-0.16, 0.84], light: 0.54 },
  { ...base, id: 'brocken', name: 'Brocken', note: 'Riesige Räder, rollt über alles', front: 0.5, stars: 42, r: 0.48, ax: 0.78, ay: -0.3, pull: 14.5, spin: 5.2, twist: 23, grip: 3.2, top: 16 },
  { ...base, id: 'frosch', name: 'Frosch', note: 'Gas und Bremse zusammen: Sprung', stars: 47, hop: 6.6, spin: 6.8, twist: 33.1 },
  { ...base, ...QUICK, id: 'ninja', name: 'Ninja', note: 'Dreht schneller und ist ein Geist', stars: 52, ghost: true, top: 16.6, pull: 13.6 },
  { ...base, ...QUICK, ...FAST, id: 'super', name: 'Super', note: 'Schneller, dreht schneller, Geist', stars: 64, ghost: true, ax: 0.74, ay: -0.3 },
  { ...base, id: 'magnet', name: 'Magnet', note: 'Haftet auch kopfüber an der Strecke', front: 0.5, stars: 80, magnet: 1.7, grip: 3, top: 17, pull: 14 },
  { ...base, id: 'rakete', name: 'Rakete', note: 'Gas in der Luft schiebt nach vorn', stars: 100, thrust: 7.5, top: 16, spin: 7, twist: 34.6 },
];
export const bikeById = id => BIKES.find(b => b.id === id) || BIKES[0];
