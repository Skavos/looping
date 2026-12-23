// Draws the vehicles. Local bike coordinates in metres, y up, origin at the frame's centre.
import { bikeById } from './bikes.js';
import { designOf, decorate } from './designs.js';

const TAU = Math.PI * 2;

export function shade(hex, k) { // k < 0 darker, k > 0 lighter
  const n = parseInt(hex.length < 5 ? hex.replace(/[^#]/g, '$&$&').slice(1) : hex.slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k);
  const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * a));
  return `rgb(${c.join()})`;
}

const P = d => new Path2D(d);
// body shells, one per vehicle, plus the seat and what sticks out
const BODY = {
  flitzer: { shell: 'M-.62 .3 L-.2 .22 L.05 .34 Q.3 .44 .52 .3 L.5 .08 L.2 -.16 L-.22 -.18 L-.4 .1 Z', seat: 'M-.66 .33 Q-.4 .36 -.06 .28 L-.1 .2 L-.6 .26 Z' },
  holz: { shell: 'M-.8 .15 L-.82 .35 L.06 .35 L.2 .47 L.6 .5 L.68 .34 L.36 .19 Z', seat: 'M-.6 .42 Q-.3 .47 -.04 .4 L-.04 .34 L-.6 .34 Z' }, // a saw horse on wheels
  retro: { shell: 'M-.6 .2 Q-.5 .3 -.1 .22 Q.05 .46 .36 .4 Q.56 .34 .5 .16 Q.3 .02 .24 -.14 L-.24 -.16 Q-.3 .1 -.6 .1 Z', seat: 'M-.62 .3 Q-.36 .4 -.08 .3 Q-.1 .2 -.34 .2 Q-.56 .2 -.62 .3 Z' },
  akrobat: { shell: 'M-.42 .19 L.4 .4 L.5 .25 L.14 -.15 L-.12 -.17 Z', seat: 'M-.46 .26 L-.18 .24 L-.2 .17 L-.44 .18 Z' },
  krebs: { shell: 'M-.6 .16 Q-.52 .42 0 .4 Q.52 .42 .6 .16 Q.44 -.06 .24 -.18 L-.24 -.18 Q-.44 -.06 -.6 .16 Z', seat: 'M-.3 .42 Q0 .34 .22 .42 L.18 .34 L-.26 .34 Z' },
  brocken: { shell: 'M-.7 .34 L-.24 .3 L0 .46 L.56 .42 L.66 .2 L.36 -.12 L-.36 -.14 L-.56 .12 Z', seat: 'M-.7 .4 Q-.4 .44 -.1 .34 L-.16 .26 L-.68 .32 Z' },
  ninja: { shell: 'M-.78 .46 L-.24 .2 L.04 .4 L.46 .42 L.74 .14 L.42 -.02 L.28 -.22 L-.22 -.2 L-.36 .06 Z', seat: 'M-.72 .47 L-.2 .25 L-.12 .32 L-.4 .4 Z' },
  super: { shell: 'M-.84 .42 L-.3 .22 L.02 .4 Q.4 .56 .78 .2 Q.86 .06 .6 .02 Q.5 -.24 .22 -.26 L-.3 -.24 Q-.4 .1 -.84 .32 Z', seat: 'M-.8 .44 L-.24 .24 L-.14 .32 L-.44 .42 Z' },
  blitz: { shell: 'M-.86 .36 L-.34 .22 L-.02 .38 Q.36 .5 .72 .22 L.84 .06 L.5 .04 L.36 -.22 L-.26 -.22 L-.38 .06 Z', seat: 'M-.8 .39 L-.28 .24 L-.16 .32 L-.44 .4 Z' },
  libelle: { shell: 'M-1.16 .1 L-.36 .06 Q-.24 .28 .06 .32 Q.4 .42 .58 .26 Q.62 .06 .4 0 L.22 -.16 L-.22 -.18 L-.36 -.02 L-1.16 .02 Z', seat: 'M-.5 .28 Q-.3 .32 -.06 .3 L-.1 .22 L-.46 .2 Z' },
  roller: { shell: 'M-.92 -.02 Q-.94 .27 -.5 .28 L-.16 .27 Q-.02 .1 .02 -.16 L.22 -.18 Q.33 .1 .35 .48 L.46 .52 Q.56 .2 .45 -.12 Q.36 -.31 .2 -.31 L-.24 -.31 Q-.34 -.12 -.62 -.08 Q-.84 -.06 -.92 -.02 Z', seat: 'M-.74 .3 Q-.4 .43 -.1 .35 L-.12 .27 L-.72 .27 Z' },
  buggy: { shell: 'M-1 .14 L-.86 .32 L-.5 .36 L-.36 .12 L.2 .1 L.36 .32 L.84 .24 L1.04 .04 L.86 -.08 L.5 -.22 L-.6 -.22 L-.9 -.04 Z', seat: 'M-.6 .56 L-.46 .58 L-.32 .12 L-.5 .12 Z' },
  bmx: { shell: 'M-.17 .17 L.32 .27 L.36 .15 L-.02 -.3 Z', seat: 'M-.34 .3 Q-.2 .34 -.02 .28 L-.04 .23 L-.3 .24 Z' },
  chopper: { shell: 'M-1.02 .02 Q-.86 .2 -.62 .16 Q-.44 .02 -.24 .1 Q-.1 .16 -.04 .28 Q.12 .5 .36 .36 Q.34 .2 .12 .1 L-.08 -.02 L-.4 -.06 Q-.7 .06 -1.02 .02 Z', seat: 'M-.72 .22 Q-.6 .3 -.52 .2 Q-.34 .1 -.16 .18 L-.2 .08 Q-.42 .02 -.6 .12 Z' },
  frosch: { shell: 'M-.7 .1 Q-.62 .38 -.2 .3 Q.02 .34 .16 .43 Q.54 .62 .72 .34 Q.8 .14 .52 .05 Q.34 -.2 .1 -.2 L-.26 -.18 Q-.4 .02 -.7 .1 Z', seat: 'M-.56 .34 Q-.34 .4 -.06 .32 L-.1 .25 L-.52 .26 Z' },
  magnet: { shell: 'M-.42 -.3 L-.42 .06 Q-.42 .43 0 .43 Q.42 .43 .42 .06 L.42 -.3 L.17 -.3 L.17 .04 Q.17 .18 0 .18 Q-.17 .18 -.17 .04 L-.17 -.3 Z', seat: 'M-.74 .42 L-.2 .47 Q-.06 .48 0 .42 L-.34 .33 Z' },
  rakete: { shell: 'M-.74 .28 L-.3 .3 Q.3 .5 .72 .36 Q1.02 .26 1.2 .1 Q.96 -.06 .6 -.1 L-.6 -.12 Q-.68 .1 -.74 .28 Z', seat: 'M-.5 .35 Q-.3 .4 -.06 .37 L-.1 .3 L-.46 .28 Z' },
  feder: { shell: 'M-.7 .12 Q-.74 .34 -.46 .33 L-.12 .26 Q.04 .44 .4 .42 Q.74 .38 .72 .12 Q.7 -.08 .44 -.06 L.2 -.14 L-.22 -.14 L-.44 -.05 Q-.68 -.08 -.7 .12 Z', seat: 'M-.6 .36 Q-.36 .43 -.06 .33 L-.1 .25 L-.56 .29 Z' },
  mond: { shell: 'M-1.12 .12 L-1.02 .24 L-.3 .24 L-.2 .1 L.34 .1 L.5 .26 L.92 .24 L1.1 .1 L1.04 -.08 L-1.04 -.1 Z', seat: 'M-.52 .72 L-.4 .74 L-.3 .3 L.02 .28 L.02 .2 L-.44 .2 Z' },
  geist: { shell: 'M-.9 .1 Q-.76 .2 -.62 .06 Q-.5 .36 -.1 .28 Q.06 .5 .4 .42 Q.62 .34 .52 .08 Q.4 -.16 .22 -.16 L-.3 -.18 Q-.4 .02 -.58 -.08 Q-.72 .02 -.9 .1 Z', seat: 'M-.5 .33 Q-.3 .36 -.1 .29 L-.14 .22 L-.46 .26 Z' },
};
const cache = {};
const shapes = id => cache[id] || (cache[id] = { shell: P(BODY[id].shell), seat: P(BODY[id].seat) });
// where the rider sits: hip, hands, foot, leg lengths (thigh, shin)
const SEAT = { hip: [-0.24, 0.42], bar: [0.4, 0.58], foot: [0.1, -0.12], leg: [0.34, 0.36] }, FAST = { ...SEAT, bar: [0.44, 0.46] };
const FIT = {
  super: FAST, ninja: FAST, blitz: FAST, rakete: { ...FAST, bar: [0.42, 0.52] }, retro: { ...SEAT, bar: [0.36, 0.62] }, frosch: { ...SEAT, bar: [0.24, 0.6] },
  roller: { hip: [-0.26, 0.42], bar: [0.34, 0.66], foot: [0.16, -0.12], leg: [0.35, 0.36] }, buggy: { hip: [-0.36, 0.08], bar: [0.2, 0.32] },
  bmx: { hip: [-0.2, 0.46], bar: [0.3, 0.62], foot: [-0.02, -0.26], leg: [0.4, 0.4] }, mond: { hip: [-0.24, 0.32], bar: [0.26, 0.48], foot: [0.36, 0.13], leg: [0.32, 0.32] }, chopper: { hip: [-0.46, 0.26], bar: [0.24, 0.72], foot: [0.46, -0.14], leg: [0.5, 0.5] },
};
const SPOKES = { retro: 8, akrobat: 6, super: 3, ninja: 3, blitz: 3, chopper: 14, bmx: 12, magnet: 3, roller: 4, frosch: 4, feder: 4, mond: 16 };

function wheel(c, spec, x, y, a, rim, tyre = '#1f2126') {
  const r = spec.r, fat = { brocken: 0.17, buggy: 0.15, mond: 0.1, super: 0.12, blitz: 0.12, rakete: 0.12, roller: 0.08, bmx: 0.05 }[spec.id] || 0.09;
  c.save(); c.translate(x, y); c.rotate(a);
  if (spec.id === 'brocken' || spec.id === 'buggy') { // knobbly tyre
    c.fillStyle = tyre; c.beginPath();
    for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; c.moveTo(0, 0); c.arc(0, 0, r + 0.02, t, t + 0.26); }
    c.fill();
  }
  if (spec.id === 'holz') { // a disc of three planks with an iron band
    c.fillStyle = rim; c.beginPath(); c.arc(0, 0, r - 0.02, 0, TAU); c.fill(); c.strokeStyle = shade(rim, -0.42); c.lineWidth = 0.022; c.beginPath(); for (const y of [-0.11, 0.11]) { const x = Math.sqrt((r - 0.04) ** 2 - y * y); c.moveTo(-x, y); c.lineTo(x, y); } c.stroke();
    c.strokeStyle = shade(rim, -0.24); c.lineWidth = 0.085; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-0.03, 0.03 - r * 0.8); c.lineTo(-0.03, r * 0.8 - 0.03); c.stroke(); c.strokeStyle = '#3a3d45'; c.lineWidth = 0.055; c.beginPath(); c.arc(0, 0, r - 0.028, 0, TAU); c.stroke();
    c.fillStyle = '#3a3d45'; c.beginPath(); c.arc(0, 0, 0.07, 0, TAU); c.fill(); c.fillStyle = '#c9ccd3'; c.beginPath(); c.arc(0, 0, 0.03, 0, TAU); c.fill(); c.restore(); return;
  }
  if (spec.id === 'mond') tyre = '#80868f'; // woven from wire, no rubber on the moon
  c.strokeStyle = tyre; c.lineWidth = fat; c.beginPath(); c.arc(0, 0, r - fat / 2, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.02; c.beginPath(); c.arc(0, 0, r - fat * 0.45, 0, TAU); c.stroke();
  if (spec.id === 'mond') { c.strokeStyle = '#3f444d'; c.lineWidth = 0.022; c.beginPath(); for (let i = 0; i < 18; i++) { const t = i / 18 * TAU; c.moveTo(Math.cos(t) * (r - fat), Math.sin(t) * (r - fat)); c.lineTo(Math.cos(t + 0.17) * r, Math.sin(t + 0.17) * r); } c.stroke(); }
  if (spec.id === 'rakete') { c.fillStyle = shade(rim, -0.35); c.beginPath(); c.arc(0, 0, r - fat, 0, TAU); c.fill(); }
  c.strokeStyle = rim; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, r - fat - 0.01, 0, TAU); c.stroke();
  const n = SPOKES[spec.id] || 5;
  c.lineWidth = n > 6 ? 0.022 : n === 3 ? 0.08 : 0.045; c.beginPath();
  for (let i = 0; i < n; i++) { const t = i / n * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(t) * (r - fat), Math.sin(t) * (r - fat)); }
  c.stroke();
  c.fillStyle = rim; c.beginPath(); c.arc(0, 0, 0.075, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 0, 0.03, 0, TAU); c.fill();
  c.restore();
}

