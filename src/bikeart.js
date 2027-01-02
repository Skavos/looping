// Draws the vehicles: tin toys, see tin.js for how they are made and toys.js for what they are. Local coordinates in metres, y up, origin at the frame's centre.
import { bikeById } from './bikes.js';
import { TOYS, lookOf } from './toys.js';
import { INK, WHEELS, HEADS, GOLD, tone, part, rod, stroke, guard, rider as person, farLeg, SKIN } from './tin.js';

import { CREAM } from './gallery.js';
const TAU = Math.PI * 2;
export const shade = (hex, k) => tone(hex, k);
// Finished pictures, drawn once and then only copied: riding must not paint a hundred shapes per frame.
const kept = new Map();
export const forget = () => kept.clear();
const EDGE = 0.013; // a hair of lamplight all around, and a soft dark air behind it: so the vehicle stands out before a bright picture and a dark one
export function contour(cv, res, col, open = 0) { // the same picture with a line of this colour all around it. open: how far from the middle a wheel stays without one, or its spokes would drown in light
  const flat = document.createElement('canvas'), out = document.createElement('canvas'), k = flat.getContext('2d'), o = out.getContext('2d'); flat.width = out.width = cv.width; flat.height = out.height = cv.height;
  k.drawImage(cv, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, cv.width, cv.height);
  o.shadowColor = 'rgba(8,6,4,.5)'; o.shadowBlur = 0.09 * res; o.drawImage(cv, 0, 0); o.shadowColor = 'transparent';
  o.globalAlpha = col === CREAM ? 0.3 : 1; for (let i = 0; i < 16; i++) o.drawImage(flat, Math.cos(i / 16 * TAU) * EDGE * res, Math.sin(i / 16 * TAU) * EDGE * res); o.globalAlpha = 1;
  if (open) { o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(cv.width / 2, cv.height / 2, open * res, 0, TAU); o.fill(); o.globalCompositeOperation = 'source-over'; } o.drawImage(cv, 0, 0); return out;
}
export function stamp(c, key, res, [x0, y0, x1, y1], paint, edge, open) {
  let p = kept.get(key);
  if (!p) {
    const cv = document.createElement('canvas'), k = cv.getContext('2d'); cv.width = Math.ceil((x1 - x0) * res); cv.height = Math.ceil((y1 - y0) * res);
    k.setTransform(res, 0, 0, -res, -x0 * res, y1 * res); paint(k); p = edge ? contour(cv, res, edge, open) : cv; if (kept.size > 240) kept.delete(kept.keys().next().value); kept.set(key, p);
  }
  c.save(); c.scale(1, -1); c.drawImage(p, x0, -y1, p.width / res, p.height / res); c.restore();
}

const LONG = 0.6; // a picture of a straight part, stretched to where the wheel just is
function along(c, key, res, x, y, u, w, wide, paint) { c.save(); c.translate(x, y); c.rotate(Math.atan2(w - y, u - x)); c.scale(Math.hypot(u - x, w - y) / LONG, 1); stamp(c, key, res, [-wide, -wide, LONG + wide, wide], paint); c.restore(); }
function coil(c, res, x, y, u, w, col) { // a spring from the frame to the axle
  if (res) return along(c, `coil ${col} ${res}`, res, x, y, u, w, 0.24, k => coil(k, 0, 0, 0, LONG, 0, col));
  const l = Math.hypot(u - x, w - y) || 0.01, dx = (u - x) / l, dy = (w - y) / l, n = 7, p = new Path2D(); for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), s = Math.cos(t * n * Math.PI) * 0.13; p[i ? 'lineTo' : 'moveTo'](x + dx * l * t - dy * s, y + dy * l * t + dx * s); }
  stroke(c, p, INK, 0.085); stroke(c, p, col, 0.045);
}

// A landing presses the toy down for a moment: frame and rider sink, a wheel that stands on the ground gives way and gets a little flatter there (Sim.sunk). The finished pictures are only moved and squeezed.
const FLAT = 0.4; // how much of it the tyre takes
function sink(pose) { const { d, n, on } = pose.sunk, go = (w, k) => ({ ...w, x: w.x - n.x * d * k, y: w.y - n.y * d * k }); return { ...go(pose, 1), rear: go(pose.rear, on & 1 ? FLAT : 1), front: go(pose.front, on & 2 ? FLAT : 1) }; }

