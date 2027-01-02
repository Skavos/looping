// Five short tracks for Kandinsky's "Composition 8", drawn with what hangs in the picture: sharp angles, rising lines, half circles, circles.
// With the Flitzer gas alone ends on each of them (test): the first asks to lift the nose, the second to lower it, the third and fourth to let go in time, the last for all of it. Like those in short.js: about 12 seconds, one idea that is raised twice.
import { T } from './short.js';
const cone = (t, up, l, dx, down, k, r = 6.5) => t.to(up, r).straight(l).gap(dx, 0.2, -down).straight(k).to(0, 7); // up one side and down the other, without a top
const line = (t, dx, a, l, k = 4) => t.to(16, 9).straight(0.5).gap(dx, 0.2, a).straight(l).to(0, 5).straight(2.4).to(-34, 6).straight(k).to(0, 9); // over a hole against a line that goes up
const arch = (t, a, l, r, big, room) => { t.to(a, 6).straight(l).to(0, r); t.peg(r * 0.28 + 0.6, room + big, big); return t.to(-a, r).straight(l).to(0, 6.5); }; // a half circle below a whole one; room: how high one may be between them

export const linie = () => { // the nose has to be up before the line comes, each time further
  const t = T(6).straight(13); line(t, 5.6, 40, 2.2).straight(8); line(t, 6.8, 50, 2.4).straight(9); return line(t, 7.8, 60, 2.4).straight(24).finish();
};
export const winkel = () => { // steep up and steep down: the nose has to come down in between
  const t = T(11).straight(13); cone(t, 50, 2, 6, 48, 4.4).straight(8); cone(t, 58, 2.2, 5.6, 56, 5).straight(8); return cone(t, 67, 2.2, 5, 64, 5.6).straight(18).finish();
};
export const halbkreise = () => { // whoever is too fast meets the circle above
  const t = T(5).straight(13); arch(t, 42, 1, 5, 2.2, 2.8).straight(8); arch(t, 52, 1.6, 4.6, 2.6, 2.7).straight(9); return arch(t, 61, 2, 4.4, 3, 2.6).straight(6).finish();
};
export const kreise = () => { // over the first, below the next two, between the last ones
  const t = T(14.6).straight(14).kick(30, 8); t.peg(6.4, 0.2, 1.7); t.gap(13, -0.6, -28).straight(3).to(0, 9).straight(6).kick(26, 7); t.peg(4.6, 5.4, 2.6); t.gap(7, -1, -26).straight(3).to(0, 9).straight(9).kick(22, 7); t.peg(4.8, 4.6, 2.3); t.gap(8, -3, -34).straight(3).to(0, 9).straight(12);
  t.kick(34, 8); t.peg(6, -0.6, 1.5); t.peg(7.4, 7.2, 2.2); return t.gap(13, -1, -32).straight(4).to(0, 9).straight(16).finish();
};
export const kontrapunkt = () => { // all of it, one after the other
  const t = T(13).straight(12); cone(t, 50, 2, 6, 48, 4.4).straight(10); line(t, 5.8, 42, 2.2, 3).straight(8); arch(t, 46, 1.2, 4.8, 2.4, 2.8).straight(14).kick(30, 8); t.peg(6.4, -0.1, 1.5); return t.gap(12, -0.8, -28).straight(4).to(0, 9).straight(20).finish();
};