// Finished pictures, drawn once and then only copied: riding must not paint a hundred shapes per frame.
const kept = new Map();
export const forget = () => kept.clear();
const EDGE = 0.034; // a thin contour, so that the vehicle stands out in every world
export function contour(cv, res, col) { // the same picture with a line of this colour all around it
  const flat = document.createElement('canvas'), out = document.createElement('canvas'), k = flat.getContext('2d'), o = out.getContext('2d'); flat.width = out.width = cv.width; flat.height = out.height = cv.height;
  k.drawImage(cv, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 16; i++) o.drawImage(flat, Math.cos(i / 16 * TAU) * EDGE * res, Math.sin(i / 16 * TAU) * EDGE * res); o.drawImage(cv, 0, 0); return out;
}
export function stamp(c, key, res, [x0, y0, x1, y1], paint, edge) {
  let p = kept.get(key);
  if (!p) {
    const cv = document.createElement('canvas'), k = cv.getContext('2d'); cv.width = Math.ceil((x1 - x0) * res); cv.height = Math.ceil((y1 - y0) * res);
    k.setTransform(res, 0, 0, -res, -x0 * res, y1 * res); paint(k); p = edge ? contour(cv, res, edge) : cv; if (kept.size > 240) kept.delete(kept.keys().next().value); kept.set(key, p);
  }
  c.save(); c.scale(1, -1); c.drawImage(p, x0, -y1, p.width / res, p.height / res); c.restore();
}

