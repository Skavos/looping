// Twenty-six tin toys, each after something that really existed. far: behind the wheels, near: in front of them, over: in front of the rider.
import { INK, TIN, GOLD, CREAM, SKIN, LEATHER, tone, round, oval, box, poly, flat, stroke, part, rod, pipe, rivets, cylinder, crank, lamp, saddle, number, star } from './tin.js';
const P = (...a) => new Path2D(a.join(' ')), TAU = Math.PI * 2;
const RED = '#c5341f', WINE = '#7d2019', SUN = '#e9b53c', SKY = '#6ea7bd', NAVY = '#22395c', LEAF = '#4b8a4a', PINE = '#274d3c', ORANGE = '#dc7a2b', ROSE = '#e2a196', BROWN = '#7a4a28', SLATE = '#4c5a60', MINT = '#93c4ad', STEEL = '#b9c0be', COAL = '#2c2a2b', PLUM = '#6b3d5e';

// ---- prints: what the lithographer put on the tin; drawn inside a part ----
export const PRINTS = {
  line: (c, col = GOLD, y = 0.24, w = 0.022) => { stroke(c, P(`M-1.3 ${y} Q-.2 ${y - 0.06} 1.3 ${y + 0.03}`), col, w, 'butt'); },
  band: (c, a, b = GOLD) => { flat(c, poly([-0.02, 0.8], [0.2, 0.8], [0.02, -0.5], [-0.2, -0.5]), a); flat(c, poly([0.23, 0.8], [0.27, 0.8], [0.09, -0.5], [0.05, -0.5]), b); },
  half: (c, a) => flat(c, 'M-1.4 -.5 L-1.4 .13 Q-.4 .2 1.4 .11 L1.4 -.5 Z', a),
  flames: (c, a, b) => { for (const [k, col] of [[1, a], [0.72, b]]) flat(c, P('M1.2 .8 L1.2 -.5', `C${0.4 * k} -.36 ${0.2 * k} -.2 ${-0.1 * k} -.16`, `C${0.16 * k} -.12 ${0.26 * k} -.06 ${0.3 * k} .0`, `C${0.1 * k} .02 ${-0.2 * k} .06 ${-0.42 * k} .12`, `C${-0.05 * k} .12 ${0.16 * k} .16 ${0.24 * k} .2`, `C${0.05 * k} .24 ${-0.12 * k} .3 ${-0.2 * k} .38`, `C${0.2 * k} .32 ${0.5 * k} .4 1.2 .8 Z`), col); },
  checks: (c, a, x0 = -1.2, x1 = 1.2, s = 0.1) => { c.fillStyle = a; for (let i = 0; i * s < x1 - x0; i++) for (let j = 0; j < 14; j++) if (i + j & 1) c.fillRect(x0 + i * s, -0.6 + j * s, s, s); },
  diamonds: (c, a, b, s = 0.15) => { for (let i = -9; i < 10; i++) for (let j = -4; j < 7; j++) flat(c, poly([i * s, j * s * 1.4 - s * 0.7], [i * s + s / 2, j * s * 1.4], [i * s, j * s * 1.4 + s * 0.7], [i * s - s / 2, j * s * 1.4]), (i + j) & 1 ? a : b); },
  stripes: (c, a, n = 7, w = 0.07) => { for (let i = 0; i < n * 2; i++) stroke(c, P(`M${-1.3 + i * w * 2.4} .9 Q${-1.36 + i * w * 2.4} .2 ${-1.2 + i * w * 2.4} -.6`), a, w, 'butt'); },
  tiger: (c, a) => { for (let i = 0; i < 9; i++) { const x = -1.2 + i * 0.26; flat(c, P(`M${x} .8 L${x + 0.14} .8 L${x + 0.06} .16 Z`), a); flat(c, P(`M${x + 0.13} -.5 L${x + 0.25} -.5 L${x + 0.17} .06 Z`), a); } },
  scales: (c, a, s = 0.12) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 22; i++) stroke(c, P(`M${-1.3 + i * s + (j & 1) * s / 2} ${-0.45 + j * s * 0.62} a${s / 2} ${s / 2} 0 0 1 ${s} 0`), a, 0.017); },
  grain: (c, a) => { for (let i = 0; i < 8; i++) stroke(c, P(`M-1.2 ${-0.4 + i * 0.11} Q-.4 ${-0.34 + i * 0.12 + (i % 2) * 0.05} 1.2 ${-0.38 + i * 0.12}`), a, 0.012 + (i % 3) * 0.006); },
  dots: (c, a, r = 0.05) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) flat(c, round(-1.2 + i * 0.19 + (j & 1) * 0.095, -0.42 + j * 0.16, r), a); },
  stars: (c, a) => { for (const [x, y, r] of [[-0.8, 0.12, 0.09], [-0.5, 0.24, 0.05], [-0.26, 0.08, 0.075], [0.04, 0.28, 0.06], [0.3, 0.12, 0.09], [0.58, 0.24, 0.055], [0.8, 0.06, 0.07]]) star(c, x, y, r, a); },
  wave: (c, a, b) => { flat(c, 'M-1.4 -.5 L-1.4 .02 Q-1.1 .2 -.9 .04 Q-.66 .22 -.44 .04 Q-.2 .24 .02 .05 Q.24 .26 .46 .07 Q.7 .26 .9 .08 L1.4 .1 L1.4 -.5 Z', a); stroke(c, 'M-1.4 .02 Q-1.1 .2 -.9 .04 Q-.66 .22 -.44 .04 Q-.2 .24 .02 .05 Q.24 .26 .46 .07 Q.7 .26 .9 .08', b, 0.03); },
  blossoms: (c, a, b) => { for (const [x, y, r] of [[-0.78, 0.16, 0.05], [-0.44, 0.04, 0.04], [-0.12, 0.26, 0.05], [0.26, 0.1, 0.05], [0.6, 0.24, 0.04], [-0.6, 0.32, 0.035], [0.12, -0.04, 0.035]]) { for (let k = 0; k < 5; k++) flat(c, round(x + Math.cos(k / 5 * TAU + x) * r, y + Math.sin(k / 5 * TAU + x) * r, r * 0.68), a); flat(c, round(x, y, r * 0.42), b); } },
  bolt: (c, a, b) => { flat(c, poly([0.66, 0.7], [0.1, 0.12], [0.3, 0.12], [-0.3, -0.5], [0.0, 0.02], [-0.2, 0.02], [0.3, 0.7]), a); stroke(c, poly([0.66, 0.7], [0.1, 0.12], [0.3, 0.12], [-0.3, -0.5], [0.0, 0.02], [-0.2, 0.02], [0.3, 0.7]), b, 0.018); },
};
const print = (c, l) => { for (const [name, ...a] of l || []) PRINTS[name](c, ...a); };
const louvres = (c, x, y, n, h = 0.09, d = 0.055, a = -0.25) => { for (let i = 0; i < n; i++) stroke(c, P(`M${x + i * d} ${y} l${h * a} ${h}`), INK, 0.02); };
const twin = (c, x, y, h = 0.2, w = 0.13, col) => { cylinder(c, x - 0.02, y, h, w, 0.42, 4, col); cylinder(c, x + 0.02, y, h, w, -0.42, 4, col); crank(c, x, y - 0.02, 0.135, col); };

