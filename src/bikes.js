// The garage. Same tracks, same star times, different feel. The later ones are on the whole faster, and in steps one feels: 100 PS, around 130, over 200, 350 (tools/race.mjs). Only the frog jumps instead.
// r wheel radius, ax/ay axle position, top speed, pull engine, spin/twist rotation in the air,
// hz/damp springs, front share of the engine at the front wheel, grip tyres, back reverse speed, stars needed to unlock, head where the rider's helmet is
// ghost: only the wheels touch the track, bricks are air. glide: gas in the air slows the fall. cage: landing on the roof is no crash.
// hop: gas and brake together jump. magnet: pulls the wheels onto the line. thrust: gas in the air pushes forward.
// hz 0: no springs, the wheels are bolted to the frame; only two vehicles have some. lift: how much more leaning lifts it on the ground. light: share of the gravity it feels. bounce: landing with gas throws it up again with this share of the speed. salto: every full turn in the air makes it so much faster (m/s) once it is set down cleanly. wing: in the air it flies where its nose points, carried by at most this share of the gravity. swell: the ground pushes it wherever the line bends upward. hover: braking in the air holds it there for a moment. wind: braking and rolling back wind it up, the next gas lets go. rise: gets up once after a crash. sure: its tyres hold on ice as anywhere else. high: how far up its picture reaches, if that is more than the rider's hat.
export const GRAVITY = 9.6;
const base = { r: 0.34, ax: 0.68, ay: -0.32, top: 15, pull: 11.5, spin: 6.1, twist: 28.8, hz: 0, front: 0, grip: 2.4, back: 4.5, head: [0.02, 0.93] };
const QUICK = { spin: 9, twist: 47.5 };