// a coil spring with the rod inside, from the frame to the axle
function coil(c, res, x, y, u, w, col) {
  if (res) return along(c, `coil ${col} ${res}`, res, x, y, u, w, 0.22, k => coil(k, 0, 0, 0, LONG, 0, col));
  const l = Math.hypot(u - x, w - y) || 0.01, dx = (u - x) / l, dy = (w - y) / l, n = 8;
  limb(c, [x, y, u, w], 0.06, '#33363f'); c.lineJoin = c.lineCap = 'round';
  for (const [k, a] of [[0.1, '#23262e'], [0.055, col]]) { c.strokeStyle = a; c.lineWidth = k; c.beginPath(); for (let i = 0; i <= n; i++) { const t = l * (0.08 + 0.8 * i / n), s = i % 2 ? 0.14 : -0.14; c.lineTo(x + dx * t - dy * s, y + dy * t + dx * s); } c.stroke(); }
}

const LONG = 0.6; // a picture of a straight part, stretched to where the wheel just is
function along(c, key, res, x, y, u, w, wide, paint) { c.save(); c.translate(x, y); c.rotate(Math.atan2(w - y, u - x)); c.scale(Math.hypot(u - x, w - y) / LONG, 1); stamp(c, key, res, [-wide, -wide, LONG + wide, wide], paint); c.restore(); }