// pose: { x, y, a, rear:{x,y,a}, front:{x,y,a}, sunk } in world metres; ctx already scaled to metres, y up
// res: pixels per metre for the kept pictures; without it every shape is painted (menus, icons)
export function drawBike(c, pose, { bike, design, rider = true, night = false, res = 0, edge = '' }) {
  if (pose.sunk) pose = sink(pose); const spec = bikeById(bike), id = spec.id, toy = TOYS[id], L = lookOf(id, design), { seat } = toy, tag = `${id} ${L.id} ${rider ? 1 : 0} ${res}`;
  const cos = Math.cos(pose.a), sin = Math.sin(pose.a), local = w => { const dx = w.x - pose.x, dy = w.y - pose.y; return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos, a: w.a - pose.a }; };
  const r = local(pose.rear), f = local(pose.front), home = [{ x: -spec.ax, y: spec.ay }, { x: spec.ax, y: spec.ay }];
  const stiff = !spec.hz && Math.hypot(r.x + spec.ax, r.y - spec.ay) < 0.07 && Math.hypot(f.x - spec.ax, f.y - spec.ay) < 0.07; // the wheels sit where they belong
  c.save(); c.translate(pose.x, pose.y); c.rotate(pose.a); const alpha = c.globalAlpha; if (id === 'geist') c.globalAlpha = alpha * 0.82;
  const neck = [spec.head[0], spec.head[1] - 0.13], man = { ...seat, neck, head: toy.head, suit: L.suit, hat: L.hat, legs: L.legs, two: L.two, stripe: L.stripe, coat: toy.coat && (L.coat || L.suit), neckerchief: toy.neckerchief && L.neckerchief, sleeve: L.sleeve, skin: L.skin || SKIN };
  for (const k of ['boots', 'gloves', 'skin', 'sleeve']) if (L[k]) man[k] = L[k]; else if (k !== 'skin') delete man[k];
  if (L.shirt) man.shirt = c => { for (let i = -2; i < 9; i++) stroke(c, new Path2D(`M-.9 ${0.34 + i * 0.075} L.5 ${0.42 + i * 0.075}`), L.shirt, 0.028, 'butt'); };
  if (toy.cape) man.behind = c => part(c, new Path2D(`M${neck[0] + 0.02} ${neck[1] + 0.03} Q${neck[0] - 0.3} ${neck[1] - 0.02} ${neck[0] - 0.62} ${neck[1] - 0.16} Q${neck[0] - 0.84} ${neck[1] - 0.24} ${neck[0] - 0.98} ${neck[1] - 0.12} Q${neck[0] - 0.94} ${neck[1] - 0.36} ${neck[0] - 0.76} ${neck[1] - 0.46} Q${neck[0] - 0.46} ${neck[1] - 0.44} ${neck[0] - 0.16} ${neck[1] - 0.3} Z`), L.capecol || L.suit, { d1: 0.04 });
  if (toy.pack) man.behind = c => part(c, new Path2D('M-.56 .36 L-.5 .8 Q-.48 .84 -.4 .83 L-.24 .8 L-.32 .34 Z'), tone(L.suit, -0.18), { d1: 0.03 });
  if (toy.sword) man.behind = c => { rod(c, [-0.62, 0.98, -0.02, 0.5], 0.045, L.two || GOLD); rod(c, [-0.76, 1.09, -0.62, 0.98], 0.04, '#cfccc0'); };

  // where wheel and frame can move against each other, only the parts between them are stretched
  const under = c => { const at = stiff ? { r: home[0], f: home[1] } : { r, f }; if (toy.far) toy.far(c, { L, night, ...at }); if (rider && seat.foot && !seat.sits) farLeg(c, man); };
  if (!res) under(c); else if (stiff) stamp(c, 'far ' + tag, res, [-1.5, -0.9, 1.4, 1.3], under);
  else { const l = c => { const go = (x, y, w, col) => along(c, `rod ${col} ${res}`, res, x, y, w.x, w.y, 0.09, k => rod(k, [0, 0, LONG, 0], 0.06, col)); if (!toy.coils) { go(-0.3, 0.08, r, L.b); go(-0.16, -0.22, r, L.b); go(0.42, 0.36, f, L.a); } }; l(c); if (rider && seat.foot && !seat.sits) stamp(c, 'leg ' + tag, res, [-0.7, -0.6, 0.9, 0.7], c => farLeg(c, man)); }

  const R = spec.r + 0.08, turn = c => WHEELS[toy.wheel](c, spec.r, L.rim, L.tyre, L.wall);
  const s = pose.sunk, up = s && Math.atan2(s.n.y, s.n.x) - pose.a, flat = s && s.d * FLAT / spec.r;
  for (const w of [r, f]) { c.save(); c.translate(w.x, w.y); if (s && s.on & (w === r ? 1 : 2)) { c.rotate(up); c.scale(1 - flat, 1 + flat / 2); c.rotate(-up); } c.rotate(w.a); if (res) stamp(c, `wheel ${toy.wheel} ${spec.r} ${L.rim} ${L.tyre} ${L.wall} ${res} ${edge}`, res, [-R, -R, R, R], turn, edge, spec.r * 0.8); else turn(c); c.restore(); }
  if (toy.coils) for (const [w, s] of [[r, -0.34], [f, 0.34]]) coil(c, res, s, -0.12, w.x, w.y, L.coil);
  for (const [which, from, to, wide] of toy.guards?.({ L }) || []) { const w = which === 'r' ? r : f, B = spec.r + 0.2, go = c => guard(c, spec.r, from, to, id === 'roller' || id === 'krebs' ? L.a : id === 'blitz' ? L.b : id === 'brocken' || id === 'retro' || id === 'chopper' || id === 'super' ? L.a : L.b === INK ? L.a : L.b, L.c, wide); c.save(); c.translate(w.x, w.y); res ? stamp(c, `guard ${tag} ${which}`, res, [-B, -0.1, B, B], go) : go(c); c.restore(); }

  const frame = c => {
    const k = { L, night, r: home[0], f: home[1] }; toy.near?.(c, k);
    if (rider && toy.sheet) sheet(c, seat, neck, L); else if (rider) person(c, man);
    toy.over?.(c, k);
  };
  if (res) stamp(c, `near ${tag} ${night} ${edge}`, res, [-1.7, -0.75, 1.5, 1.6], frame, edge); else frame(c);
  c.globalAlpha = alpha; c.restore();
}
function sheet(c, { hip: [hx, hy], bar }, [nx, ny], L) { // a bed sheet with a face
  part(c, new Path2D(`M${nx + 0.21} ${ny + 0.12} Q${nx + 0.2} ${ny + 0.35} ${nx} ${ny + 0.35} Q${nx - 0.2} ${ny + 0.34} ${nx - 0.22} ${ny + 0.12} Q${hx - 0.14} ${hy + 0.24} ${hx - 0.34} ${hy + 0.12} Q${hx - 0.52} ${hy + 0.04} ${hx - 0.7} ${hy + 0.12} Q${hx - 0.6} ${hy - 0.06} ${hx - 0.44} ${hy - 0.08} Q${hx - 0.36} ${hy - 0.18} ${hx - 0.24} ${hy - 0.09} Q${hx - 0.12} ${hy - 0.17} ${hx} ${hy - 0.06} Q${hx + 0.12} ${hy - 0.12} ${hx + 0.22} ${hy - 0.02} L${nx + 0.1} ${ny - 0.2} L${bar[0] + 0.03} ${bar[1] - 0.07} L${bar[0] + 0.05} ${bar[1] + 0.06} L${nx + 0.13} ${ny - 0.0} Z`), L.hat, { d1: 0.05 });
  for (const l of ['M-.34 .7 Q-.3 .58 -.36 .46', 'M-.16 .72 Q-.14 .56 -.18 .42']) stroke(c, new Path2D(l), tone(L.hat, -0.28), 0.022);
  c.fillStyle = INK; for (const [x, y, a, b] of [[0.04, 0.2, 0.034, 0.052], [0.15, 0.2, 0.03, 0.05], [0.1, 0.08, 0.04, 0.03]]) { c.beginPath(); c.ellipse(nx + x, ny + y, a, b, 0, 0, TAU); c.fill(); }
}

