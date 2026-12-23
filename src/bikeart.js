// Draws the vehicles. Local bike coordinates in metres, y up, origin at the frame's centre.
import { bikeById } from './bikes.js';

const TAU = Math.PI * 2;

export function shade(hex, k) { // k < 0 darker, k > 0 lighter
  const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k);
  const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * a));
  return `rgb(${c.join()})`;
}

const P = d => new Path2D(d);
// body shells, one per vehicle, plus the seat and what sticks out
const BODY = {
  flitzer: { shell: 'M-.62 .3 L-.2 .22 L.05 .34 Q.3 .44 .52 .3 L.5 .08 L.2 -.16 L-.22 -.18 L-.4 .1 Z', seat: 'M-.66 .33 Q-.4 .36 -.06 .28 L-.1 .2 L-.6 .26 Z' },
  retro: { shell: 'M-.6 .2 Q-.5 .3 -.1 .22 Q.05 .46 .36 .4 Q.56 .34 .5 .16 Q.3 .02 .24 -.14 L-.24 -.16 Q-.3 .1 -.6 .1 Z', seat: 'M-.62 .3 Q-.36 .4 -.08 .3 Q-.1 .2 -.34 .2 Q-.56 .2 -.62 .3 Z' },
  akrobat: { shell: 'M-.36 .16 L.36 .34 L.44 .24 L.1 -.1 L-.08 -.12 Z', seat: 'M-.46 .26 L-.18 .24 L-.2 .17 L-.44 .18 Z' },
  krebs: { shell: 'M-.6 .16 Q-.52 .42 0 .4 Q.52 .42 .6 .16 Q.44 -.06 .24 -.18 L-.24 -.18 Q-.44 -.06 -.6 .16 Z', seat: 'M-.3 .42 Q0 .34 .22 .42 L.18 .34 L-.26 .34 Z' },
  brocken: { shell: 'M-.7 .34 L-.24 .3 L0 .46 L.56 .42 L.66 .2 L.36 -.12 L-.36 -.14 L-.56 .12 Z', seat: 'M-.7 .4 Q-.4 .44 -.1 .34 L-.16 .26 L-.68 .32 Z' },
  ninja: { shell: 'M-.78 .46 L-.24 .2 L.04 .4 L.46 .42 L.74 .14 L.42 -.02 L.28 -.22 L-.22 -.2 L-.36 .06 Z', seat: 'M-.72 .47 L-.2 .25 L-.12 .32 L-.4 .4 Z' },
  super: { shell: 'M-.84 .42 L-.3 .22 L.02 .4 Q.4 .56 .78 .2 Q.86 .06 .6 .02 Q.5 -.24 .22 -.26 L-.3 -.24 Q-.4 .1 -.84 .32 Z', seat: 'M-.8 .44 L-.24 .24 L-.14 .32 L-.44 .42 Z' },
  blitz: { shell: 'M-.86 .36 L-.34 .22 L-.02 .38 Q.36 .5 .72 .22 L.84 .06 L.5 .04 L.36 -.22 L-.26 -.22 L-.38 .06 Z', seat: 'M-.8 .39 L-.28 .24 L-.16 .32 L-.44 .4 Z' },
  libelle: { shell: 'M-1.16 .1 L-.36 .06 Q-.24 .28 .06 .32 Q.4 .42 .58 .26 Q.62 .06 .4 0 L.22 -.16 L-.22 -.18 L-.36 -.02 L-1.16 .02 Z', seat: 'M-.5 .28 Q-.3 .32 -.06 .3 L-.1 .22 L-.46 .2 Z' },
  geist: { shell: 'M-.9 .1 Q-.76 .2 -.62 .06 Q-.5 .36 -.1 .28 Q.06 .5 .4 .42 Q.62 .34 .52 .08 Q.4 -.16 .22 -.16 L-.3 -.18 Q-.4 .02 -.58 -.08 Q-.72 .02 -.9 .1 Z', seat: 'M-.5 .33 Q-.3 .36 -.1 .29 L-.14 .22 L-.46 .26 Z' },
};
const cache = {};
const shapes = id => cache[id] || (cache[id] = { shell: P(BODY[id].shell), seat: P(BODY[id].seat) });
const FLAME = P('M.7 .5 L.7 -.3 Q.3 -.3 .1 -.12 Q.24 -.1 .3 -.02 Q0 -.04 -.3 .1 Q0 .1 .1 .16 Q-.12 .16 -.4 .34 Q0 .26 .2 .5 Z');