const GLASS = '#c5e2df', arch = (x, r = 0.36) => `L${x + r} -.23 C${x + r - 0.02} ${r - 0.27} ${x - r + 0.02} ${r - 0.27} ${x - r} -.23 `;
function eye(c, x, y, r, k, lid) { // a lamp that looks ahead, with a lid of tin
  part(c, round(x, y, r), k.night ? '#fff0a8' : CREAM, { light: 0, dark: 0, key: 0.028 }); flat(c, round(x + r * 0.32, y - r * 0.06, r * 0.5), INK); flat(c, round(x + r * 0.46, y + r * 0.14, r * 0.15), CREAM);
  part(c, P(`M${x - r * 1.08} ${y + r * 0.3} Q${x - r * 0.7} ${y + r * 1.25} ${x + r * 0.2} ${y + r * 1.12} Q${x + r * 0.9} ${y + r * 0.95} ${x + r * 1.05} ${y + r * 0.34} Q${x} ${y + r * 0.62} ${x - r * 1.08} ${y + r * 0.3} Z`), tone(lid, -0.12), { light: 0, dark: 0, d1: 0, key: 0.022 });
}
const smile = (c, x, y, w) => { const d = P(`M${x} ${y} Q${x - w * 0.35} ${y - 0.1} ${x - w} ${y - 0.01}`); stroke(c, d, INK, 0.06); stroke(c, d, '#d3d6cf', 0.026); }; // the bumper
export const TOYS = {
  // a racing single of the thirties: long tank, one tall cylinder, a megaphone
  flitzer: { wheel: 'wire', head: 'cap', seat: { hip: [-0.27, 0.4], bar: [0.38, 0.5], foot: [0.0, -0.16] },
    far: (c, k) => { rod(c, [-0.36, 0.2, k.r.x, k.r.y, -0.1, -0.24], 0.04, k.L.b); rod(c, [0.4, 0.42, 0.52, 0.02, k.f.x, k.f.y], 0.055, k.L.b); rod(c, [0.34, 0.2, 0.12, -0.24, -0.2, -0.26], 0.05, k.L.b); },
    guards: k => [['f', 0.7, 2.3], ['r', 0.95, 2.9]],
    near: (c, k) => {
      const { L } = k; crank(c, -0.16, -0.2, 0.105); cylinder(c, 0.05, -0.16, 0.25, 0.17, -0.16, 6); crank(c, 0.02, -0.2, 0.145); pipe(c, 'M.17 .02 Q.28 -.02 .2 -.22 Q.12 -.32 -.1 -.32 L-.5 -.3', 0.05, TIN); part(c, 'M-.46 -.265 L-1.02 -.21 L-1.03 -.4 L-.46 -.335 Z', TIN, { d1: 0.03 });
      part(c, 'M.47 .33 Q.46 .47 .22 .47 Q-.08 .46 -.27 .3 L-.25 .2 L.1 .15 L.42 .2 Z', L.a, { inside: c => { print(c, L.print); if (!L.bare) { stroke(c, 'M.38 .25 L.1 .22 L-.16 .26 Q0 .38 .22 .4 Q.4 .4 .38 .25 Z', L.c || GOLD, 0.018); } } });
      part(c, 'M-.25 .27 Q-.4 .27 -.54 .31 L-.68 .42 Q-.72 .33 -.62 .23 L-.3 .2 Z', LEATHER); rod(c, [0.36, 0.44, 0.42, 0.53, 0.33, 0.51], 0.035, INK, 0); number(c, 0.6, 0.27, 0.135, L.nr || '7', L.plate || CREAM); number(c, -0.56, 0.06, 0.13, L.nr || '7', L.plate || CREAM); } },

  // a running machine of 1817 with the steam boiler of 1869: beech, ash and copper
  holz: { wheel: 'wood', head: 'topper', seat: { hip: [-0.24, 0.42], bar: [0.42, 0.58], foot: [0.12, -0.22] }, coat: true,
    far: (c, k) => { for (const [w, x] of [[k.r, -0.62], [k.f, 0.56]]) rod(c, [x + 0.16, 0.18, w.x, w.y], 0.05, tone(k.L.a, -0.3), 0); },
    near: (c, k) => {
      const { L } = k; part(c, 'M-.16 .1 L-.19 -.4 L.13 -.4 L.1 .1 Z', L.b, { inside: c => { stroke(c, 'M-.2 -.05 H.2 M-.2 -.28 H.2', tone(L.b, -0.4), 0.02); rivets(c, [[-0.13, -0.09], [-0.03, -0.09], [0.07, -0.09], [-0.14, -0.32], [-0.03, -0.32], [0.08, -0.32]], 0.013); } }); part(c, round(-0.03, -0.17, 0.05), GOLD, { d1: 0.015, key: 0.02 });
      pipe(c, 'M.12 -.12 Q.3 -.12 .36 -.3 L.6 -.33', 0.034, GOLD); for (const [x, w] of [[-0.62, k.r], [0.56, k.f]]) { rod(c, [x, 0.2, w.x, w.y], 0.06, L.a, 0.3); }
      part(c, 'M-.8 .1 Q-.76 .0 -.62 .05 Q0 .1 .58 .13 Q.72 .14 .7 .23 Q.66 .3 .54 .26 Q0 .2 -.66 .17 Q-.78 .16 -.8 .1 Z', L.a, { inside: c => print(c, L.print) }); part(c, 'M-.5 .2 Q-.52 .33 -.36 .33 L-.04 .33 Q.06 .3 .04 .22 Z', L.c); rivets(c, [[-0.4, 0.26], [-0.26, 0.26], [-0.12, 0.26]], 0.014, GOLD);
      rod(c, [0.56, 0.24, 0.6, 0.44, 0.4, 0.6], 0.045, L.a, 0.3); part(c, 'M-.42 .2 L-.36 .2 L-.44 .55 L-.52 .55 Z', L.b, { d1: 0.02 }); part(c, 'M-.38 .52 L-.55 .52 L-.58 .6 L-.37 .6 Z', L.b, { d1: 0.02 }); lamp(c, 0.7, 0.36, 0.075, k.night); } },

  // the big V-twins of the twenties: tank between the tubes, leaf spring, skirted fenders, white walls
  retro: { wheel: 'wire', head: 'flatcap', seat: { hip: [-0.27, 0.4], bar: [0.3, 0.6], foot: [0.14, -0.2] }, neckerchief: true,
    far: (c, k) => { rod(c, [-0.3, 0.12, k.r.x, k.r.y, -0.2, -0.26], 0.05, k.L.a); rod(c, [0.42, 0.38, k.f.x, k.f.y], 0.06, k.L.a); stroke(c, P(`M.44 .3 Q.66 .3 ${k.f.x + 0.12} ${k.f.y + 0.16} M.46 .25 Q.62 .22 ${k.f.x + 0.09} ${k.f.y + 0.12}`), INK, 0.032); },
    guards: k => [['f', 0.35, 2.75, 0.1], ['r', 0.5, 3.0, 0.1]],
    near: (c, k) => {
      const { L } = k; twin(c, 0.02, -0.16, 0.24, 0.14); crank(c, -0.24, -0.2, 0.09); pipe(c, 'M.14 -.02 Q.3 -.06 .24 -.26 Q.16 -.35 0 -.34 L-1.0 -.32', 0.06, TIN); part(c, 'M-.7 -.27 L-1.04 -.26 L-1.06 -.38 L-.7 -.38 Z', TIN, { d1: 0.025 });
      part(c, 'M.44 .42 Q.5 .4 .47 .28 L.36 .14 L-.24 .1 L-.32 .2 L-.24 .3 L.24 .42 Z', L.a, { inside: c => print(c, L.print) }); stroke(c, 'M.38 .35 L.3 .2 L-.2 .16 L-.22 .22 L.2 .35 Z', L.c || GOLD, 0.018); rod(c, [0.44, 0.44, 0.24, 0.45, -0.3, 0.3], 0.036, L.a); star(c, 0.13, 0.27, 0.06, L.c || GOLD);
      saddle(c, -0.38, 0.32, 1.15); rod(c, [0.42, 0.42, 0.36, 0.6, 0.18, 0.61], 0.034, TIN); lamp(c, 0.58, 0.42, 0.115, k.night); part(c, 'M-.92 .02 L-.72 .16 L-.68 .1 L-.88 -.04 Z', RED, { d1: 0.01, key: 0.02 }); } },

  // a scooter of the fifties, an ice cream seller on his way
  roller: { wheel: 'tin', head: 'boater', seat: { hip: [-0.38, 0.4], bar: [0.3, 0.62], foot: [0.1, -0.16], leg: [0.36, 0.36] },
    far: (c, k) => { rod(c, [0.4, 0.5, k.f.x, k.f.y], 0.06, TIN); rod(c, [-0.5, -0.1, k.r.x, k.r.y], 0.08, SLATE); },
    guards: () => [['f', 0.15, 2.9, 0.1]],
    near: (c, k) => {
      const { L } = k; pipe(c, 'M-.3 -.3 L-.92 -.33', 0.055, TIN); part(c, 'M-.2 -.2 L.2 -.2 Q.34 -.18 .33 .1 L.37 .44 L.47 .44 Q.54 .1 .44 -.14 Q.36 -.31 .2 -.3 L-.3 -.3 Q-.34 -.22 -.2 -.2 Z', L.b, { inside: c => stroke(c, 'M-.3 -.24 H.2 Q.38 -.22 .4 .1 L.42 .5', tone(L.b, -0.35), 0.018) });
      part(c, 'M-1.0 -.1 Q-1.06 .22 -.76 .32 L-.24 .33 Q-.14 .3 -.14 .1 L-.16 -.26 Q-.24 -.29 -.32 -.24 Q-.4 -.02 -.62 -.02 Q-.84 -.02 -1.0 -.1 Z', L.a, { inside: c => print(c, L.print) }); part(c, 'M-.92 .02 Q-.9 .24 -.64 .24 Q-.34 .24 -.26 .06 Q-.4 -.0 -.6 .0 Q-.8 .02 -.92 .02 Z', L.b, { d1: 0.03, key: 0.024 }); louvres(c, -0.6, 0.06, 4, 0.1);
      part(c, 'M-.76 .33 Q-.78 .44 -.6 .43 L-.24 .42 Q-.14 .4 -.18 .33 Z', L.c || WINE); part(c, 'M.32 .42 Q.3 .58 .42 .62 L.52 .56 L.5 .42 Z', L.a, { d1: 0.03 }); lamp(c, 0.52, 0.52, 0.08, k.night); rod(c, [0.4, 0.6, 0.28, 0.63], 0.035, INK, 0); flat(c, round(-1.0, 0.08, 0.035), RED); stroke(c, round(-1.0, 0.08, 0.035), INK, 0.018); } },

  // out of the circus ring: a drum with a star, ridden by a monkey
  akrobat: { wheel: 'tin', head: 'monkey', seat: { hip: [-0.2, 0.42], bar: [0.34, 0.6], foot: [0.02, -0.14], leg: [0.36, 0.34] },
    far: (c, k) => { rod(c, [-0.18, 0.12, k.r.x, k.r.y, -0.02, -0.24], 0.05, k.L.b); rod(c, [0.34, 0.42, k.f.x, k.f.y], 0.055, k.L.b); },
    near: (c, k) => {
      const { L } = k; pipe(c, 'M.1 -.26 L-.5 -.34 L-.82 -.24', 0.045, GOLD); part(c, 'M-.8 -.17 L-.96 -.1 L-.92 -.32 L-.79 -.28 Z', GOLD, { d1: 0.02 });
      part(c, round(0.03, -0.05, 0.25), L.a, { inside: c => { for (let i = 0; i < 12; i += 2) { const a = i / 12 * TAU; flat(c, poly([0.03, -0.05], [0.03 + Math.cos(a) * 0.4, -0.05 + Math.sin(a) * 0.4], [0.03 + Math.cos(a + TAU / 12) * 0.4, -0.05 + Math.sin(a + TAU / 12) * 0.4]), L.c); } print(c, L.print); } }); part(c, round(0.03, -0.05, 0.13), L.d || NAVY, { d1: 0.02 }); star(c, 0.03, -0.05, 0.11, GOLD);
      rod(c, [-0.18, 0.18, 0.36, 0.3], 0.05, L.b); part(c, 'M-.42 .28 Q-.44 .38 -.3 .36 L-.02 .32 Q.04 .28 -.02 .24 L-.34 .24 Z', L.c); rivets(c, [[-0.34, 0.28], [-0.22, 0.27], [-0.1, 0.27]], 0.014, GOLD); rod(c, [0.33, 0.4, 0.3, 0.58, 0.4, 0.62], 0.036, GOLD); flat(c, round(0.42, 0.62, 0.04), RED); } },

  // a midget racer of the forties, with a hoop over the driver
  buggy: { wheel: 'fat', head: 'helmet', seat: { hip: [-0.34, 0.06], bar: [0.14, 0.3], sits: true },
    far: (c, k) => { for (const [w, x] of [[k.r, -0.5], [k.f, 0.6]]) rod(c, [x, 0.0, w.x, w.y], 0.07, SLATE); rod(c, [-0.4, 0.2, -0.36, 0.86], 0.045, tone(TIN, -0.3)); },
    near: (c, k) => { rod(c, [-0.92, 0.06, -0.98, 0.2], 0.03, INK); part(c, 'M-.56 .2 Q-.62 .52 -.5 .56 L-.42 .54 L-.36 .2 Z', LEATHER); },
    over: (c, k) => {
      const { L } = k; part(c, 'M-1.14 .1 Q-1.06 .3 -.62 .36 L-.44 .22 L.08 .22 Q.14 .38 .3 .4 L.94 .28 Q1.12 .2 1.12 .06 Q1.12 -.1 .96 -.13 L-.86 -.15 Q-1.12 -.08 -1.14 .1 Z', L.a, { inside: c => { print(c, L.print); flat(c, 'M.96 .5 Q.9 .1 .98 -.3 L1.3 -.3 V.5 Z', L.b); } }); stroke(c, 'M.97 .24 Q.9 .08 .97 -.1', INK, 0.02); for (const y of [-0.03, 0.05, 0.13]) stroke(c, P(`M1 ${y} H1.1`), INK, 0.018); louvres(c, 0.5, 0.06, 5, 0.15, 0.065);
      stroke(c, 'M-.44 .22 Q-.2 .16 .08 .22', LEATHER, 0.05); pipe(c, 'M.42 -.02 Q.3 -.12 .1 -.11 L-.94 -.1', 0.05, TIN); for (const x of [0.5, 0.62, 0.74]) pipe(c, P(`M${x} .02 Q${x - 0.02} -.1 ${x - 0.18} -.11`), 0.03, TIN); number(c, -0.62, 0.12, 0.15, L.nr || '3', CREAM);
      pipe(c, 'M-.6 .32 Q-.6 .92 -.36 .93 L-.02 .92 Q.22 .9 .26 .36', 0.045, TIN); stroke(c, 'M.1 .4 L.2 .56', INK, 0.02); part(c, 'M.12 .38 L.22 .58 L.3 .56 L.28 .38 Z', '#bfe0dd', { light: 0.6, dark: 0, key: 0.022 }); } },

  // bare tin nobody ever printed, and a sheet
  geist: { wheel: 'wire', head: null, seat: { hip: [-0.24, 0.42], bar: [0.4, 0.58] },
    far: (c, k) => { rod(c, [-0.3, 0.16, k.r.x, k.r.y, -0.1, -0.24], 0.045, k.L.b); rod(c, [0.4, 0.42, k.f.x, k.f.y], 0.055, k.L.b); },
    guards: () => [['f', 0.7, 2.4], ['r', 0.9, 2.7]],
    near: (c, k) => {
      const { L } = k; twin(c, 0.02, -0.16, 0.2, 0.13, L.b); part(c, 'M.46 .34 Q.46 .46 .24 .46 Q-.06 .45 -.26 .28 L-.24 .18 L.1 .14 L.42 .2 Z', L.a, { inside: c => print(c, L.print) }); saddle(c, -0.36, 0.3, 1.05, L.b); lamp(c, 0.56, 0.36, 0.09, k.night); rod(c, [0.38, 0.44, 0.42, 0.58], 0.035, INK, 0);
      // links of an old chain behind it
      for (let i = 0; i < 3; i++) stroke(c, oval(-1.06 - i * 0.13, -0.38 - i * 0.05, 0.075, 0.04, i % 2 ? 0.9 : 0.2), INK, 0.03); },
    sheet: true },

  // a jack-in-the-box: the lid is off and it stands on its own springs
  feder: { wheel: 'tin', head: 'jester', seat: { hip: [-0.1, 0.42], bar: [0.36, 0.56], sits: true }, coils: true,
    near: (c, k) => { rod(c, [-0.36, 0.34, -0.62, 0.62], 0.03, INK, 0); part(c, poly([-0.4, 0.34], [-0.34, 0.4], [-0.66, 0.78], [-0.74, 0.72]), k.L.b, { d1: 0.02 }); },
    over: (c, k) => {
      const { L } = k; part(c, box(-0.46, -0.18, 0.92, 0.54, 0.03), L.a, { inside: c => { print(c, L.print); } }); stroke(c, 'M-.46 .28 H.46 M-.46 -.1 H.46', INK, 0.02); part(c, box(-0.48, 0.28, 0.96, 0.09, 0.02), L.b, { d1: 0.02, key: 0.026 }); part(c, box(-0.48, -0.2, 0.96, 0.09, 0.02), L.b, { d1: 0.02, key: 0.026 }); part(c, round(0, 0.08, 0.12), CREAM, { d1: 0.02 }); star(c, 0, 0.08, 0.1, L.c || RED); rod(c, [0.46, 0.1, 0.62, 0.1, 0.62, 0.22], 0.035, GOLD); part(c, round(0.62, 0.25, 0.045), RED, { d1: 0.015, key: 0.02 }); } },

  // a crab with two fronts, and a diver of the old school
  krebs: { wheel: 'tin', head: 'diver', seat: { hip: [-0.08, 0.42], bar: [0.36, 0.52], foot: [0.12, -0.14], leg: [0.34, 0.34] },
    far: (c, k) => { for (const w of [k.r, k.f]) rod(c, [Math.sign(w.x) * 0.34, 0.12, w.x, w.y], 0.07, k.L.b); for (const s of [-1, 1]) for (const [x, y] of [[0.3, -0.36], [0.16, -0.42]]) rod(c, [s * 0.2, -0.05, s * (x + 0.06), -0.2, s * x, y], 0.045, tone(k.L.a, -0.22), 0); },
    near: (c, k) => {
      const { L } = k; for (const s of [-1, 1]) { rod(c, [s * 0.5, 0.18, s * 0.76, 0.12, s * 0.86, 0.28], 0.075, L.a); part(c, P(`M${s * 0.8} .27 Q${s * 0.72} .5 ${s * 0.92} .6 Q${s * 0.92} .5 ${s * 0.98} .46 Q${s * 1.02} .52 ${s * 1.1} .54 Q${s * 1.18} .34 ${s * 0.94} .25 Z`), L.a); }
      for (const s of [-1, 1]) { rod(c, [s * 0.42, 0.26, s * 0.5, 0.48], 0.035, L.a); part(c, round(s * 0.51, 0.52, 0.07), CREAM, { d1: 0.02, key: 0.026 }); flat(c, round(s * 0.535, 0.52, 0.032), INK); }
      part(c, 'M-.7 .14 Q-.66 .4 0 .43 Q.66 .4 .7 .14 Q.54 -.02 .34 -.2 L-.34 -.2 Q-.54 -.02 -.7 .14 Z', L.a, { inside: c => print(c, L.print) }); stroke(c, 'M-.62 .13 Q0 .0 .62 .13', INK, 0.022); stroke(c, 'M-.16 -.08 Q0 -.15 .16 -.08', INK, 0.024); rivets(c, [[-0.44, 0.22], [-0.3, 0.28], [0.44, 0.22], [0.3, 0.28], [0, 0.32]], 0.024, L.c || CREAM); } },

  // a bicycle, as light as it gets
  bmx: { wheel: 'wire', head: 'kid', seat: { hip: [-0.22, 0.42], bar: [0.32, 0.58], foot: [-0.02, -0.26], leg: [0.38, 0.38] },
    far: (c, k) => { const { L } = k; rod(c, [-0.2, 0.18, k.r.x, k.r.y, -0.04, -0.28], 0.036, L.a); rod(c, [0.33, 0.3, 0.38, 0.08, k.f.x, k.f.y], 0.045, L.b); stroke(c, P(`M${k.r.x} ${k.r.y + 0.05} L-.04 -.18 M${k.r.x} ${k.r.y - 0.05} L-.04 -.38`), INK, 0.018); },
    near: (c, k) => {
      const { L } = k; rod(c, [-0.04, -0.28, -0.22, 0.24], 0.05, L.a); rod(c, [-0.18, 0.16, 0.33, 0.24], 0.05, L.a); rod(c, [-0.04, -0.28, 0.34, 0.16], 0.055, L.a); part(c, round(-0.04, -0.28, 0.1), L.b, { d1: 0.02 }); rivets(c, [[-0.04, -0.21], [0.02, -0.31], [-0.1, -0.31]], 0.018); rod(c, [-0.04, -0.28, 0.0, -0.36], 0.035, TIN);
      part(c, 'M-.38 .28 Q-.38 .35 -.26 .34 L-.04 .31 Q-.02 .27 -.08 .26 Z', L.c || INK, { d1: 0.02 }); rod(c, [0.33, 0.26, 0.31, 0.54, 0.4, 0.6], 0.036, L.b); rod(c, [0.3, 0.48, 0.38, 0.5], 0.026, L.b); part(c, box(0.36, 0.28, 0.12, 0.17, 0.02), CREAM, { d1: 0.02, key: 0.024, inside: c => star(c, 0.42, 0.36, 0.055, L.c || RED) }); } },

  // the record machines of 1937: a shell like a drop of water, down to the axles
  blitz: { wheel: 'tin', head: 'helmet', seat: { hip: [-0.32, 0.38], bar: [0.36, 0.36], foot: [-0.2, -0.1], leg: [0.34, 0.34] },
    far: (c, k) => { rod(c, [-0.3, 0, k.r.x, k.r.y], 0.06, SLATE); rod(c, [0.5, 0.1, k.f.x, k.f.y], 0.06, SLATE); },
    over: (c, k) => {
      const { L } = k; part(c, 'M-1.5 .2 Q-1.1 .5 -.62 .4 L-.42 .27 L-.08 .27 Q.1 .52 .4 .5 Q.94 .42 1.2 .02 Q1.22 -.12 1.13 -.2 L1.1 -.22 Q1.0 .06 .74 .06 Q.46 .04 .38 -.24 Q.36 -.36 .2 -.36 L-.24 -.36 Q-.36 -.36 -.4 -.22 Q-.5 .04 -.74 .05 Q-1.0 .02 -1.1 -.2 Q-1.3 -.04 -1.5 .2 Z', L.a, { d1: 0.055, inside: c => { flat(c, 'M-1.5 .2 Q-.6 .12 0 .14 Q.7 .16 1.24 -.04 L1.24 -.5 L-1.5 -.5 Z', L.b); stroke(c, 'M-1.5 .2 Q-.6 .12 0 .14 Q.7 .16 1.24 -.04', L.c || GOLD, 0.03); print(c, L.print); } });
      number(c, -0.08, -0.12, 0.15, L.nr || '1', CREAM); louvres(c, 0.5, 0.2, 4, 0.12, 0.06, -0.5); part(c, 'M.2 .5 Q.32 .7 .46 .68 L.56 .46 Q.4 .52 .2 .5 Z', '#c5e2df', { light: 0.6, dark: 0, key: 0.024 }); flat(c, oval(1.02, 0.14, 0.06, 0.05, -0.8), k.night ? '#fff0a8' : CREAM); stroke(c, oval(1.02, 0.14, 0.06, 0.05, -0.8), INK, 0.022); } },

  // the long fork: born in California, ridden by someone with time
  chopper: { wheel: 'wire', head: 'biker', seat: { hip: [-0.46, 0.24], bar: [0.14, 0.7], foot: [0.44, -0.16], leg: [0.48, 0.5] },
    far: (c, k) => { rod(c, [-0.5, 0.08, k.r.x, k.r.y, -0.3, -0.28], 0.05, k.L.b); rod(c, [0.24, 0.54, k.f.x, k.f.y], 0.05, TIN); rod(c, [0.32, 0.52, k.f.x + 0.06, k.f.y + 0.06], 0.036, TIN); },
    guards: () => [['r', 0.75, 2.95, 0.12]],
    near: (c, k) => {
      const { L } = k; rod(c, [0.26, 0.42, 0.34, -0.26, -0.4, -0.3], 0.05, L.b); twin(c, 0.02, -0.12, 0.28, 0.16); crank(c, -0.28, -0.18, 0.11); pipe(c, 'M.12 .02 Q.3 -.06 .2 -.26 L-.4 -.32 L-1.24 -.16', 0.055, TIN); pipe(c, 'M-.06 -.1 L-.4 -.2 L-1.2 -.02', 0.05, TIN);
      part(c, 'M.36 .42 Q.36 .54 .16 .53 Q-.08 .5 -.26 .24 L-.22 .19 Q.1 .2 .28 .3 Z', L.a, { inside: c => print(c, L.print) }); part(c, 'M-.24 .22 Q-.42 .1 -.6 .16 Q-.74 .34 -.96 .4 L-1.0 .36 Q-.88 .2 -.72 .08 Q-.44 -.02 -.2 .16 Z', LEATHER, { inside: c => rivets(c, [[-0.5, 0.1], [-0.38, 0.09], [-0.62, 0.13]], 0.016, GOLD) }); rod(c, [-0.96, 0.1, -1.04, 0.42, -1.0, 0.7], 0.034, TIN); rod(c, [0.26, 0.5, 0.26, 0.72, 0.12, 0.71], 0.036, TIN); lamp(c, 0.42, 0.44, 0.09, k.night); part(c, round(-1.12, 0.06, 0.045), RED, { d1: 0.015, key: 0.02 }); } },

  // half flying machine, half dragonfly
  libelle: { wheel: 'wire', head: 'aviator', seat: { hip: [-0.22, 0.4], bar: [0.36, 0.5], foot: [0.02, -0.16] },
    far: (c, k) => { rod(c, [-0.3, 0.05, k.r.x, k.r.y, -0.1, -0.2], 0.045, k.L.b); rod(c, [0.4, 0.1, k.f.x, k.f.y], 0.055, k.L.b); wing(c, k.L, 2.3, 1.2, 0.8); },
    near: (c, k) => {
      const { L } = k; cylinder(c, -0.1, -0.14, 0.2, 0.14, 0.3, 4); crank(c, -0.08, -0.18, 0.12); const n = 7; for (let i = n - 1; i >= 0; i--) { const x = -0.42 - i * 0.145, r = 0.115 - i * 0.009; part(c, oval(x, 0.12 + i * 0.012, 0.1, r), i % 2 ? L.b : L.a, { d1: 0.025, key: 0.026 }); }
      part(c, 'M-.44 .1 Q-.4 .34 -.04 .38 Q.24 .42 .44 .34 Q.54 .14 .4 .0 Q.1 -.1 -.2 -.06 Q-.42 -.04 -.44 .1 Z', L.a, { inside: c => print(c, L.print) }); part(c, round(0.55, 0.2, 0.17), L.c, { d1: 0.04, inside: c => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) stroke(c, round(0.4 + i * 0.065 + (j & 1) * 0.032, 0.05 + j * 0.056, 0.028), tone(L.c, -0.4), 0.01); } }); stroke(c, 'M.66 .32 Q.78 .44 .9 .42', INK, 0.024); wing(c, L, 1.86, 1.3, 1); } },

  // the rover of 1971, which still stands up there
  mond: { wheel: 'mesh', head: 'astronaut', seat: { hip: [-0.3, 0.32], bar: [0.24, 0.42], foot: [0.34, 0.06], leg: [0.34, 0.34] }, pack: true,
    far: (c, k) => { for (const [w, s] of [[k.r, -1], [k.f, 1]]) rod(c, [s * 0.52, 0.0, w.x, w.y], 0.06, TIN); part(c, 'M-.62 .1 L-.54 .7 L-.44 .7 L-.44 .12 Z', '#d8d4c4'); stroke(c, 'M-.6 .26 L-.46 .3 M-.58 .42 L-.46 .46 M-.56 .56 L-.46 .6', INK, 0.02); },
    guards: () => [['f', 0.45, 2.7, 0.07], ['r', 0.45, 2.7, 0.07]],
    near: (c, k) => {
      const { L } = k; part(c, 'M-1.16 .02 L1.12 .02 L1.08 -.1 L-1.1 -.1 Z', L.b, { d1: 0.025 }); rivets(c, [[-0.4, -0.04], [-0.2, -0.04], [0, -0.04], [0.2, -0.04], [0.4, -0.04]], 0.014); part(c, 'M-1.12 .02 L-1.1 .36 L-.7 .38 L-.68 .02 Z', L.a, { inside: c => { print(c, L.print); stroke(c, 'M-1.1 .1 L-.9 .22 L-1.08 .34 M-.9 .22 L-.7 .12 M-.9 .22 L-.74 .34 M-.9 .22 L-.92 .0', tone(L.a, -0.35), 0.016); } });
      part(c, 'M.52 .02 L.54 .26 L.96 .28 L1.0 .02 Z', L.a, { inside: c => print(c, L.print) }); part(c, box(-0.56, 0.12, 0.56, 0.1, 0.03), '#d8d4c4', { d1: 0.025 }); rod(c, [0.2, 0.02, 0.22, 0.36], 0.045, TIN); flat(c, round(0.22, 0.4, 0.04), INK); rod(c, [0.8, 0.26, 0.8, 0.84], 0.03, TIN); c.save(); c.translate(0.82, 0.9); c.rotate(0.5); part(c, 'M-.3 .0 Q-.02 -.22 .28 .02 Q0 .1 -.3 0 Z', CREAM, { d1: 0.03 }); rod(c, [0, -0.02, 0, 0.14], 0.02, INK, 0); c.restore(); rod(c, [-1.04, 0.36, -1.12, 1.04], 0.018, INK, 0); flat(c, P('M-1.12 1.04 L-1.4 .98 L-1.36 .8 L-1.1 .86 Z'), L.c || RED); stroke(c, 'M-1.12 1.04 L-1.4 .98 L-1.36 .8 L-1.1 .86 Z', INK, 0.024); } },

  // a hot-bulb tractor: one cylinder, one chimney, no hurry
  brocken: { wheel: 'iron', head: 'straw', seat: { hip: [-0.38, 0.42], bar: [0.12, 0.62], foot: [0.0, 0.08], leg: [0.32, 0.3] },
    far: (c, k) => { rod(c, [-0.4, 0, k.r.x, k.r.y], 0.09, SLATE); rod(c, [0.4, 0, k.f.x, k.f.y], 0.09, SLATE); },
    guards: () => [['r', 0.55, 2.5, 0.1]],
    near: (c, k) => {
      const { L } = k; part(c, 'M.44 .44 L.42 .92 L.56 .92 L.54 .44 Z', COAL); part(c, 'M.38 .9 L.6 .9 L.62 .97 L.36 .97 Z', COAL, { d1: 0.015 }); part(c, 'M-.3 -.2 L-.32 .28 L.02 .34 L.12 .5 L.74 .48 L.76 -.1 L.52 -.2 Z', L.a, { inside: c => print(c, L.print) }); part(c, 'M.72 .44 Q.98 .42 1.0 .18 Q.98 -.04 .74 -.06 Z', COAL); part(c, round(0.84, 0.19, 0.09), GOLD, { d1: 0.02 }); louvres(c, 0.36, 0.14, 5, 0.18, 0.07, 0);
      part(c, round(0.16, 0.08, 0.17), COAL, { d1: 0.03 }); stroke(c, round(0.16, 0.08, 0.115), L.c || RED, 0.03); flat(c, round(0.16, 0.08, 0.035), GOLD); part(c, 'M-.62 .32 Q-.6 .4 -.4 .37 L-.14 .36 Q-.12 .3 -.2 .29 L-.42 .28 L-.56 .22 Z', COAL); rod(c, [-0.32, 0.28, -0.3, 0.0], 0.04, SLATE); rod(c, [0.04, 0.4, 0.12, 0.6], 0.03, INK, 0); stroke(c, 'M.02 .56 L.2 .68', INK, 0.045); } },

  // the tin frog everyone once had, and the king from the tale
  frosch: { wheel: 'tin', head: 'king', seat: { hip: [-0.26, 0.4], bar: [0.14, 0.58], foot: [0.06, -0.12] }, cape: true,
    far: (c, k) => { rod(c, [-0.3, 0, k.r.x, k.r.y], 0.06, tone(k.L.a, -0.3)); rod(c, [0.4, 0.06, k.f.x, k.f.y], 0.075, tone(k.L.a, -0.2)); part(c, round(0.38, 0.54, 0.12), tone(k.L.a, -0.12)); },
    near: (c, k) => {
      const { L } = k; part(c, 'M-.8 .12 Q-.72 .34 -.36 .34 Q-.06 .33 .12 .42 Q.44 .62 .76 .44 Q.96 .3 .88 .16 Q.8 .04 .6 .0 Q.3 -.22 0 -.22 L-.4 -.2 Q-.7 -.1 -.8 .12 Z', L.a, { d1: 0.05, inside: c => { flat(c, 'M.95 .17 Q.6 .06 .3 .16 Q.0 .02 -.3 -.04 L-.5 -.4 L.9 -.4 Z', L.b); print(c, L.print); } }); stroke(c, 'M.9 .19 Q.6 .08 .3 .2 Q.27 .22 .26 .25', INK, 0.026); flat(c, round(0.84, 0.34, 0.016), INK);
      part(c, round(0.56, 0.55, 0.14), L.a, { d1: 0.03 }); part(c, round(0.585, 0.565, 0.09), GOLD, { light: 0.6, dark: 0, d1: 0.03, key: 0.024 }); flat(c, oval(0.6, 0.565, 0.05, 0.034), INK);
      part(c, 'M-.2 .06 Q-.34 .26 -.6 .2 Q-.86 .08 -.78 -.12 Q-.6 -.2 -.44 -.12 L-.3 -.2 L-.16 -.26 L-.02 -.24 L-.16 -.32 L-.44 -.3 Q-.62 -.34 -.74 -.26 L-.62 -.22 Q-.94 -.2 -.92 .06 Q-.82 .32 -.52 .32 Q-.2 .3 -.1 .1 Z', L.a); rod(c, [0.42, 0.04, 0.36, -0.16, 0.5, -0.24], 0.06, L.a); part(c, 'M-.48 .33 Q-.5 .42 -.34 .4 L-.06 .38 Q-.02 .33 -.08 .31 Z', L.c || WINE); rivets(c, [[-0.2, 0.18], [-0.02, 0.24], [0.14, 0.3]], 0.026, tone(L.a, -0.28)); } },

  // black lacquer with a gold crest, horns like a helmet of old Japan
  ninja: { wheel: 'wire', head: 'ninja', seat: { hip: [-0.32, 0.42], bar: [0.42, 0.42], foot: [-0.12, -0.14], leg: [0.34, 0.34] }, sword: true,
    far: (c, k) => { rod(c, [-0.2, -0.08, k.r.x, k.r.y], 0.075, k.L.b); rod(c, [0.42, 0.3, k.f.x, k.f.y], 0.06, GOLD); },
    near: (c, k) => {
      const { L } = k; crank(c, -0.06, -0.18, 0.13, STEEL); part(c, box(0.02, -0.28, 0.22, 0.2, 0.04), STEEL); pipe(c, 'M.1 -.3 L-.3 -.34 L-.72 -.02 L-.96 .16', 0.055, STEEL); part(c, 'M-1.14 .56 L-.72 .28 L-.3 .2 L.02 .42 Q.3 .52 .54 .4 L.86 .14 L.68 .02 L.5 .04 L.36 -.22 L.0 -.14 L-.36 .06 L-.72 .16 Z', L.a, { d1: 0.04, inside: c => { print(c, L.print); } }); stroke(c, 'M-1.0 .47 L-.7 .25 L-.32 .14 L0 .3 L.4 .32 L.76 .12', L.c || GOLD, 0.02);
      part(c, round(0.24, 0.2, 0.1), GOLD, { d1: 0.02, key: 0.024 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; flat(c, round(0.24 + Math.cos(a) * 0.05, 0.2 + Math.sin(a) * 0.05, 0.028), L.a); } part(c, 'M.58 .38 Q.8 .52 .78 .8 Q.66 .56 .46 .46 Z', GOLD, { d1: 0.02, key: 0.024 }); part(c, 'M.68 .3 Q.96 .4 1.0 .66 Q.86 .48 .62 .38 Z', GOLD, { d1: 0.02, key: 0.024 }); part(c, 'M-.62 .3 L-.2 .24 L-.12 .32 L-.42 .4 Z', WINE); flat(c, poly([0.72, 0.16], [0.84, 0.13], [0.72, 0.08]), k.night ? '#fff0a8' : CREAM); } },

  // the Halloween toys of about 1950, a witch on a broom that rolls on wheels: a besom, the cat behind, a lantern in front, pumpkins to roll on
  hexe: { wheel: 'pumpkin', head: 'witch', seat: { hip: [-0.24, 0.32], bar: [0.36, 0.28], foot: [0.16, -0.16], leg: [0.34, 0.32] }, coat: true,
    far: (c, k) => { for (const [w, x, y] of [[k.r, -0.56, 0.06], [k.f, 0.62, 0.3]]) rod(c, [x, y, w.x, w.y], 0.06, k.L.b); },
    near: (c, k) => {
      const { L } = k; for (const w of [k.r, k.f]) part(c, round(w.x, w.y, 0.032), GOLD, { d1: 0.012, key: 0.02 });
      part(c, 'M-1.06 .33 Q-1.16 .56 -1.02 .72 Q-1.22 .74 -1.24 .56 Q-1.26 .4 -1.14 .28 Z', L.cat, { d1: 0.02 }); part(c, 'M-1.12 .14 Q-1.2 .42 -.98 .56 L-1.0 .74 L-.9 .67 L-.8 .68 L-.72 .76 L-.7 .58 Q-.64 .5 -.72 .42 Q-.66 .26 -.7 .1 Z', L.cat, { d1: 0.03 }); for (const x of [-0.86, -0.755]) { flat(c, oval(x, 0.575, 0.026, 0.03), SUN); flat(c, oval(x + 0.006, 0.575, 0.009, 0.026), INK); } flat(c, poly([-0.825, 0.525], [-0.785, 0.525], [-0.805, 0.505]), ROSE);
      rod(c, [-0.6, 0.06, 1.12, 0.42], 0.062, L.b);
      part(c, 'M-.44 .16 Q-.7 .24 -1.0 .19 L-1.4 .16 L-1.3 .08 L-1.46 .03 L-1.32 -.03 L-1.44 -.11 L-1.28 -.13 L-1.34 -.22 L-.96 -.17 Q-.66 -.12 -.42 .0 Z', L.a, { d1: 0.04, inside: c => { for (let i = 0; i < 7; i++) stroke(c, P(`M-.4 ${0.1 - i * 0.008} Q-.8 ${0.17 - i * 0.045} -1.4 ${0.16 - i * 0.058}`), tone(L.a, i % 2 ? -0.45 : 0.3), 0.015); } }); for (const x of [-0.5, -0.64]) stroke(c, P(`M${x} ${0.17 + (x + 0.5) * -0.2} L${x + 0.03} ${-0.03 + (x + 0.5) * 0.28}`), INK, 0.055), stroke(c, P(`M${x} ${0.17 + (x + 0.5) * -0.2} L${x + 0.03} ${-0.03 + (x + 0.5) * 0.28}`), L.c, 0.028);
      c.save(); c.translate(0, 0.1); stroke(c, 'M1.02 .3 V.2', INK, 0.024); part(c, 'M.93 .2 L1.02 .26 L1.11 .2 Z', L.c, { d1: 0.015, key: 0.022 }); part(c, box(0.94, 0.02, 0.16, 0.18, 0.02), k.night ? '#fff0a8' : '#fbe3a0', { light: 0, dark: 0, key: 0.026 }); flat(c, 'M1.02 .06 Q.97 .1 1.02 .17 Q1.07 .1 1.02 .06 Z', ORANGE); part(c, box(0.92, -0.02, 0.2, 0.05, 0.012), L.c, { d1: 0.012, key: 0.022 }); c.restore(); } },

  // the horse on wheels every nursery had a hundred and fifty years ago, with a horn: turned legs on a board, a mane in strands, a child with a paper hat on its back
  einhorn: { wheel: 'disc', head: 'paper', seat: { hip: [-0.2, 0.47], bar: [0.38, 0.62], foot: [0.1, -0.02], leg: [0.32, 0.3] },
    far: (c, k) => { const W = tone(k.L.a, -0.3); rod(c, [-0.84, -0.33, 0.84, -0.33], 0.07, tone(k.L.d, -0.25), 0); rod(c, [-0.44, 0.1, -0.22, -0.06, -0.34, -0.29], 0.1, W, 0); part(c, box(-0.4, -0.34, 0.13, 0.08, 0.02), tone(k.L.hoof, -0.2), { d1: 0.02, key: 0.024 }); },
    near: (c, k) => {
      const { L } = k, [m1, m2, m3, m4] = L.mane;
      for (const [d, col] of [['M-.6 .3 Q-.86 .5 -1.06 .26 Q-1.16 .12 -1.34 .2 Q-1.2 -.04 -.98 .06 Q-.82 .14 -.6 .18 Z', m1], ['M-.6 .26 Q-.8 .36 -.94 .12 Q-1.02 -.06 -1.2 -.06 Q-1.02 -.24 -.84 -.08 Q-.76 .04 -.58 .14 Z', m3]]) part(c, d, col, { d1: 0.03, key: 0.026 });
      part(c, 'M.76 -.17 L.88 -.12 L.84 -.03 L.72 -.08 Z', tone(L.hoof, -0.2), { d1: 0.02, key: 0.024 }); part(c, 'M.5 .24 L.62 .02 L.84 .06 L.74 -.09 L.85 -.05 L.97 .1 Q.96 .17 .88 .16 L.66 .26 Z', tone(L.a, -0.2), { light: 0.2, d1: 0.03 }); // the far leg, lifted
      part(c, 'M-.62 .3 Q-.5 .42 -.3 .39 Q0 .33 .2 .42 Q.36 .56 .46 .82 Q.54 1.02 .7 1.05 L.72 1.17 L.8 1.04 Q.92 .98 .98 .86 L1.12 .7 Q1.16 .58 1.05 .55 Q.96 .53 .88 .63 L.76 .68 Q.68 .5 .66 .3 Q.66 .1 .52 .02 Q.2 -.06 -.1 -.04 Q-.3 -.03 -.42 .04 Q-.6 .02 -.68 .14 Q-.7 .24 -.62 .3 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); flat(c, oval(1.1, 0.6, 0.12, 0.11), L.nose); } });
      for (const [d, top, x] of [['M-.69 .2 Q-.71 .06 -.6 -.04 L-.64 -.16 L-.62 -.31 L-.5 -.31 L-.5 -.15 Q-.36 -.06 -.31 .08', 'Q-.4 .3 -.6 .28 Z', -0.56], ['M.36 .1 Q.38 0 .42 -.1 L.43 -.31 L.55 -.31 Q.56 -.1 .64 .08', 'L.55 .3 L.4 .3 Z', 0.49]]) { part(c, d + top, L.a, { light: 0, dark: 0, key: 0, inside: c => print(c, L.print) }); stroke(c, d, INK, 0.032); part(c, box(x - 0.075, -0.34, 0.16, 0.09, 0.02), L.hoof, { d1: 0.02, key: 0.024 }); }
      part(c, 'M.8 1.02 L1.2 1.5 L.93 .93 Z', L.horn || GOLD, { d1: 0.03, key: 0.028, inside: c => stroke(c, 'M.82 1.12 L1.0 1.0 M.92 1.22 L1.06 1.12 M1.02 1.32 L1.12 1.24', INK, 0.02, 'butt') });
      for (const [d, col] of [['M.3 .56 Q.1 .5 .06 .34 Q.2 .4 .36 .36 Q.46 .46 .44 .62 Z', m4], ['M.42 .76 Q.2 .74 .14 .54 Q.28 .6 .42 .54 Q.54 .62 .54 .78 Z', m3], ['M.54 .95 Q.3 .96 .24 .74 Q.38 .8 .5 .72 Q.64 .78 .64 .94 Z', m2], ['M.74 1.1 Q.5 1.18 .38 .96 Q.52 .98 .6 .88 Q.72 .82 .86 .92 Q.86 1.04 .74 1.1 Z', m1]]) part(c, d, col, { d1: 0.03, key: 0.026 });
      flat(c, oval(0.86, 0.84, 0.026, 0.036), INK); flat(c, round(0.868, 0.852, 0.01), CREAM); flat(c, round(1.09, 0.65, 0.014), INK); stroke(c, 'M1.1 .585 Q1.04 .57 1.0 .6', INK, 0.02);
      stroke(c, 'M.97 .87 L.9 .62 M.94 .76 Q.74 .56 .4 .62', INK, 0.05); stroke(c, 'M.97 .87 L.9 .62 M.94 .76 Q.74 .56 .4 .62', L.c, 0.026);
      part(c, 'M-.46 .42 Q-.48 .52 -.38 .5 Q-.2 .42 .06 .47 Q.14 .48 .12 .38 L.06 .14 L-.34 .14 Z', L.b, { d1: 0.03, inside: c => { stroke(c, 'M-.5 .2 H.3', L.c, 0.03); L.badge?.(c); } }); stroke(c, 'M-.12 .14 V-.03', INK, 0.045); stroke(c, 'M-.12 .14 V-.03', L.c, 0.022);
      part(c, box(-0.86, -0.405, 1.72, 0.075, 0.03), L.d, { d1: 0.025, inside: c => stroke(c, 'M-.8 -.372 H.8', L.c, 0.016) }); for (const w of [k.r, k.f]) part(c, round(w.x, w.y, 0.05), GOLD, { d1: 0.018, key: 0.022 }); } },

  // ---- the garage of characters: cars with a face, the lamps are the eyes and the bumper is the mouth ----
  // a racer as flat as a flounder, and like one it has both eyes on the same side. The key belongs to its clockwork and really turns
  flunder: { wheel: 'tin', head: 'helmet', seat: { hip: [-0.3, 0.12], bar: [0.14, 0.32], sits: true }, key: [-0.2, 0.0],
    over: (c, k) => { const { L } = k;
      part(c, 'M-1.2 .2 Q-1.3 .5 -1.56 .62 Q-1.5 .3 -1.54 .02 Q-1.3 .02 -1.16 .06 Z', L.b, { d1: 0.03 }); part(c, 'M-.62 .3 Q-.6 .56 -.44 .6 L-.34 .28 Z', L.b, { d1: 0.03 });
      part(c, 'M-1.36 .12 Q-1.1 .36 -.66 .34 L-.46 .22 L.02 .22 Q.3 .44 .72 .36 Q1.16 .26 1.42 .0 Q1.44 -.16 1.28 -.24' + arch(0.74) + arch(-0.74) + 'L-1.26 -.2 Q-1.38 -.06 -1.36 .12 Z', L.a, { d1: 0.05, inside: c => { flat(c, 'M-1.5 -.04 Q0 .04 1.5 -.12 L1.5 -.5 L-1.5 -.5 Z', L.b); stroke(c, 'M-1.5 -.04 Q0 .04 1.5 -.12', L.c, 0.035); print(c, L.print); } });
      number(c, 0.2, 0.12, 0.13, L.nr, CREAM); eye(c, 0.92, 0.42, 0.13, k, L.a); eye(c, 0.66, 0.46, 0.13, k, L.a); smile(c, 1.4, -0.07, 0.3); } },

  // a gentleman's bubble car for secret errands. Its umbrella opens in the air (see open)
  schirm: { wheel: 'wire', head: 'topper', seat: { hip: [-0.2, 0.2], bar: [0.24, 0.42], sits: true }, open: [-0.72, 0.5],
    over: (c, k) => { const { L } = k;
      part(c, 'M-1.02 -.14 Q-1.1 .5 -.62 .56 L-.42 .4 L.08 .42 Q.24 .62 .5 .56 Q1.0 .44 1.07 .04 Q1.08 -.14 1.02 -.23' + arch(0.58) + arch(-0.58) + 'L-.98 -.24 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); flat(c, 'M-1.2 .0 H1.2 V-.5 H-1.2 Z', L.b); } });
      stroke(c, 'M-1.0 .0 H1.0', L.c, 0.03); part(c, box(-0.2, 0.08, 0.3, 0.05, 0.02), L.c, { d1: 0.01, key: 0.02 }); part(c, 'M.14 .46 L.3 .76 L.38 .74 L.34 .54 Z', GLASS, { light: 0.6, dark: 0, key: 0.022 });
      eye(c, 0.86, 0.3, 0.14, k, L.a); smile(c, 1.1, 0.05, 0.2); } },

  // a tow truck with the neck of a crane, the bird: beak, eye and rope
  kranich: { wheel: 'fat', head: 'cap', seat: { hip: [0.14, 0.24], bar: [0.44, 0.5], sits: true },
    far: (c, k) => { rod(c, [-1.0, -0.12, 1.0, -0.12], 0.08, SLATE, 0); },
    over: (c, k) => { const { L } = k;
      stroke(c, 'M-1.5 .98 V.5', INK, 0.026); stroke(c, 'M-1.5 .5 Q-1.5 .36 -1.4 .4', INK, 0.04); part(c, 'M-.36 .1 Q-.24 .5 -.52 .76 Q-.72 .96 -.68 1.2 Q-.72 1.4 -.92 1.38 Q-1.1 1.36 -1.12 1.2 L-1.56 1.04 L-1.52 .98 L-1.0 1.06 Q-.9 1.06 -.86 .92 Q-.8 .72 -.66 .56 Q-.52 .36 -.62 .1 Z', L.c, { d1: 0.04, inside: c => flat(c, 'M-1.0 1.5 L-1.0 1.0 L-1.7 .8 L-1.7 1.3 Z', L.beak) }); part(c, round(-0.9, 1.24, 0.05), CREAM, { light: 0, dark: 0, key: 0.02 }); flat(c, round(-0.92, 1.24, 0.022), INK);
      part(c, 'M-1.24 .16 L-.08 .16 L-.06 .44 L.02 .84 L.1 .84 L.08 .5 L.42 .5 L.56 .46 Q1.08 .46 1.17 .18 Q1.23 -.08 1.18 -.23' + arch(0.72, 0.42) + arch(-0.72, 0.42) + 'L-1.24 -.18 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); flat(c, 'M-1.4 .18 H-.08 V.06 H-1.4 Z', L.b); } });
      part(c, 'M.46 .48 L.5 .82 L.56 .82 L.6 .46 Z', GLASS, { light: 0.6, dark: 0, key: 0.022 }); eye(c, 0.92, 0.33, 0.14, k, L.a); smile(c, 1.2, 0.08, 0.24); rivets(c, [[-1.16, -0.06], [-0.2, -0.06], [-0.02, 0.3]]); } },

  // the bus one sleeps in at the beach: a board on its back
  strandbus: { wheel: 'tin', head: 'boater', seat: { hip: [0.18, 0.5], bar: [0.5, 0.6], sits: true },
    over: (c, k) => { const { L } = k;
      part(c, 'M-1.44 .92 Q-.9 1.16 -.16 1.02 Q-.7 .9 -1.44 .92 Z', L.board, { d1: 0.03, inside: c => stroke(c, 'M-1.5 .98 L0 1.02', L.c, 0.03) }); for (const x of [-1.0, -0.45]) rod(c, [x, 0.84, x, 0.96], 0.03, INK, 0);
      part(c, 'M-1.16 -.2 L-1.18 .6 Q-1.16 .86 -.9 .88 L-.04 .88 L.0 .78 L.4 .78 L.44 .88 Q.9 .86 1.0 .56 L1.12 .1 Q1.17 -.1 1.11 -.23' + arch(0.68) + arch(-0.68) + 'L-1.16 -.22 Z', L.a, { d1: 0.05, inside: c => { flat(c, 'M-1.4 .34 H1.3 V-.5 H-1.4 Z', L.b); stroke(c, 'M-1.4 .34 H1.3', L.c, 0.035); print(c, L.print); } });
      for (const x of [-1.02, -0.62, -0.22]) part(c, box(x, 0.42, 0.32, 0.28, 0.05), GLASS, { light: 0.6, dark: 0, key: 0.024 }); part(c, 'M.56 .42 L.86 .42 Q.82 .64 .7 .7 L.56 .7 Z', GLASS, { light: 0.6, dark: 0, key: 0.024 }); eye(c, 0.92, 0.22, 0.14, k, L.b); smile(c, 1.15, 0.02, 0.2); } },

  // the engine of the little fire brigade: ladder, hose, and a water gun that pushes
  loeschzug: { wheel: 'tin', head: 'brand', seat: { hip: [0.24, 0.26], bar: [0.56, 0.5], sits: true },
    over: (c, k) => { const { L } = k;
      for (const y of [0.66, 0.84]) rod(c, [-1.5, y + 0.12, 0.0, y - 0.04], 0.035, L.c); for (let i = 0; i < 7; i++) { const x = -1.36 + i * 0.2; rod(c, [x, 0.76 - (x + 1.5) * 0.1, x, 0.94 - (x + 1.5) * 0.1], 0.026, L.c, 0); }
      part(c, 'M-1.3 -.2 L-1.3 .56 L.0 .56 L.04 .42 L.5 .42 L.66 .46 Q1.12 .44 1.2 .14 Q1.25 -.08 1.2 -.23' + arch(0.8) + arch(-0.8) + 'L-1.3 -.22 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); stroke(c, 'M-1.4 .02 H1.3', L.b, 0.09, 'butt'); } });
      part(c, round(-0.4, 0.28, 0.2), L.hose || CREAM, { d1: 0.03 }); for (const r of [0.13, 0.07]) stroke(c, round(-0.4, 0.28, r), L.c, 0.03); part(c, box(-1.2, 0.14, 0.46, 0.3, 0.03), tone(L.a, -0.25), { d1: 0.02, key: 0.024 }); louvres(c, -1.12, 0.29, 4, 0.18);
      part(c, 'M.56 .44 L.6 .82 L.67 .82 L.72 .44 Z', GLASS, { light: 0.6, dark: 0, key: 0.022 }); part(c, 'M-1.44 .02 L-1.64 .08 L-1.64 .2 L-1.3 .16 Z', GOLD, { d1: 0.02, key: 0.024 }); eye(c, 0.97, 0.3, 0.14, k, L.a); smile(c, 1.23, 0.06, 0.22); } },

  // the ice-cream van: striped awning, two scoops on the roof, tyres that hold on ice
  eiswagen: { wheel: 'disc', head: 'paper', seat: { hip: [0.22, 0.4], bar: [0.52, 0.56], sits: true },
    over: (c, k) => { const { L } = k;
      part(c, 'M-.94 1.02 L-.62 .56 L-.42 1.02 Z', '#d79a4e', { d1: 0.02, inside: c => { for (let i = -3; i < 4; i++) { stroke(c, P(`M${-0.7 + i * 0.12} 1.1 l.3 -.6`), '#a8692c', 0.016); stroke(c, P(`M${-0.7 + i * 0.12} 1.1 l-.3 -.6`), '#a8692c', 0.016); } } }); part(c, round(-0.8, 1.1, 0.19), L.scoop[0], { d1: 0.03 }); part(c, round(-0.55, 1.12, 0.19), L.scoop[1], { d1: 0.03 }); part(c, round(-0.67, 1.34, 0.17), L.scoop[2], { d1: 0.03 }); part(c, round(-0.62, 1.52, 0.055), RED, { d1: 0.015, key: 0.02 });
      part(c, 'M-1.14 -.2 L-1.14 .74 L.0 .74 L.04 .6 L.46 .6 L.62 .5 Q1.04 .44 1.1 .14 Q1.15 -.08 1.09 -.23' + arch(0.66) + arch(-0.66) + 'L-1.14 -.22 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); flat(c, 'M-1.3 .06 H1.2 V-.5 H-1.3 Z', L.b); } });
      part(c, box(-0.96, 0.18, 0.72, 0.3, 0.02), tone(L.b, -0.35), { d1: 0.02, key: 0.024 }); part(c, 'M-1.04 .62 L-.16 .62 L-.08 .42 Q-.14 .36 -.2 .42 Q-.28 .35 -.36 .42 Q-.44 .35 -.52 .42 Q-.6 .35 -.68 .42 Q-.76 .35 -.84 .42 Q-.92 .35 -1.0 .42 Q-1.06 .36 -1.12 .42 Z', CREAM, { d1: 0.02, inside: c => { for (let i = 0; i < 4; i++) flat(c, box(-1.0 + i * 0.26, 0.3, 0.12, 0.4, 0), L.c); } });
      part(c, 'M.5 .56 L.52 .86 L.58 .86 L.66 .52 Z', GLASS, { light: 0.6, dark: 0, key: 0.022 }); eye(c, 0.88, 0.29, 0.13, k, L.a); smile(c, 1.13, 0.06, 0.2); } },

  // an old farm horse of a tractor: long nose, a chimney for an ear, a hoop over the seat
  traktor: { wheel: 'iron', head: 'straw', seat: { hip: [-0.42, 0.34], bar: [0.02, 0.52], sits: true },
    far: (c, k) => { rod(c, [-0.76, 0.2, -0.76, 1.3], 0.05, SLATE); },
    guards: () => [['r', 0.35, 2.7, 0.12]],
    over: (c, k) => { const { L } = k;
      pipe(c, 'M-.8 .2 L-.8 1.2 Q-.8 1.32 -.66 1.32 L-.1 1.32', 0.05, L.c); part(c, 'M.42 .42 L.4 .98 L.54 .98 L.52 .42 Z', COAL); part(c, 'M.38 .96 L.62 1.04 L.58 .92 Z', COAL, { d1: 0.01, key: 0.02 });
      part(c, 'M-.72 .3 L-.66 .04 L-.3 -.16 L.96 -.16 Q1.16 -.14 1.2 .1 Q1.2 .44 .98 .48 L.1 .5 L-.06 .3 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); stroke(c, 'M-.2 .02 H1.3', L.b, 0.07, 'butt'); } }); louvres(c, 0.2, 0.26, 5, 0.18); rod(c, [-0.02, 0.42, 0.06, 0.58], 0.03, INK, 0); stroke(c, 'M-.06 .56 L.14 .66', INK, 0.045);
      eye(c, 0.96, 0.32, 0.15, k, L.a); smile(c, 1.2, 0.06, 0.26); } },

  // a tall old taxi that knows every back street, also in reverse
  taxi: { wheel: 'wire', head: 'flatcap', seat: { hip: [0.0, 0.3], bar: [0.36, 0.5], sits: true },
    over: (c, k) => { const { L } = k;
      part(c, 'M-1.18 -.16 Q-1.24 .3 -1.0 .42 L-.86 .8 Q-.8 .92 -.64 .92 L-.32 .92 L-.24 .44 L.24 .44 L.44 .46 Q1.02 .46 1.12 .16 Q1.18 -.08 1.12 -.23' + arch(0.7) + arch(-0.7) + 'L-1.14 -.22 Z', L.a, { d1: 0.05, inside: c => { print(c, L.print); for (let i = 0; i < 26; i++) flat(c, box(-1.3 + i * 0.1, i % 2 ? 0.1 : 0.18, 0.1, 0.08, 0), L.b); stroke(c, 'M-1.4 .27 H1.3 M-1.4 .09 H1.3', L.c, 0.018); } });
      part(c, 'M-.86 .46 L-.76 .76 Q-.72 .82 -.64 .82 L-.44 .82 L-.38 .46 Z', GLASS, { light: 0.6, dark: 0, key: 0.024 }); part(c, 'M.28 .46 L.3 .8 L.37 .8 L.44 .46 Z', GLASS, { light: 0.6, dark: 0, key: 0.022 }); part(c, box(-0.74, 0.93, 0.36, 0.15, 0.04), k.night ? '#fff0a8' : CREAM, { d1: 0.02, key: 0.024 }); for (const x of [-0.66, -0.56, -0.46]) flat(c, round(x, 1.005, 0.026), INK);
      eye(c, 0.88, 0.37, 0.14, k, L.a); smile(c, 1.16, 0.05, 0.2); } },

  // the hero's own machine: fins, chrome, a star
  super: { wheel: 'tin', head: 'hero', seat: { hip: [-0.32, 0.42], bar: [0.42, 0.44], foot: [-0.14, -0.14], leg: [0.34, 0.34] }, cape: true,
    far: (c, k) => { rod(c, [-0.2, -0.06, k.r.x, k.r.y], 0.09, STEEL); rod(c, [0.46, 0.3, k.f.x, k.f.y], 0.07, STEEL); },
    guards: () => [['f', 0.5, 2.7, 0.1]],
    near: (c, k) => {
      const { L } = k; cylinder(c, -0.16, -0.14, 0.16, 0.12, 0.3, 3); cylinder(c, 0.1, -0.14, 0.16, 0.12, -0.3, 3); part(c, box(-0.32, -0.34, 0.6, 0.2, 0.06), STEEL, { d1: 0.03 }); for (const y of [0, 0.09]) pipe(c, P(`M.1 ${-0.24 + y} L-.4 ${-0.3 + y} L-1.12 ${-0.12 + y}`), 0.05, TIN);
      part(c, 'M-1.34 .74 Q-1.06 .4 -.7 .3 L-.28 .22 Q0 .46 .3 .5 Q.72 .48 1.04 .1 Q.92 .0 .7 .02 Q.5 -.12 .3 -.14 L-.34 -.12 Q-.6 .08 -1.04 .14 Q-1.24 .3 -1.34 .74 Z', L.a, { d1: 0.05, inside: c => { flat(c, 'M-1.4 .1 Q-.3 .2 1.2 .06 L1.2 -.4 L-1.4 -.4 Z', L.b); print(c, L.print); stroke(c, 'M-1.3 .22 Q-.3 .22 1.1 .1', L.c || GOLD, 0.028); } });
      part(c, round(0.26, 0.24, 0.14), CREAM, { d1: 0.02 }); star(c, 0.26, 0.24, 0.13, L.c && L.c !== GOLD ? L.c : RED, Math.PI / 2, 0.016); part(c, 'M-.58 .29 L-.18 .25 L-.1 .33 L-.42 .4 Z', LEATHER); lamp(c, 0.86, 0.24, 0.08, k.night); stroke(c, 'M.3 .5 Q.42 .6 .52 .46', INK, 0.026); } },

  // straight from the physics lesson
  magnet: { wheel: 'tin', head: 'professor', seat: { hip: [-0.3, 0.46], bar: [0.36, 0.56], foot: [0.0, -0.1], leg: [0.34, 0.32] }, coat: true,
    far: (c, k) => { for (const w of [k.r, k.f]) rod(c, [Math.sign(w.x) * 0.24, 0.24, w.x, w.y], 0.075, SLATE); },
    near: (c, k) => {
      const { L } = k; part(c, 'M-.44 -.44 L-.46 .06 Q-.44 .45 0 .46 Q.44 .45 .46 .06 L.44 -.44 L.2 -.44 L.21 .04 Q.19 .2 0 .2 Q-.19 .2 -.21 .04 L-.2 -.44 Z', L.a, { d1: 0.045, inside: c => { print(c, L.print); flat(c, box(-0.6, -0.6, 1.2, 0.4, 0), L.b); stroke(c, 'M-.6 -.2 H.6', INK, 0.026); } });
      part(c, box(-0.17, -0.3, 0.34, 0.24, 0.03), GOLD, { d1: 0.025, inside: c => { for (let i = 0; i < 7; i++) stroke(c, P(`M${-0.15 + i * 0.05} -.32 V0`), '#8a4a1c', 0.018); } }); stroke(c, 'M-.36 -.52 l.05 -.06 l-.05 -.05 l.05 -.06 M.32 -.52 l.05 -.06 l-.05 -.05 l.05 -.06', L.c || SUN, 0.026); part(c, 'M-.62 .44 Q-.62 .52 -.46 .51 L-.12 .5 Q-.06 .45 -.14 .42 Z', LEATHER); rod(c, [0.3, 0.36, 0.38, 0.56], 0.035, INK, 0); rod(c, [0.4, 0.26, 0.52, 0.32], 0.035, STEEL); lamp(c, 0.55, 0.33, 0.08, k.night); } },

  // the space toys of the fifties
  rakete: { wheel: 'tin', head: 'bubble', seat: { hip: [-0.28, 0.42], bar: [0.36, 0.54], foot: [-0.06, -0.14], leg: [0.32, 0.32] },
    far: (c, k) => { rod(c, [-0.4, 0, k.r.x, k.r.y], 0.07, STEEL); rod(c, [0.5, 0, k.f.x, k.f.y], 0.07, STEEL); part(c, 'M-.5 -.04 Q-.84 -.2 -1.12 -.42 Q-1.14 -.16 -.98 .1 Z', tone(k.L.b, -0.25)); },
    near: (c, k) => {
      const { L } = k; part(c, 'M-1.02 .22 L-1.24 .3 L-1.24 -.06 L-1.02 .02 Z', SLATE); part(c, 'M-.44 .26 Q-.86 .42 -1.18 .82 Q-1.22 .4 -1.0 .16 Z', L.b); part(c, 'M-1.06 .22 Q-.6 .38 -.1 .38 Q.6 .42 1.34 .1 Q.7 -.16 .1 -.16 Q-.6 -.18 -1.06 0 Z', L.a, { d1: 0.05, inside: c => { flat(c, 'M.86 .6 Q.74 .1 .86 -.4 L1.5 -.4 V.6 Z', L.b); stroke(c, 'M.82 .6 Q.7 .1 .82 -.4 M-.72 .6 Q-.64 .1 -.72 -.4', L.c || GOLD, 0.03); print(c, L.print); } });
      for (const x of [-0.4, -0.12, 0.16]) { part(c, round(x, 0.06, 0.07), '#bfe0dd', { light: 0.6, dark: 0, d1: 0.03, key: 0.024 }); } rivets(c, [[0.4, 0.24], [0.4, 0.12], [0.4, 0.0], [0.42, -0.08]], 0.014); part(c, 'M-.56 .36 Q-.56 .46 -.4 .44 L-.12 .43 Q-.06 .4 -.12 .37 Z', LEATHER); rod(c, [0.3, 0.36, 0.38, 0.54], 0.035, INK, 0); star(c, 0.6, 0.13, 0.1, L.c || GOLD, Math.PI / 2, 0.018); } },
};
function wing(c, L, a, len, k) { // glass with veins
  c.save(); c.translate(-0.08, 0.32); c.rotate(a); const p = P(`M0 0 C${len * 0.3} .2 ${len * 0.8} .3 ${len} .1 C${len * 1.04} -.08 ${len * 0.6} -.12 0 0 Z`); c.save(); c.globalAlpha *= 0.82; flat(c, p, L.glass || '#cfe5df'); c.restore();
  c.save(); c.clip(p); for (let i = 1; i < 7; i++) stroke(c, P(`M${len * i / 7} -.3 L${len * i / 7 + 0.1} .4`), 'rgba(30,23,18,.5)', 0.012); stroke(c, P(`M0 0 Q${len * 0.6} .1 ${len} .04`), 'rgba(30,23,18,.6)', 0.016); c.restore(); stroke(c, p, INK, 0.03); flat(c, oval(len * 0.86, 0.14, 0.05, 0.03), INK); c.restore();
}

// ---- the looks: three printings of each toy, as a maker would have sold them, and one more daring ----
// a, b, c: main colour, second, line; rim, tyre, wall: wheels; suit, legs, hat, skin: the rider
const d = (id, a, b, c, rim, suit, hat, print = [], more = {}) => ({ id, a, b, c, rim, suit, hat, print, ...more });
export const LOOKS = {
  flunder: [d('klassik', '#2f8f88', CREAM, ORANGE, ORANGE, CREAM, ORANGE, [], { nr: '12' }), d('scholle', '#b98a4e', '#ead9b0', BROWN, CREAM, BROWN, CREAM, [['dots', '#8a5f2e', 0.05]], { nr: '3' }), d('tinte', NAVY, SKY, CREAM, SKY, SKY, CREAM, [], { nr: '8' }), d('limette', '#a9c04a', PINE, CREAM, CREAM, PINE, SUN, [], { nr: '21' })],
  schirm: [d('klassik', '#4a4446', CREAM, GOLD, GOLD, COAL, COAL, [], { stoff: WINE }), d('regent', PINE, '#ead9b0', GOLD, CREAM, BROWN, COAL, [], { stoff: SUN }), d('ballon', ROSE, CREAM, WINE, WINE, WINE, COAL, [], { stoff: NAVY }), d('nebel', '#b9bdb8', NAVY, RED, RED, NAVY, COAL, [], { stoff: ORANGE })],
  kranich: [d('klassik', NAVY, CREAM, '#d3d6cf', CREAM, ORANGE, NAVY, [], { beak: ORANGE }), d('flamingo', MINT, CREAM, ROSE, ROSE, WINE, WINE, [], { beak: COAL }), d('reiher', SUN, SLATE, SLATE, SUN, SLATE, BROWN, [], { beak: GOLD }), d('storch', PINE, SUN, CREAM, SUN, RED, COAL, [], { beak: RED })],
  strandbus: [d('klassik', CREAM, SKY, NAVY, SKY, SUN, '#ecd9a0', [], { board: ORANGE }), d('mango', CREAM, ORANGE, RED, ORANGE, PINE, '#ecd9a0', [], { board: MINT }), d('lagune', '#ead9b0', PINE, SUN, PINE, RED, '#ecd9a0', [], { board: ROSE }), d('abend', ROSE, NAVY, CREAM, NAVY, SKY, '#ecd9a0', [], { board: SUN })],
  loeschzug: [d('klassik', RED, CREAM, GOLD, SUN, COAL, GOLD), d('nacht', NAVY, SUN, CREAM, SUN, COAL, SUN, [], { hose: WINE }), d('dorf', LEAF, CREAM, '#c98f4e', CREAM, BROWN, RED), d('kreide', CREAM, RED, SLATE, RED, SLATE, RED)],
  eiswagen: [d('klassik', CREAM, ROSE, RED, ROSE, CREAM, CREAM, [], { scoop: [ROSE, '#7a4a2a', CREAM] }), d('pistazie', CREAM, MINT, PINE, MINT, PINE, CREAM, [], { scoop: ['#b8cf8a', CREAM, '#7a4a2a'] }), d('zitrone', SKY, SUN, NAVY, SUN, NAVY, CREAM, [], { scoop: [SUN, CREAM, ORANGE] }), d('mokka', '#7a4a2a', CREAM, ORANGE, ORANGE, ORANGE, CREAM, [], { scoop: [CREAM, '#4a2c1a', ROSE] })],
  traktor: [d('klassik', '#5f8f4a', SUN, COAL, SUN, NAVY, '#e2bd6c'), d('rost', '#b5532e', CREAM, SLATE, CREAM, SKY, '#e2bd6c'), d('blau', '#3f6f92', RED, CREAM, RED, WINE, '#e2bd6c'), d('grau', '#a9aca4', ORANGE, COAL, ORANGE, PINE, '#e2bd6c')],
  taxi: [d('klassik', '#ead9b0', COAL, COAL, COAL, SLATE, BROWN), d('gelb', SUN, COAL, COAL, CREAM, PINE, COAL), d('nacht', COAL, SUN, SUN, SUN, WINE, SLATE), d('minze', MINT, NAVY, NAVY, CREAM, NAVY, NAVY)],
  flitzer: [d('klassik', RED, INK, GOLD, TIN, BROWN, LEATHER, [], { nr: '7' }), d('hai', SKY, NAVY, CREAM, TIN, NAVY, NAVY, [], { nr: '4', legs: '#5a4a3a' }), d('feuer', COAL, INK, ORANGE, GOLD, COAL, RED, [['flames', RED, SUN]], { nr: '13', bare: true }), d('gold', CREAM, PINE, PINE, GOLD, PINE, LEATHER, [['band', PINE, GOLD]], { nr: '1', bare: true, plate: GOLD })],
  holz: [d('kiefer', '#c98f4e', '#b5683a', WINE, '#c98f4e', '#2f4a4a', COAL, [['grain', '#9a6630']], { coat: '#2f4a4a', legs: '#cdbb93' }), d('spielzeug', SKY, GOLD, RED, SUN, WINE, '#3a2a4a', [], { coat: WINE, legs: CREAM }), d('nuss', '#6b4024', '#5b6f63', PINE, '#8a5a34', '#8a6a34', '#4a3524', [['grain', '#4a2a16']], { coat: '#8a6a34', legs: '#3a3f45' }), d('birke', '#eadfc4', COAL, NAVY, '#d9c79e', NAVY, NAVY, [['tiger', '#57504a']], { coat: NAVY, legs: '#a99b80' })],
  retro: [d('klassik', '#8f2a1c', CREAM, GOLD, '#8f2a1c', '#6a5a3a', '#8a7a58', [], { tyre: '#efe3c8', legs: '#4a4030', neckerchief: RED }), d('holz', PINE, CREAM, GOLD, GOLD, '#7a5136', '#5a3a26', [], { wall: CREAM, neckerchief: CREAM }), d('polizei', COAL, CREAM, CREAM, TIN, NAVY, NAVY, [['half', CREAM]], { wall: CREAM, neckerchief: CREAM, legs: NAVY }), d('eis', CREAM, SKY, RED, SKY, SKY, CREAM, [['half', MINT]], { wall: CREAM, neckerchief: RED, legs: '#6a6458' })],
  roller: [d('riviera', MINT, CREAM, RED, CREAM, CREAM, '#ecd9a0', [], { legs: NAVY, shirt: RED }), d('bluete', ROSE, CREAM, WINE, CREAM, PINE, '#ecd9a0', [['blossoms', CREAM, RED]], { legs: '#6a5a4a' }), d('wespe', SUN, COAL, COAL, COAL, COAL, SUN, [['stripes', COAL, 6]], { legs: '#5a5040' }), d('mond', NAVY, '#c9d3d6', GOLD, '#c9d3d6', '#c9d3d6', NAVY, [['stars', GOLD]], { legs: '#8a3b2a' })],
  akrobat: [d('klassik', RED, GOLD, CREAM, SUN, RED, '#7d2019', [], { d: NAVY, legs: SUN }), d('konfetti', CREAM, SKY, ROSE, ROSE, PLUM, SKY, [['dots', SKY, 0.03]], { d: PLUM, legs: ROSE }), d('karo', COAL, CREAM, CREAM, RED, COAL, RED, [], { d: RED, legs: CREAM }), d('neon', PINE, ORANGE, SUN, ORANGE, ORANGE, PINE, [], { d: WINE, legs: PINE })],
  buggy: [d('duene', CREAM, RED, GOLD, RED, WINE, CREAM, [['band', RED, RED]], { nr: '3', stripe: RED }), d('strand', SKY, CREAM, GOLD, CREAM, NAVY, SUN, [['wave', NAVY, CREAM]], { nr: '8', stripe: NAVY }), d('schlamm', PINE, SUN, GOLD, SUN, BROWN, PINE, [['line', SUN, 0.2, 0.04]], { nr: '5', stripe: SUN }), d('lava', COAL, ORANGE, GOLD, ORANGE, COAL, RED, [['flames', RED, SUN]], { nr: '9', stripe: SUN })],
  geist: [d('laken', '#dfe4e0', '#aeb8b6', CREAM, '#aeb8b6', '#f3f1e6', '#f3f1e6', []), d('kuerbis', ORANGE, PINE, SUN, PINE, '#e8954a', ORANGE, [['stripes', '#b85f1c', 7]]), d('schatten', '#55506a', '#38344a', '#a59ac0', '#8f86a8', '#6d6786', '#55506a', []), d('schleim', '#a9c77a', PINE, CREAM, '#6d9450', '#c4dc9a', '#a9c77a', [])],
  feder: [d('klassik', RED, SUN, RED, SUN, NAVY, RED, [['diamonds', SUN, RED]], { two: SUN, coil: CREAM }), d('matratze', CREAM, SKY, SKY, SKY, CREAM, SKY, [['stripes', SKY, 9, 0.05]], { two: CREAM, coil: TIN }), d('kaenguru', '#b9763e', CREAM, WINE, CREAM, PINE, '#b9763e', [['dots', CREAM, 0.035]], { two: PINE, coil: GOLD }), d('flummi', PLUM, ORANGE, ORANGE, MINT, MINT, PLUM, [['diamonds', ROSE, MINT]], { two: ORANGE, coil: SUN })],
  krebs: [d('klassik', '#d9552a', SLATE, CREAM, SUN, '#5a6e64', '#c98a42', [], { legs: '#5a6e64', boots: '#4a4440' }), d('hummer', NAVY, SKY, CREAM, SKY, '#8a7a58', GOLD, [['dots', SKY, 0.022]], { legs: '#8a7a58' }), d('perle', '#ead2c6', ROSE, RED, ROSE, '#7d8f94', STEEL, [['scales', ROSE]], { legs: '#7d8f94' }), d('taucher', SUN, COAL, COAL, COAL, COAL, '#b5683a', [['stripes', COAL, 6]], { legs: COAL })],
  bmx: [d('pink', ROSE, TIN, RED, TIN, RED, NAVY, [], { legs: NAVY, wall: ROSE }), d('minze', MINT, COAL, COAL, CREAM, CREAM, PINE, [], { legs: BROWN }), d('gold', GOLD, COAL, COAL, GOLD, COAL, RED, [], { legs: '#6a6458' }), d('regen', RED, SUN, SKY, SKY, SUN, SKY, [], { legs: RED, wall: CREAM })],
  blitz: [d('klassik', '#d3d6cf', SKY, RED, RED, CREAM, RED, [], { nr: '1', stripe: CREAM }), d('sturm', PINE, '#1d3a2e', GOLD, GOLD, COAL, PINE, [], { nr: '6', stripe: GOLD }), d('karbon', RED, WINE, CREAM, CREAM, CREAM, RED, [], { nr: '5', stripe: CREAM }), d('silber', NAVY, '#172844', SUN, SUN, SUN, NAVY, [['bolt', SUN, CREAM]], { nr: '9', stripe: SUN })],
  chopper: [d('route', COAL, INK, GOLD, TIN, COAL, RED, [['flames', RED, SUN]], { legs: '#4a5a6a', sleeve: SKIN }), d('adler', WINE, INK, GOLD, GOLD, BROWN, COAL, [['line', GOLD, 0.36, 0.03]], { legs: '#4a5a6a', sleeve: '#b9a27a' }), d('kaktus', LEAF, PINE, CREAM, CREAM, '#8a5a34', LEAF, [['stripes', PINE, 9, 0.03]], { legs: '#6a5a40', sleeve: SKIN }), d('sonne', SUN, BROWN, RED, TIN, WINE, ORANGE, [['band', RED, ORANGE]], { legs: BROWN, sleeve: SKIN })],
  libelle: [d('klassik', '#3f7f78', SUN, RED, TIN, BROWN, LEATHER, [], { legs: '#6a5a40' }), d('schiller', NAVY, SKY, GOLD, SKY, '#7a6a4a', BROWN, [['scales', SKY]], { glass: '#cfdcea' }), d('feuer', RED, CREAM, NAVY, CREAM, NAVY, WINE, [], { glass: '#f0dcb8' }), d('eis', LEAF, CREAM, ORANGE, GOLD, PINE, BROWN, [['dots', CREAM, 0.02]], { glass: '#e4ecc8' })],
  mond: [d('klassik', GOLD, TIN, RED, TIN, '#efece0', '#f5f2e6', [], { legs: '#efece0', boots: '#c9c5b6', gloves: '#c9c5b6' }), d('mars', '#b5532e', '#8a7a6a', CREAM, '#d9b48a', '#d99a4a', '#efd9b0', [], { legs: '#d99a4a', boots: '#7a4a28', gloves: '#7a4a28' }), d('kaese', SUN, ORANGE, SKY, CREAM, RED, CREAM, [['dots', '#c98f22', 0.045]], { legs: RED, boots: CREAM, gloves: CREAM }), d('nacht', NAVY, SLATE, SUN, SKY, SKY, CREAM, [['stars', CREAM]], { legs: SKY, boots: NAVY, gloves: NAVY })],
  brocken: [d('klassik', '#5e6f6a', SLATE, RED, RED, '#5b7a94', '#e2bd6c', [], { legs: '#4a5a72' }), d('fels', PINE, SLATE, SUN, SUN, '#a8402a', '#e2bd6c', [], { legs: '#4a5a72' }), d('zebra', '#b5432a', SLATE, CREAM, CREAM, PINE, '#e2bd6c', [['line', CREAM, 0.36, 0.04]], { legs: '#6a5a40' }), d('giftig', SUN, SLATE, COAL, COAL, COAL, '#e2bd6c', [['checks', COAL, 0.5, 1]], { legs: '#6a5a40' })],
  frosch: [d('laub', LEAF, '#dfe0a0', WINE, SUN, NAVY, GOLD, [], { legs: CREAM, capecol: RED }), d('pfeilgift', '#2f5f9e', SUN, INK, SUN, COAL, GOLD, [['dots', INK, 0.045]], { legs: SUN, capecol: SUN }), d('erdbeer', RED, CREAM, NAVY, CREAM, NAVY, GOLD, [], { legs: CREAM, capecol: NAVY }), d('sumpf', '#7f7a3c', '#d8c88a', PINE, '#b89a4a', PINE, GOLD, [['dots', '#5a5628', 0.05]], { legs: '#8a6a44', capecol: PLUM })],
  ninja: [d('klassik', '#211d1e', '#5a1d18', GOLD, GOLD, '#2c2a2e', '#2c2a2e', [], { legs: '#2c2a2e', two: RED }), d('drache', '#8f2417', '#2a1512', GOLD, GOLD, '#3a1a16', '#3a1a16', [['scales', '#b9502c']], { legs: '#3a1a16', two: GOLD }), d('kirsche', CREAM, WINE, RED, ROSE, '#4a3a4e', '#4a3a4e', [['blossoms', ROSE, RED]], { legs: '#4a3a4e', two: ROSE }), d('nacht', '#1d3350', '#12203a', CREAM, CREAM, '#1d3350', '#1d3350', [['wave', '#3f6f92', CREAM]], { legs: '#1d3350', two: CREAM })],
  hexe: [d('klassik', '#d9a94e', BROWN, ORANGE, ORANGE, COAL, COAL, [], { cat: COAL, coat: COAL, legs: ORANGE, boots: INK, gloves: SKIN, stripe: ORANGE, two: '#c9c3b4' }), d('kraut', LEAF, '#8a5a34', SUN, SUN, PINE, PINE, [], { cat: '#d07a34', coat: PINE, legs: '#8a7a58', boots: BROWN, gloves: SKIN, stripe: SUN, two: '#b5532e' }), d('walpurgis', '#8a5a34', COAL, GOLD, MINT, RED, WINE, [], { cat: CREAM, coat: WINE, legs: CREAM, boots: COAL, gloves: SKIN, stripe: GOLD, two: COAL }), d('mond', SKY, NAVY, SUN, CREAM, NAVY, NAVY, [], { cat: SLATE, coat: NAVY, legs: SUN, boots: COAL, gloves: '#a9c77a', skin: '#a9c77a', stripe: SUN, two: CREAM })],
  einhorn: [d('klassik', '#fdf6e4', SKY, GOLD, RED, NAVY, CREAM, [], { d: RED, mane: [RED, SUN, LEAF, SKY], hoof: GOLD, nose: ROSE, legs: '#8a5a34', two: '#7a4a2a' }), d('apfel', '#b9bdb8', RED, GOLD, PINE, WINE, CREAM, [['dots', '#dfe2da', 0.045]], { d: PINE, mane: [COAL, SLATE, COAL, SLATE], hoof: COAL, nose: '#8d918f', legs: '#5a5040', two: '#b5683a' }), d('karussell', ROSE, CREAM, WINE, CREAM, WINE, SUN, [['blossoms', CREAM, RED]], { d: WINE, mane: [CREAM, '#ecd9a0', CREAM, '#ecd9a0'], hoof: WINE, nose: CREAM, legs: CREAM, two: '#4a2c1a', wall: WINE }), d('nacht', NAVY, WINE, SUN, SUN, '#c9d3d6', SKY, [['stars', SUN]], { d: COAL, mane: [CREAM, SKY, CREAM, SKY], hoof: SUN, nose: SKY, legs: '#4c5a60', two: SUN, wall: NAVY })],
  super: [d('klassik', RED, NAVY, GOLD, SUN, NAVY, RED, [], { legs: NAVY, boots: RED, capecol: RED, two: GOLD }), d('galaxie', NAVY, PLUM, SUN, SUN, PLUM, NAVY, [['stars', CREAM]], { legs: PLUM, boots: SUN, capecol: SUN, two: SUN }), d('titan', '#d3d6cf', ORANGE, COAL, ORANGE, COAL, ORANGE, [], { legs: COAL, boots: ORANGE, capecol: ORANGE, two: CREAM }), d('gold', GOLD, COAL, CREAM, COAL, COAL, GOLD, [], { legs: COAL, boots: GOLD, capecol: '#3a2a2a', two: GOLD })],
  magnet: [d('klassik', RED, STEEL, SUN, STEEL, '#efe8d6', '#e6e2d6', [], { coat: '#efe8d6', legs: '#5a5a58' }), d('blau', NAVY, STEEL, SUN, SUN, '#efe8d6', '#cfcac0', [], { coat: '#efe8d6', legs: BROWN }), d('strom', PINE, GOLD, ORANGE, GOLD, '#d9b88a', '#8a4a24', [['line', GOLD, 0.34, 0.03]], { coat: '#d9b88a', legs: PINE }), d('warnung', SUN, COAL, RED, COAL, '#efe8d6', '#4a4440', [['stripes', COAL, 7, 0.06]], { coat: '#efe8d6', legs: COAL })],
  rakete: [d('klassik', '#d3d6cf', RED, GOLD, RED, RED, CREAM, [], { legs: RED, two: GOLD }), d('comic', RED, SUN, CREAM, SUN, NAVY, SUN, [], { legs: NAVY, two: SUN }), d('ufo', MINT, PINE, CREAM, CREAM, ORANGE, CREAM, [], { legs: ORANGE, two: PINE }), d('komet', NAVY, ORANGE, CREAM, ORANGE, SUN, ORANGE, [['stars', CREAM]], { legs: SUN, two: ORANGE })],
};
const PALE = d('gegner', '#e9e4d4', '#cfc9b8', '#cfc9b8', '#cfc9b8', '#e9e4d4', '#e9e4d4', [], { legs: '#d9d3c2', boots: '#cfc9b8', gloves: '#cfc9b8', skin: '#e9e4d4', coat: '#e9e4d4', capecol: '#e9e4d4', two: '#cfc9b8', neckerchief: '#cfc9b8', plate: '#e9e4d4', d: '#cfc9b8', mane: ['#cfc9b8', '#d9d3c2', '#cfc9b8', '#d9d3c2'], hoof: '#cfc9b8', nose: '#d9d3c2', horn: '#d9d3c2', wing: '#d9d3c2', fin: '#d9d3c2', sad: '#cfc9b8', eye: '#cfc9b8', beard: '#cfc9b8', hair: '#cfc9b8', tongue: '#cfc9b8', lamp: '#d9d3c2', gem: '#cfc9b8', wall: '#e9e4d4', cat: '#cfc9b8', stripe: '#cfc9b8' }); // the ghost to race against
export const lookOf = (bike, id) => { if (id === 'gegner') return PALE; const all = LOOKS[bike] || LOOKS.flitzer; return all.find(q => q.id === id) || all[0]; };