function limb(c, pts, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
}

// two-bone reach from (x,y) to (u,v); side picks which way the joint bends
function bend(x, y, u, v, l1, l2, side) {
  const dx = u - x, dy = v - y, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.001) || 0.001;
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), t = Math.atan2(dy, dx) + a * side;
  return [x, y, x + Math.cos(t) * l1, y + Math.sin(t) * l1, x + dx * (d / Math.hypot(dx, dy)), y + dy * (d / Math.hypot(dx, dy))];
}

const dark = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) + (n >> 8 & 255) * 2 + (n & 255) < 260; };
export function helmet(c, col, visor = col[0] === '#' && dark(col) ? '#9cc3d6' : '#1b2a3a') {
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 0.21, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(0.02, -0.2); c.lineTo(0.2, -0.18); c.quadraticCurveTo(0.25, -0.1, 0.2, -0.02); c.lineTo(0.05, -0.05); c.fill();
  c.fillStyle = visor; c.beginPath(); c.moveTo(0.05, 0.09); c.quadraticCurveTo(0.2, 0.1, 0.215, 0.0); c.quadraticCurveTo(0.21, -0.07, 0.16, -0.08); c.lineTo(0.05, -0.04); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-0.05, 0.11, 0.07, 0.035, 0.5, 0, TAU); c.fill();
}

function space(c, col) { // round glass with a golden shine
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 0.24, 0, TAU); c.fill();
  c.fillStyle = '#8a5a12'; c.beginPath(); c.ellipse(0.08, 0.01, 0.155, 0.16, 0, 0, TAU); c.fill();
  c.fillStyle = '#f2b632'; c.beginPath(); c.ellipse(0.095, 0.015, 0.13, 0.135, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(0.06, 0.075, 0.05, 0.025, 0.6, 0, TAU); c.fill();
}