const low4 = id => id === 'super' || id === 'blitz';
function wheel(c, spec, x, y, a, rim, tyre = '#1f2126') {
  const r = spec.r, fat = spec.id === 'brocken' ? 0.17 : low4(spec.id) ? 0.12 : 0.09;
  c.save(); c.translate(x, y); c.rotate(a);
  if (spec.id === 'brocken') { // knobbly tyre
    c.fillStyle = tyre; c.beginPath();
    for (let i = 0; i < 14; i++) { const t = i / 14 * TAU; c.moveTo(0, 0); c.arc(0, 0, r + 0.02, t, t + 0.26); }
    c.fill();
  }
  c.strokeStyle = tyre; c.lineWidth = fat; c.beginPath(); c.arc(0, 0, r - fat / 2, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.02; c.beginPath(); c.arc(0, 0, r - fat * 0.45, 0, TAU); c.stroke();
  c.strokeStyle = rim; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, r - fat - 0.01, 0, TAU); c.stroke();
  const n = { retro: 8, akrobat: 6, super: 3, ninja: 3, blitz: 3, krebs: 5 }[spec.id] || 5;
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
function stamp(c, key, res, [x0, y0, x1, y1], paint) {
  let p = kept.get(key);
  if (!p) {
    const cv = document.createElement('canvas'), k = cv.getContext('2d'); cv.width = Math.ceil((x1 - x0) * res); cv.height = Math.ceil((y1 - y0) * res);
    k.setTransform(res, 0, 0, -res, -x0 * res, y1 * res); paint(k); p = cv; if (kept.size > 40) kept.delete(kept.keys().next().value); kept.set(key, p);
  }
  c.save(); c.scale(1, -1); c.drawImage(p, x0, -y1, p.width / res, p.height / res); c.restore();
}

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

export function helmet(c, col, visor = '#1b2a3a') {
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 0.21, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(0.02, -0.2); c.lineTo(0.2, -0.18); c.quadraticCurveTo(0.25, -0.1, 0.2, -0.02); c.lineTo(0.05, -0.05); c.fill();
  c.fillStyle = visor; c.beginPath(); c.moveTo(0.05, 0.09); c.quadraticCurveTo(0.2, 0.1, 0.215, 0.0); c.quadraticCurveTo(0.21, -0.07, 0.16, -0.08); c.lineTo(0.05, -0.04); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-0.05, 0.11, 0.07, 0.035, 0.5, 0, TAU); c.fill();
}

function decorate(c, spec, sh, [col, , pattern], number) {
  c.save(); c.clip(sh.shell);
  const accent = col === '#f4f1ea' || col === '#ffc51f' ? '#23262e' : '#f4f1ea';
  if (pattern === 'streifen') { c.strokeStyle = accent; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.9, 0.2); c.lineTo(-0.2, 0.08); c.lineTo(0.9, 0.22); c.stroke(); c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.9, 0.12); c.lineTo(-0.2, 0); c.lineTo(0.9, 0.14); c.stroke(); }
  if (pattern === 'flammen') { c.fillStyle = col === '#ffc51f' || col === '#f26a2e' ? '#e5322d' : '#ffc51f'; c.fill(FLAME); c.save(); c.translate(0.26, 0.02); c.scale(0.7, 0.7); c.fillStyle = '#f26a2e'; if (col !== '#f26a2e') c.fill(FLAME); c.restore(); }
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(-1, -0.4); c.lineTo(1, -0.4); c.lineTo(1, -0.02); c.quadraticCurveTo(0, 0.02, -1, 0.12); c.fill(); // underside in shadow
  c.restore();
  if (pattern === 'nummer') {
    c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(0.24, 0.17, 0.15, 0, TAU); c.fill();
    c.save(); c.translate(0.24, 0.17); c.scale(0.01, -0.01); c.fillStyle = '#23262e'; c.font = '20px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(number ?? 7), 0, 1); c.restore();
  }
}