export const BIKES = [
  { ...base, id: 'flitzer', name: 'Flitzer', note: 'Der Klassiker', stars: 0 },
  { ...base, id: 'holz', name: 'Holzbock', note: 'Steigt leicht aufs Hinterrad, hüpft am höchsten', stars: 1, top: 15.8, pull: 13.8, grip: 3, lift: 1.3 },
  { ...base, id: 'retro', name: 'Retro', note: 'Weich gefedert, schluckt harte Landungen', stars: 3, top: 16, pull: 14.2, r: 0.36, hz: 4.5, damp: 0.7, grip: 3 },
  { ...base, id: 'roller', name: 'Roller', note: 'Kleine Räder, starker Antrieb', stars: 5, top: 15.6, pull: 15.6, r: 0.25, ax: 0.62, ay: -0.36, spin: 6.8, twist: 33.1, grip: 3.2 },
  { ...base, ...QUICK, id: 'akrobat', name: 'Akrobat', note: 'Dreht schneller', stars: 7, top: 16.4, pull: 14.8, r: 0.3, ax: 0.6, ay: -0.34 },
  { ...base, id: 'buggy', name: 'Buggy', note: 'Mit Käfig: Auf dem Dach landen ist kein Sturz', front: 0.4, stars: 10, top: 16.6, pull: 15.6, r: 0.4, ax: 0.84, ay: -0.2, spin: 5.5, twist: 25.9, grip: 3.2, head: [-0.12, 0.6], cage: true, hull: [[-0.75, -0.14], [0.7, -0.16], [0.95, 0.06], [0.34, 0.8], [-0.42, 0.84], [-0.9, 0.2]] },
  { ...base, id: 'geist', name: 'Geist', note: 'Nur die Räder berühren die Strecke', stars: 12, top: 17, pull: 15.6, ghost: true },
  { ...base, id: 'feder', name: 'Sprungfeder', note: 'Gefedert: Mit Gas landen, und sie springt wieder hoch', stars: 15, top: 17, pull: 15.8, r: 0.32, ax: 0.64, ay: -0.46, grip: 3, spin: 8, twist: 40, hz: 7, damp: 0.75, bounce: 0.37 },
  { ...base, id: 'krebs', name: 'Krebs', note: 'Fährt rückwärts genauso schnell', front: 0.5, stars: 18, grip: 2.8, top: 16.8, pull: 15.6, back: 16.8 },
  { ...base, id: 'bmx', name: 'BMX', note: 'Federleicht, dreht am schnellsten', stars: 22, top: 16.8, pull: 16.6, r: 0.3, ax: 0.54, ay: -0.36, spin: 11.5, twist: 66.2 },
  { ...base, id: 'blitz', name: 'Blitz', note: 'Mehr als doppelt so stark wie der Flitzer', stars: 25, top: 20.6, pull: 20.2, ax: 0.74, ay: -0.3 },
  { ...base, id: 'flunder', name: 'Flunder', note: 'Bremsen zieht sie auf, danach schießt sie los', stars: 27, top: 17.8, pull: 16.4, r: 0.3, ax: 0.74, ay: -0.3, wind: true, head: [-0.2, 0.66] },
  { ...base, id: 'chopper', name: 'Chopper', note: 'Lang und stark, kippt kaum', stars: 29, top: 20, pull: 19, r: 0.36, ax: 0.94, ay: -0.3, spin: 5.3, twist: 24.5, grip: 3, head: [-0.2, 0.86] },
  { ...base, id: 'eiswagen', name: 'Eiswagen', note: 'Seine Reifen greifen auch auf Eis', stars: 31, top: 18, pull: 17.4, r: 0.3, ax: 0.66, ay: -0.3, sure: true, head: [0.24, 1.0], high: 1.6 },
  { ...base, id: 'libelle', name: 'Libelle', note: 'Gas in der Luft lässt sie gleiten', stars: 33, top: 18.6, pull: 17.8, glide: 0.5 },
  { ...base, id: 'schirm', name: 'Schirmchen', note: 'Bremse in der Luft: Der Schirm geht auf, und es schwebt', stars: 35, top: 19, pull: 18.4, r: 0.28, ax: 0.58, ay: -0.3, spin: 6.8, twist: 33.1, hover: true, head: [-0.12, 0.78] },
  { ...base, id: 'mond', name: 'Mondauto', note: 'Spürt weniger Schwerkraft, fliegt weit', front: 0.5, stars: 37, top: 17.4, pull: 18.8, r: 0.38, ax: 0.88, ay: -0.24, spin: 5.3, twist: 24.5, grip: 3.4, head: [-0.16, 0.84], light: 0.54 },
  { ...base, id: 'traktor', name: 'Traktor', note: 'Mit Bügel: Auf dem Dach landen ist kein Sturz', front: 0.5, stars: 39, top: 18.2, pull: 20.4, r: 0.42, ax: 0.78, ay: -0.26, spin: 5.3, twist: 24.5, grip: 3.4, cage: true, head: [-0.34, 0.92], high: 1.4 },
  { ...base, id: 'brocken', name: 'Brocken', note: 'Riesige Räder, rollt über alles', front: 0.5, stars: 42, top: 19, pull: 20.4, r: 0.48, ax: 0.78, ay: -0.3, spin: 5.2, twist: 23, grip: 3.2 },
  { ...base, id: 'strandbus', name: 'Strandbus', note: 'Reitet Mulden wie Wellen: Unten wird er schneller', stars: 45, top: 18.8, pull: 19, r: 0.3, ax: 0.68, ay: -0.3, swell: 0.42, head: [0.2, 1.06] },
  { ...base, id: 'frosch', name: 'Frosch', note: 'Gas und Bremse zusammen: Sprung', stars: 47, hop: 6.6, spin: 6.8, twist: 33.1 },
  { ...base, id: 'taxi', name: 'Taxi', note: 'Dreht schneller und fährt rückwärts genauso schnell', stars: 50, top: 20, pull: 19.6, r: 0.3, ax: 0.7, ay: -0.3, spin: 9, twist: 47.5, back: 20, front: 0.5, head: [0.0, 0.88] },
  { ...base, ...QUICK, id: 'ninja', name: 'Ninja', note: 'Stark, dreht schnell und ist ein Geist', stars: 52, top: 20.6, pull: 20.2, ghost: true },
  { ...base, id: 'hexe', name: 'Hexe', note: 'Fliegt in der Luft dahin, wohin der Besenstiel zeigt', stars: 55, top: 21, pull: 20.8, r: 0.3, ax: 0.68, ay: -0.36, spin: 6.8, twist: 33.1, wing: 0.6, head: [0.06, 0.88], high: 1.48 },
  { ...base, id: 'einhorn', name: 'Einhorn', note: 'Zieht im Flug einen Regenbogen, ein sauberer Salto gibt Schwung', stars: 58, top: 21.8, pull: 21.8, r: 0.3, ax: 0.66, ay: -0.36, spin: 7.4, twist: 37, grip: 2.8, salto: 2.6, high: 1.5 },
  { ...base, id: 'loeschzug', name: 'Löschzug', note: 'Gas in der Luft: Der Wasserstrahl schiebt', stars: 61, top: 20.8, pull: 21.4, r: 0.32, ax: 0.8, ay: -0.3, spin: 6, twist: 28.4, thrust: 3.5, head: [0.28, 0.92] },
  { ...base, ...QUICK, id: 'super', name: 'Super', note: 'Der Stärkste: rast, dreht schnell und ist ein Geist', stars: 64, top: 24.2, pull: 24.95, ghost: true, ax: 0.74, ay: -0.3 },
  { ...base, id: 'kranich', name: 'Kranich', note: 'Zieht sich nach dem ersten Sturz selbst wieder hoch', stars: 72, top: 22.4, pull: 22.4, r: 0.36, ax: 0.72, ay: -0.3, grip: 2.8, rise: true, head: [0.18, 0.94], high: 1.45 },
  { ...base, id: 'magnet', name: 'Magnet', note: 'Haftet auch kopfüber an der Strecke', front: 0.5, stars: 80, top: 21, pull: 22.4, magnet: 1.7, grip: 3 },
  { ...base, id: 'rakete', name: 'Rakete', note: 'Gas in der Luft schiebt nach vorn', stars: 100, top: 22, pull: 23.6, thrust: 11, spin: 7, twist: 34.6 },
];
export const powerOf = b => Math.round(b.top * b.pull / 1.725 / 5) * 5; // what the engine brings to the ground at full speed, the Flitzer has 100
export const bikeById = id => BIKES.find(b => b.id === id) || BIKES[0];