// pose: { x, y, a, rear:{x,y,a}, front:{x,y,a} } in world metres; ctx already scaled to metres, y up
// res: pixels per metre for the kept pictures; without it every shape is painted (menus, icons)
export function drawBike(c, pose, { bike, design, rider = true, night = false, res = 0, edge = '' }) {
  const spec = bikeById(bike), id = spec.id, sh = shapes(id), look = designOf(id, design), { rim, suit } = look, col = Array.isArray(look.body) ? look.body[1] : look.body;
  const cos = Math.cos(pose.a), sin = Math.sin(pose.a), is = (...all) => all.includes(id);
  const local = w => { const dx = w.x - pose.x, dy = w.y - pose.y; return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos, a: w.a - pose.a }; };
  const rear = local(pose.rear), front = local(pose.front), metal = '#c9ccd3', dark = '#33363f';
  c.save(); c.translate(pose.x, pose.y); c.rotate(pose.a);
  const ghost = id === 'geist', alpha = c.globalAlpha;
  if (ghost) c.globalAlpha = alpha * 0.78;

  const lights = c => { // headlight cone
    const g = c.createLinearGradient(0.5, 0.2, 5.5, -0.4);
    g.addColorStop(0, 'rgba(255,244,190,.42)'); g.addColorStop(1, 'rgba(255,244,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0.5, 0.28); c.lineTo(5.6, 0.9); c.lineTo(5.6, -1.7); c.lineTo(0.5, 0.16); c.fill();
  };
  if (night) res ? stamp(c, 'light' + res, res, [0.4, -1.8, 5.7, 1], lights) : lights(c);
  const { hip, bar, foot, leg } = FIT[id] || SEAT, neck = [spec.head[0], spec.head[1] - 0.15], low = is('super', 'ninja', 'blitz', 'rakete'), sits = is('buggy');
  const axles = [rear, front], stiff = !spec.hz && Math.hypot(rear.x + spec.ax, rear.y - spec.ay) < 0.05 && Math.hypot(front.x - spec.ax, front.y - spec.ay) < 0.05; // the wheels sit where they belong
  const under = (c, limb) => {
    const [rear, front] = stiff ? [{ x: -spec.ax, y: spec.ay }, { x: spec.ax, y: spec.ay }] : axles;
    if (rider && !sits) limb(c, bend(...hip, foot[0] - 0.04, foot[1] - 0.02, leg[0], leg[1], 1), 0.13, shade(suit, -0.45)); // far leg

    // swing arm and fork
    if (id === 'mond') for (const [w, s] of [[rear, -1], [front, 1]]) limb(c, [s * 0.5, 0, w.x, w.y], 0.08, metal);
    else if (id === 'bmx') limb(c, [-0.17, 0.17, rear.x, rear.y, -0.02, -0.3], 0.05, col); else if (id === 'holz') { limb(c, [-0.5, -0.05, 0.5, -0.05], 0.07, shade(col, -0.34)); for (const [w, x] of [[rear, -0.36], [front, 0.4]]) { limb(c, [x, 0.24, w.x, w.y], 0.13, shade(col, -0.2)); limb(c, [x, 0.24, w.x, w.y], 0.075, col); } } else if (id !== 'feder') limb(c, [-0.1, -0.08, rear.x, rear.y], 0.08, dark);
    if (is('krebs', 'magnet')) limb(c, [-0.36, 0.3, rear.x, rear.y], 0.07, metal);
    if (id === 'chopper') limb(c, [0.26, 0.5, front.x, front.y], 0.06, metal); else if (!is('feder', 'mond', 'holz')) limb(c, [0.36, id === 'bmx' ? 0.2 : 0.42, front.x, front.y], is('brocken', 'buggy') ? 0.11 : id === 'bmx' ? 0.055 : 0.075, id === 'bmx' ? col : metal);
    if (is('chopper', 'bmx')) limb(c, [id === 'bmx' ? 0.34 : 0.28, id === 'bmx' ? 0.26 : 0.46, bar[0] + 0.02, bar[1] - 0.02], 0.04, metal); else if (!sits) limb(c, [bar[0] - 0.06, bar[1] + 0.03, id === 'mond' ? 0.36 : 0.44, id === 'mond' ? 0.16 : 0.3], 0.05, dark);
  };
  if (!res) under(c, limb); else if (stiff) stamp(c, `under ${id} ${look.id} ${rider} ${res}`, res, [-1.25, -0.9, 1.25, 1.2], c => under(c, limb));
  else under(c, (c, p, w, col) => { for (let i = 0; i < p.length - 2; i += 2) along(c, `limb ${w} ${col} ${res}`, res, p[i], p[i + 1], p[i + 2], p[i + 3], w, k => limb(k, [0, 0, LONG, 0], w, col)); });
  const tyre = ghost ? shade(rim, -0.28) : undefined, R = spec.r + 0.07;
  for (const w of [rear, front]) {
    if (!res) { wheel(c, spec, w.x, w.y, w.a, rim, tyre); continue; }
    c.save(); c.translate(w.x, w.y); c.rotate(w.a); stamp(c, `wheel ${id} ${rim} ${res} ${edge}`, res, [-R, -R, R, R], k => { if (edge) { k.fillStyle = edge; k.beginPath(); k.arc(0, 0, spec.r + EDGE * 0.9, 0, TAU); k.arc(0, 0, spec.r - 0.03, 0, TAU, true); k.fill(); } wheel(k, spec, 0, 0, 0, rim, tyre); }); c.restore();
  }

  if (id === 'feder') for (const [w, s] of [[rear, -0.52], [front, 0.52]]) coil(c, res, s, 0.04, w.x, w.y, '#eef1f5');

  // mudguards
  const guard = (w, from, to, wide = 0.06, tint = col, out = 0.055, cap = 'round') => {
    const go = c => { c.strokeStyle = tint; c.lineWidth = wide; c.lineCap = cap; c.beginPath(); c.arc(0, 0, spec.r + out, from, to); c.stroke(); }, R = spec.r + out + wide; c.save(); c.translate(w.x, w.y); res ? stamp(c, `guard ${id} ${tint} ${from} ${res}`, res, [-R, -0.1, R, R], go) : go(c); c.restore();
  };
  if (id === 'retro') { guard(front, 0.5, 2.7); guard(rear, 0.6, 3.1); } else if (id === 'roller') guard(front, 0.3, 2.9, 0.1); else if (id === 'chopper') guard(rear, 0.7, 2.9, 0.08); else if (id === 'mond') for (const w of [rear, front]) guard(w, 0.45, 2.7, 0.07, rim, 0.07, 'butt'); else if (!is('holz', 'akrobat', 'bmx', 'buggy', 'rakete', 'feder')) guard(front, 0.9, 2.2);

  const frame = c => {
    if (id !== 'bmx') { // engine and exhaust
      if (!is('roller', 'buggy', 'mond')) {
        c.fillStyle = dark; c.beginPath(); c.roundRect(-0.22, -0.26, 0.42, 0.28, 0.06); c.fill();
        c.fillStyle = metal; c.beginPath(); c.arc(0.02, -0.12, 0.095, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.02; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-0.18, -0.02 + i * 0.045 - 0.06); c.lineTo(0.16, -0.02 + i * 0.045 - 0.06); c.stroke(); }
      }
      if (id === 'chopper') { for (const t of [0.45, -0.4]) { c.save(); c.translate(0, -0.06); c.rotate(t); c.fillStyle = metal; c.beginPath(); c.roundRect(-0.07, 0.02, 0.14, 0.24, 0.03); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.016; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.07, 0.07 + i * 0.045); c.lineTo(0.07, 0.07 + i * 0.045); c.stroke(); } c.restore(); } limb(c, [0.28, 0.4, 0.3, -0.24, -0.5, -0.27, -0.94, -0.3], 0.045, dark); limb(c, [0.06, -0.16, -0.3, -0.34, -1.24, -0.32], 0.06, metal); limb(c, [0.0, -0.1, -0.34, -0.25, -1.16, -0.21], 0.06, metal); limb(c, [-0.86, 0.12, -0.98, 0.62], 0.035, metal); }
      else if (id === 'buggy') { c.fillStyle = dark; c.beginPath(); c.roundRect(-0.98, 0.18, 0.4, 0.26, 0.05); c.fill(); for (let i = 0; i < 3; i++) limb(c, [-0.9 + i * 0.11, 0.42, -0.98 + i * 0.11, 0.62], 0.05, metal); }
      else if (id === 'mond') { // dish, aerial and toolbox
        limb(c, [0.78, 0.2, 0.78, 0.82], 0.035, metal); c.save(); c.translate(0.78, 0.86); c.rotate(-0.5); c.fillStyle = shade('#d9dde3', -0.18); c.beginPath(); c.ellipse(0, 0, 0.09, 0.25, 0, 0, TAU); c.fill(); c.fillStyle = '#eef1f4'; c.beginPath(); c.ellipse(0.035, 0, 0.055, 0.22, 0, 0, TAU); c.fill(); limb(c, [0.03, 0, 0.17, 0], 0.025, dark); c.restore();
        limb(c, [-1, 0.2, -1.08, 0.98], 0.025, metal); c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(-1.08, 1, 0.035, 0, TAU); c.fill(); c.fillStyle = shade(col, -0.35); c.beginPath(); c.roundRect(-0.94, 0.2, 0.36, 0.24, 0.03); c.fill(); c.fillStyle = metal; c.fillRect(-0.94, 0.33, 0.36, 0.03);
      }
      else if (id === 'feder') limb(c, [-0.14, -0.14, -0.3, -0.24, -0.4, -0.16], 0.07, metal);
      else if (id === 'roller') limb(c, [-0.3, -0.24, -0.92, -0.2], 0.08, metal);
      else if (id === 'rakete') { c.fillStyle = metal; c.beginPath(); c.moveTo(-0.7, 0.22); c.lineTo(-0.96, 0.3); c.lineTo(-0.94, -0.12); c.lineTo(-0.66, -0.06); c.fill(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-0.98, -0.12, 0.06, 0.42); for (const q of [[-0.24, 0.28, -0.94, 0.72, -0.7, 0.24], [-0.3, -0.1, -1, -0.4, -0.7, 0]]) { c.fillStyle = q[1] > 0 ? rim : shade(rim, -0.3); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.fill(); } }
      else limb(c, low ? [-0.1, -0.2, -0.42, -0.1, -0.82, 0.18] : [-0.1, -0.22, -0.5, -0.2, -0.86, -0.12], 0.08, metal);
    }
    if (id === 'libelle') { // four clear wings
      c.fillStyle = '#d3eff5'; c.strokeStyle = '#86b9c6'; c.lineWidth = 0.025;
      for (const [a, l] of [[2.45, 1.25], [2.05, 1.1]]) { c.save(); c.translate(-0.12, 0.3); c.rotate(a); c.beginPath(); c.ellipse(l / 2, 0, l / 2, 0.17, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(l * 0.85, 0); c.stroke(); c.restore(); }
    }
    const eye = (x, y, s, look = 0.03) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.fillStyle = '#1b1d22'; c.beginPath(); c.arc(x + look, y, s * 0.48, 0, TAU); c.fill(); };
    if (id === 'frosch') { c.fillStyle = shade(col, -0.12); c.beginPath(); c.arc(0.36, 0.55, 0.12, 0, TAU); c.fill(); eye(0.38, 0.57, 0.085); } // far eye

    // body
    let fill = look.body; if (Array.isArray(fill)) { fill = c.createLinearGradient(0, 0.5, 0.1, -0.24); fill.addColorStop(0, look.body[0]); fill.addColorStop(1, look.body[1]); }
    if (look.glow && !edge) { c.strokeStyle = look.glow; c.lineJoin = 'round'; for (const [w, a] of [[0.24, 0.12], [0.15, 0.2], [0.09, 0.4]]) { c.save(); c.globalAlpha *= a; c.lineWidth = w; c.stroke(sh.shell); c.restore(); } }
    if (id === 'bmx') { c.strokeStyle = fill; c.lineWidth = 0.075; c.lineJoin = 'round'; c.stroke(sh.shell); c.beginPath(); c.moveTo(-0.17, 0.17); c.lineTo(-0.2, 0.26); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.018; c.stroke(sh.shell); c.strokeStyle = metal; c.lineWidth = 0.03; c.beginPath(); c.arc(-0.02, -0.3, 0.09, 0, TAU); c.stroke(); limb(c, [-0.02, -0.3, foot[0] + 0.02, foot[1] - 0.06], 0.035, metal); }
    else {
      c.fillStyle = fill; c.fill(sh.shell);
      c.save(); c.clip(sh.shell); decorate(c, look.decal, 'rgba(0,0,0,.2)');
      if (id === 'magnet') { c.fillStyle = '#dfe3e8'; c.fillRect(-0.5, -0.32, 1, 0.2); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-0.24, -0.32, 0.08, 0.2); c.fillRect(0.34, -0.32, 0.1, 0.2); }
      c.restore();
      c.strokeStyle = look.glow || shade(col, 0.45); c.lineWidth = look.glow ? 0.05 : 0.025; c.save(); c.clip(sh.shell); c.translate(0, look.glow ? 0 : -0.03); c.stroke(sh.shell); c.restore();
    }
    if (id === 'rakete') { c.fillStyle = metal; c.beginPath(); c.arc(0.66, 0.17, 0.1, 0, TAU); c.fill(); c.fillStyle = '#8fd3e8'; c.beginPath(); c.arc(0.66, 0.17, 0.07, 0, TAU); c.fill(); }
    if (id === 'frosch') { limb(c, [-0.24, -0.02, -0.66, 0.22, -0.46, -0.2, -0.26, -0.24], 0.13, shade(col, -0.16)); c.fillStyle = col; c.beginPath(); c.arc(0.54, 0.52, 0.13, 0, TAU); c.fill(); eye(0.56, 0.54, 0.09); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.72, 0.24); c.quadraticCurveTo(0.56, 0.14, 0.36, 0.24); c.stroke(); }
    c.fillStyle = '#2a2c33'; c.fill(sh.seat);
    // lamps
    const lamp = (x, y, s) => { c.fillStyle = night ? '#fff3b8' : '#fff8dc'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.strokeStyle = metal; c.lineWidth = 0.025; c.stroke(); };
    if (id === 'retro') lamp(0.52, 0.34, 0.12); else if (id === 'holz') lamp(0.66, 0.42, 0.085); else if (id === 'chopper') lamp(0.44, 0.42, 0.09); else if (id === 'roller') lamp(0.46, 0.6, 0.085); else if (id === 'brocken') { lamp(0.6, 0.34, 0.07); lamp(0.5, 0.5, 0.06); } else if (sits) lamp(0.9, 0.14, 0.07); else if (id === 'mond') lamp(1.02, 0.15, 0.06); else if (id === 'feder') lamp(0.64, 0.24, 0.07); else if (!is('akrobat', 'bmx', 'frosch', 'rakete')) lamp(low ? 0.68 : 0.54, low ? 0.17 : 0.26, 0.06);
    if (id === 'krebs') { lamp(-0.54, 0.26, 0.06); for (const [x, d] of [[-0.34, -1], [0.34, 1]]) { limb(c, [x, 0.36, x + d * 0.06, 0.58], 0.035, col); eye(x + d * 0.06, 0.62, 0.075); } } // two eyes on stalks
    else if (!is('bmx', 'rakete')) { const [x, y] = { roller: [-0.9, 0.1], buggy: [-0.96, 0.14], chopper: [-1, 0.12], akrobat: [-0.47, 0.23], libelle: [-1.14, 0.06], magnet: [-0.74, 0.41], holz: [-0.8, 0.26], feder: [-0.7, 0.2], mond: [-1.07, 0.1], geist: [-0.5, 0.29] }[id] || (low ? [-0.76, 0.38] : [-0.6, 0.24]); c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(x, y, 0.04, 0, TAU); c.fill(); }

    if (rider) {
      const [hx, hy] = hip, [nx, ny] = neck;
      if (id === 'ninja') limb(c, [nx - 0.12, ny + 0.2, nx - 0.34, ny + 0.27, nx - 0.56, ny + 0.13], 0.05, rim);
      if (ghost) { // a bed sheet with a face
        c.fillStyle = suit; c.beginPath(); c.moveTo(nx + 0.2, ny + 0.16);
        c.arc(nx, ny + 0.16, 0.22, 0, Math.PI); c.lineTo(hx - 0.3, 0.39);
        c.quadraticCurveTo(hx - 0.1, 0.47, hx, 0.37); c.quadraticCurveTo(hx + 0.12, 0.5, 0.06, 0.33); c.closePath(); c.fill();
        limb(c, [nx, ny - 0.08, bar[0], bar[1]], 0.12, suit);
        c.fillStyle = '#23303b'; for (const x of [0.03, 0.15]) { c.beginPath(); c.ellipse(nx + x, ny + 0.19, 0.03, 0.05, 0, 0, TAU); c.fill(); }
        c.beginPath(); c.ellipse(nx + 0.1, ny + 0.08, 0.035, 0.025, 0, 0, TAU); c.fill();
      } else {
        if (!sits) { limb(c, bend(hx, hy, ...foot, ...leg, 1), 0.14, shade(suit, -0.22)); c.fillStyle = '#23262e'; c.beginPath(); c.roundRect(foot[0] - 0.08, foot[1] - 0.08, 0.22, 0.1, 0.04); c.fill(); }
        if (id === 'mond') { c.save(); c.translate(hx, hy); c.rotate(-0.12); c.fillStyle = shade(suit, -0.3); c.beginPath(); c.roundRect(-0.27, 0.05, 0.24, 0.42, 0.06); c.fill(); c.restore(); } // air to breathe
        limb(c, [hx, hy + 0.02, nx - 0.05, ny - 0.08], 0.25, suit); // torso
        limb(c, bend(nx - 0.03, ny - 0.09, ...bar, 0.24, 0.26, -1), 0.1, shade(suit, 0.18));
        c.fillStyle = '#23262e'; c.beginPath(); c.arc(...bar, 0.06, 0, TAU); c.fill();
        c.save(); c.translate(nx + 0.02, ny + 0.15); id === 'mond' ? space(c, look.helmet) : helmet(c, look.helmet); c.restore();
      }
    }
    if (sits) { c.save(); c.clip(BELOW); c.fillStyle = fill; c.fill(sh.shell); c.clip(sh.shell); decorate(c, look.decal, 'rgba(0,0,0,.2)'); c.restore(); limb(c, [-0.62, 0.34, -0.46, 0.86, 0.2, 0.84, 0.5, 0.28], 0.06, shade(col, -0.35)); limb(c, [-0.46, 0.86, -0.1, 0.12], 0.04, shade(col, -0.35)); lamp(0.16, 0.93, 0.055); lamp(0.02, 0.93, 0.055); }
  };
  if (res) stamp(c, `frame ${id} ${look.id} ${rider} ${night} ${res} ${edge}`, res, [-1.55, -0.6, 1.4, 1.55], frame, edge && look.glow || edge); else frame(c);
  c.globalAlpha = alpha;
  c.restore();
}
const BELOW = P('M-2 .12 H2 V-1 H-2 Z'); // the buggy's side hides the rider's legs

// resting pose for menus
export function restPose(id, x = 0, y = 0, spin = 0) {
  const s = bikeById(id), by = y + s.r - s.ay;
  return { x, y: by, a: 0, rear: { x: x - s.ax, y: by + s.ay, a: spin }, front: { x: x + s.ax, y: by + s.ay, a: spin } };
}