// pose: { x, y, a, rear:{x,y,a}, front:{x,y,a} } in world metres; ctx already scaled to metres, y up
// res: pixels per metre for the kept pictures; without it every shape is painted (menus, icons)
export function drawBike(c, pose, { bike, paint, number = 7, rider = true, night = false, res = 0 }) {
  const spec = bikeById(bike), sh = shapes(spec.id), [col, rim, , suit] = paint || spec.paint;
  const cos = Math.cos(pose.a), sin = Math.sin(pose.a);
  const local = w => { const dx = w.x - pose.x, dy = w.y - pose.y; return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos, a: w.a - pose.a }; };
  const rear = local(pose.rear), front = local(pose.front), metal = '#c9ccd3', dark = '#33363f';
  c.save(); c.translate(pose.x, pose.y); c.rotate(pose.a);
  const ghost = spec.id === 'geist', alpha = c.globalAlpha;
  if (ghost) c.globalAlpha = alpha * 0.78;

  const lights = c => { // headlight cone
    const g = c.createLinearGradient(0.5, 0.2, 5.5, -0.4);
    g.addColorStop(0, 'rgba(255,244,190,.42)'); g.addColorStop(1, 'rgba(255,244,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0.5, 0.28); c.lineTo(5.6, 0.9); c.lineTo(5.6, -1.7); c.lineTo(0.5, 0.16); c.fill();
  };
  if (night) res ? stamp(c, 'light' + res, res, [0.4, -1.8, 5.7, 1], lights) : lights(c);
  // far leg and arm
  const hip = { x: -0.24, y: 0.42 }, neck = { x: 0.02, y: 0.78 }, low = ['super', 'ninja', 'blitz'].includes(spec.id);
  const bar = low ? { x: 0.44, y: 0.46 } : spec.id === 'retro' ? { x: 0.36, y: 0.62 } : { x: 0.4, y: 0.58 };
  if (rider) { limb(c, bend(hip.x, hip.y, 0.06, -0.14, 0.34, 0.34, 1), 0.13, shade(suit, -0.45)); }

  // swing arm and fork
  limb(c, [-0.1, -0.08, rear.x, rear.y], 0.08, dark);
  if (spec.id === 'krebs') limb(c, [-0.44, 0.34, rear.x, rear.y], 0.07, metal);
  limb(c, [0.36, 0.42, front.x, front.y], spec.id === 'brocken' ? 0.11 : 0.075, metal);
  limb(c, [bar.x - 0.06, bar.y + 0.03, 0.44, 0.3], 0.05, dark);
  const tyre = ghost ? '#8fa9bd' : undefined, R = spec.r + 0.04;
  for (const w of [rear, front]) {
    if (!res) { wheel(c, spec, w.x, w.y, w.a, rim, tyre); continue; }
    c.save(); c.translate(w.x, w.y); c.rotate(w.a); stamp(c, `wheel ${spec.id} ${rim} ${res}`, res, [-R, -R, R, R], k => wheel(k, spec, 0, 0, 0, rim, tyre)); c.restore();
  }

  // mudguards
  if (spec.id !== 'akrobat') {
    const guard = (w, from, to) => { c.strokeStyle = col; c.lineWidth = 0.06; c.lineCap = 'round'; c.beginPath(); c.arc(w.x, w.y, spec.r + 0.055, from, to); c.stroke(); };
    if (spec.id === 'retro') { guard(front, 0.5, 2.7); guard(rear, 0.6, 3.1); } else guard(front, 0.9, 2.2);
  }
  const frame = c => {
  // engine and exhaust
  c.fillStyle = dark; c.beginPath(); c.roundRect(-0.22, -0.26, 0.42, 0.28, 0.06); c.fill();
  c.fillStyle = metal; c.beginPath(); c.arc(0.02, -0.12, 0.095, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.02; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-0.18, -0.02 + i * 0.045 - 0.06); c.lineTo(0.16, -0.02 + i * 0.045 - 0.06); c.stroke(); }
  limb(c, low ? [-0.1, -0.2, -0.42, -0.1, -0.82, 0.18] : [-0.1, -0.22, -0.5, -0.2, -0.86, -0.12], 0.08, metal);

  if (spec.id === 'libelle') { // four clear wings
    c.fillStyle = 'rgba(214,244,250,.7)'; c.strokeStyle = 'rgba(40,90,110,.55)'; c.lineWidth = 0.025;
    for (const [a, l] of [[2.45, 1.25], [2.05, 1.1]]) { c.save(); c.translate(-0.12, 0.3); c.rotate(a); c.beginPath(); c.ellipse(l / 2, 0, l / 2, 0.17, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(l * 0.85, 0); c.stroke(); c.restore(); }
  }
  c.fillStyle = col; c.fill(sh.shell);
  decorate(c, spec, sh, paint || spec.paint, number);
  c.strokeStyle = shade(col, 0.45); c.lineWidth = 0.025; c.save(); c.clip(sh.shell); c.translate(0, -0.03); c.stroke(sh.shell); c.restore();
  c.fillStyle = '#2a2c33'; c.fill(sh.seat);
  // lamps
  const lamp = (x, y, s) => { c.fillStyle = night ? '#fff3b8' : '#fff8dc'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.strokeStyle = metal; c.lineWidth = 0.025; c.stroke(); };
  if (spec.id === 'retro') lamp(0.52, 0.34, 0.12); else if (spec.id === 'brocken') { lamp(0.6, 0.34, 0.07); lamp(0.5, 0.5, 0.06); } else if (spec.id !== 'akrobat') lamp(low ? 0.68 : 0.54, low ? 0.17 : 0.26, 0.06);
  if (spec.id === 'krebs') { // two eyes on stalks, one looks back
    lamp(-0.54, 0.26, 0.06);
    for (const [x, d] of [[-0.34, -1], [0.34, 1]]) { limb(c, [x, 0.36, x + d * 0.06, 0.58], 0.035, col); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + d * 0.06, 0.62, 0.075, 0, TAU); c.fill(); c.fillStyle = '#1b1d22'; c.beginPath(); c.arc(x + d * 0.09, 0.62, 0.035, 0, TAU); c.fill(); }
  } else { c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(low ? -0.76 : -0.6, low ? 0.38 : 0.24, 0.04, 0, TAU); c.fill(); }

  if (rider) {
    const w = 0.03;
    if (spec.id === 'ninja') limb(c, [neck.x - 0.12, neck.y + 0.2, neck.x - 0.34, neck.y + 0.24 + w, neck.x - 0.56, neck.y + 0.16 - w], 0.05, '#e5322d');
    if (ghost) { // a bed sheet with a face
      c.fillStyle = suit; c.beginPath(); c.moveTo(neck.x + 0.2, neck.y + 0.16);
      c.arc(neck.x, neck.y + 0.16, 0.22, 0, Math.PI); c.lineTo(hip.x - 0.3, 0.36 + w);
      c.quadraticCurveTo(hip.x - 0.1, 0.5 - w, hip.x, 0.34 + w); c.quadraticCurveTo(hip.x + 0.12, 0.5, 0.06, 0.36 - w); c.closePath(); c.fill();
      limb(c, [neck.x, neck.y - 0.08, bar.x, bar.y], 0.12, suit);
      c.fillStyle = '#23303b'; for (const x of [0.03, 0.15]) { c.beginPath(); c.ellipse(neck.x + x, neck.y + 0.19, 0.03, 0.05, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.ellipse(neck.x + 0.1, neck.y + 0.08, 0.035, 0.025, 0, 0, TAU); c.fill();
    } else {
      limb(c, bend(hip.x, hip.y, 0.1, -0.12, 0.34, 0.36, 1), 0.14, shade(suit, -0.22)); // leg
      c.fillStyle = '#23262e'; c.beginPath(); c.roundRect(0.02, -0.2, 0.22, 0.1, 0.04); c.fill();
      limb(c, [hip.x, hip.y + 0.02, neck.x - 0.05, neck.y - 0.08], 0.25, suit); // torso
      limb(c, bend(neck.x - 0.03, neck.y - 0.09, bar.x, bar.y, 0.24, 0.26, -1), 0.1, shade(suit, 0.18));
      c.fillStyle = '#23262e'; c.beginPath(); c.arc(bar.x, bar.y, 0.06, 0, TAU); c.fill();
      c.save(); c.translate(neck.x + 0.02, neck.y + 0.15); helmet(c, col === suit ? shade(col, 0.12) : col); c.restore();
    }
  }
  };
  if (res) stamp(c, `frame ${spec.id} ${(paint || spec.paint).join()} ${number} ${rider} ${night} ${res}`, res, [-1.4, -0.45, 1.05, 1.45], frame); else frame(c);
  c.globalAlpha = alpha;
  c.restore();
}

// resting pose for menus
export function restPose(id, x = 0, y = 0, spin = 0) {
  const s = bikeById(id), by = y + s.r - s.ay;
  return { x, y: by, a: 0, rear: { x: x - s.ax, y: by + s.ay, a: spin }, front: { x: x + s.ax, y: by + s.ay, a: spin } };
}
