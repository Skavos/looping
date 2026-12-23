// The toy garage. Same tracks, same star times, different feel.
// r wheel radius, ax/ay axle position, top speed, pull engine, spin/twist rotation in the air,
// hz/damp springs, grip tyres, back reverse speed, stars needed to unlock
// ghost: only the wheels touch the track, bricks are air. glide: gas in the air slows the fall.
export const GRAVITY = 10.6;
const base = { r: 0.34, ax: 0.68, ay: -0.32, top: 15, pull: 11.5, spin: 6.6, twist: 40, hz: 6, damp: 0.75, grip: 2.4, back: 4.5 };
const QUICK = { spin: 9.8, twist: 66 }, FAST = { top: 18.5, pull: 14.5 };

export const BIKES = [
  { ...base, id: 'flitzer', name: 'Flitzer', note: 'Der Klassiker', stars: 0, paint: ['#e5322d', '#f4f1ea', 'streifen', '#f4f1ea'] },
  { ...base, id: 'retro', name: 'Retro', note: 'Weich gefedert, verzeiht viel', stars: 3, r: 0.36, top: 14.6, hz: 3.8, damp: 0.7, grip: 3, paint: ['#57b8a6', '#f4f1ea', 'ohne', '#d9482b'] },
  { ...base, ...QUICK, id: 'akrobat', name: 'Akrobat', note: 'Dreht schneller', stars: 7, r: 0.3, ax: 0.6, ay: -0.34, paint: ['#ffc51f', '#e5322d', 'nummer', '#2456c9'] },
  { ...base, id: 'geist', name: 'Geist', note: 'Nur die Räder berühren die Strecke', stars: 12, ghost: true, paint: ['#e9f1f7', '#b9d3e6', 'ohne', '#e9f1f7'] },
  { ...base, id: 'krebs', name: 'Krebs', note: 'Fährt rückwärts genauso schnell', stars: 18, grip: 2.8, back: 15, paint: ['#f26a2e', '#ffc51f', 'ohne', '#f26a2e'] },
  { ...base, ...FAST, id: 'blitz', name: 'Blitz', note: 'Fährt schneller', stars: 25, ax: 0.74, ay: -0.3, paint: ['#2456c9', '#ffc51f', 'nummer', '#2456c9'] },
  { ...base, id: 'libelle', name: 'Libelle', note: 'Gas in der Luft lässt sie gleiten', stars: 33, glide: 0.5, paint: ['#3f8f3a', '#57b8a6', 'streifen', '#8a4fc4'] },
  { ...base, id: 'brocken', name: 'Brocken', note: 'Riesige Räder, rollt über alles', stars: 42, r: 0.48, ax: 0.78, ay: -0.3, pull: 13.5, spin: 5.6, twist: 32, hz: 3.6, damp: 0.6, grip: 3.2, paint: ['#8a4fc4', '#ffc51f', 'flammen', '#23262e'] },
  { ...base, ...QUICK, id: 'ninja', name: 'Ninja', note: 'Dreht schneller und ist ein Geist', stars: 52, ghost: true, paint: ['#23262e', '#e5322d', 'streifen', '#23262e'] },
  { ...base, ...QUICK, ...FAST, id: 'super', name: 'Super', note: 'Schneller, dreht schneller, Geist', stars: 64, ghost: true, ax: 0.74, ay: -0.3, paint: ['#f4f1ea', '#e5322d', 'flammen', '#e5322d'] },
];
export const bikeById = id => BIKES.find(b => b.id === id) || BIKES[0];

export const COLORS = ['#e5322d', '#f26a2e', '#ffc51f', '#3f8f3a', '#57b8a6', '#2456c9', '#8a4fc4', '#f08bb4', '#f4f1ea', '#23262e'];
export const PATTERNS = [['ohne', 'Einfarbig'], ['streifen', 'Streifen'], ['flammen', 'Flammen'], ['nummer', 'Nummer']];