// after a crash the toy lies there in two pieces: what: 'helmet' the head, otherwise the body
export function loose(c, what, { bike, design }) {
  const toy = TOYS[bike], L = lookOf(bike, design);
  if (toy.sheet) { if (what === 'helmet') { c.translate(0, -0.42); sheet(c, { hip: [-0.1, 0.1], bar: [0.36, 0.2] }, [0.02, 0.4], L); } return; }
  if (what === 'helmet') { HEADS[toy.head](c, L.hat, L.skin || SKIN, L); return; }
  rod(c, [0.06, 0.12, 0.26, -0.02, 0.36, 0.12], 0.085, L.sleeve || L.suit, 0); part(c, new Path2D('M-.13 .22 Q-.2 0 -.14 -.26 L.13 -.26 Q.18 0 .12 .22 Z'), L.suit, { d1: 0.04 }); rod(c, [-0.02, -0.28, 0.1, -0.44, -0.04, -0.52], 0.11, L.legs || '#3a3f45', 0);
}
// resting pose for menus
export function restPose(id, x = 0, y = 0, spin = 0) {
  const s = bikeById(id), by = y + s.r - s.ay;
  return { x, y: by, a: 0, rear: { x: x - s.ax, y: by + s.ay, a: spin }, front: { x: x + s.ax, y: by + s.ay, a: spin } };
}
