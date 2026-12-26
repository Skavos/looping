// The kit all vehicles are made with: old tin toys. Flat printed colours, one dark key line, light along the upper edge,
// shade along the lower one, gold lines. Metres, y up.
const TAU = Math.PI * 2;
export const INK = '#1e1712', TIN = '#cfccc0', GOLD = '#dba53a', CREAM = '#f5e8c8', SKIN = '#eebc93', LEATHER = '#6d4022', KEY = 0.032;

export function tone(hex, k) { // k < 0 darker, k > 0 lighter; light is warm like old paper, shade is warm like old varnish
  const n = parseInt(hex.length < 5 ? hex.replace(/[^#]/g, '$&$&').slice(1) : hex.slice(1), 16), to = k < 0 ? [24, 14, 12] : [255, 246, 220], a = Math.abs(k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
const paths = new Map(), P = d => { if (typeof d !== 'string') return d; let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
export const round = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
export const oval = (x, y, a, b, t = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, t, 0, TAU); return p; };
export const box = (x, y, w, h, r = 0.03) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const poly = (...l) => { const p = new Path2D(); l.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return p; };

export function flat(c, d, col) { c.fillStyle = col; c.fill(P(d)); }
export function stroke(c, d, col, w = 0.02, cap = 'round') { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(P(d)); }
function rim(c, d, dx, dy, col) { // the part of the shape that its moved copy leaves open
  const p = new Path2D(P(d)); p.addPath(P(d), new DOMMatrix([1, 0, 0, 1, dx, dy])); c.save(); c.clip(P(d)); c.fillStyle = col; c.fill(p, 'evenodd'); c.restore();
}
// a pressed and printed part; inside: what is printed on it
export function part(c, d, col, { inside, light = 0.42, dark = -0.3, d1 = 0.045, key = KEY } = {}) {
  flat(c, d, col); if (inside) { c.save(); c.clip(P(d)); inside(c); c.restore(); }
  if (dark) rim(c, d, -0.012, d1, tone(col, dark)); if (light) rim(c, d, 0.012, -d1 * 0.8, tone(col, light)); if (key) stroke(c, d, INK, key);
}
// tubes, rods, pipes: [x, y, x, y ...]
export function rod(c, l, w, col, shine = 0.4) {
  const p = new Path2D(); for (let i = 0; i < l.length; i += 2) i ? p.lineTo(l[i], l[i + 1]) : p.moveTo(l[0], l[1]);
  stroke(c, p, INK, w + KEY * 1.5); stroke(c, p, col, w); if (shine && w > 0.035) { c.save(); c.translate(0, w * 0.2); stroke(c, p, tone(col, shine), w * 0.28); c.restore(); }
}
export function pipe(c, d, w, col, shine = 0.45) { stroke(c, d, INK, w + KEY * 1.5); stroke(c, d, col, w); c.save(); c.translate(0, w * 0.2); stroke(c, d, tone(col, shine), w * 0.26); c.restore(); }
export function rivets(c, l, r = 0.014, col = INK) { c.fillStyle = col; for (const [x, y] of l) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }

// a cylinder with cooling fins, standing at x, y, leaning by a
export function cylinder(c, x, y, h, w, a = 0, n = 5, col = TIN) {
  c.save(); c.translate(x, y); c.rotate(a); part(c, box(-w / 2, 0, w, h, 0.03), col, { d1: 0.03 });
  for (let i = 1; i <= n; i++) { const t = h * (0.12 + 0.72 * i / (n + 0.4)); stroke(c, new Path2D(`M${-w / 2 - 0.022} ${t} H${w / 2 + 0.022}`), INK, 0.022); }
  part(c, box(-w * 0.34, h - 0.01, w * 0.68, 0.06, 0.02), GOLD, { d1: 0.02 }); c.restore();
}
export function crank(c, x, y, r, col = TIN) { part(c, round(x, y, r), col, { d1: 0.03 }); stroke(c, round(x, y, r * 0.58), INK, 0.018); flat(c, round(x, y, r * 0.2), INK); }
export function lamp(c, x, y, s, night, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); part(c, new Path2D(`M${s * 0.35} ${s} Q${-s * 1.15} ${s * 0.75} ${-s * 1.15} 0 Q${-s * 1.15} ${-s * 0.75} ${s * 0.35} ${-s} Z`), GOLD, { d1: 0.025 });
  part(c, oval(s * 0.38, 0, s * 0.34, s), night ? '#fff0a8' : '#fbf3d6', { light: 0, dark: 0 }); c.restore();
}
export function saddle(c, x, y, k = 1, col = LEATHER) { // a sprung bicycle saddle
  for (const u of [-0.16, 0.02]) stroke(c, new Path2D(`M${x + u * k} ${y} l.03 -.04 l-.06 -.03 l.06 -.03 l-.04 -.05`), INK, 0.024);
  part(c, new Path2D(`M${x + 0.2 * k} ${y + 0.02} Q${x + 0.02 * k} ${y + 0.08} ${x - 0.16 * k} ${y + 0.1} Q${x - 0.29 * k} ${y + 0.12} ${x - 0.28 * k} ${y + 0.02} Q${x - 0.24 * k} ${y - 0.05} ${x - 0.08 * k} ${y - 0.02} L${x + 0.18 * k} ${y - 0.02} Z`), col, { d1: 0.03 });
}
export function guard(c, r, from, to, col, line = GOLD, w = 0.075, out = 0.045) { // around the origin, where the wheel is
  const p = new Path2D(); p.arc(0, 0, r + out, from, to); stroke(c, p, INK, w + KEY * 1.5, 'butt'); stroke(c, p, col, w, 'butt'); const q = new Path2D(); q.arc(0, 0, r + out + w * 0.16, from + 0.06, to - 0.06); stroke(c, q, line, 0.016, 'butt');
}
export function number(c, x, y, r, n, plate = CREAM, ink = INK) {
  part(c, round(x, y, r), plate, { light: 0, dark: -0.14, d1: 0.025 }); c.save(); c.translate(x, y - r * 0.03); c.scale(r / 0.2 * 0.01, -r / 0.2 * 0.01); c.fillStyle = ink; c.font = '25px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 1); c.restore();
}
export function star(c, x, y, r, col, a = Math.PI / 2, key = 0) { const l = []; for (let i = 0; i < 10; i++) { const t = a + i / 10 * TAU, k = i % 2 ? r * 0.42 : r; l.push([x + Math.cos(t) * k, y + Math.sin(t) * k]); } const p = poly(...l); flat(c, p, col); if (key) stroke(c, p, INK, key); }

// ---- wheels, around the origin ----
export const WHEELS = {
  wire(c, r, rim, tyre, wall) { // crossed spokes
    hoop(c, r, 0.085, tyre, wall); stroke(c, round(0, 0, r - 0.1), rim, 0.034); const p = new Path2D(), k = r - 0.1; for (let i = 0; i < 10; i++) { const t = i / 10 * TAU, s = i % 2 ? 1.15 : -1.15; p.moveTo(Math.cos(t) * k, Math.sin(t) * k); p.lineTo(Math.cos(t + s) * 0.05, Math.sin(t + s) * 0.05); }
    stroke(c, p, tone(rim, -0.1), 0.017, 'butt'); part(c, round(0, 0, 0.062), rim, { d1: 0.02, key: 0.02 });
  },
  tin(c, r, rim, tyre, wall) { // a printed disc with round holes
    hoop(c, r, 0.095, tyre, wall); part(c, round(0, 0, r - 0.092), rim, { light: 0, dark: 0, key: 0.022 }); stroke(c, round(0, 0, r - 0.128), tone(rim, 0.45), 0.018); const n = r > 0.33 ? 6 : 5, k = (r - 0.09) * 0.58; for (let i = 0; i < n; i++) { const t = i / n * TAU; flat(c, round(Math.cos(t) * k, Math.sin(t) * k, (r - 0.09) * 0.2), tone(rim, -0.55)); }
    part(c, round(0, 0, 0.052), GOLD, { d1: 0.018, key: 0.018 });
  },
  wood(c, r, rim) { // spokes of ash, an iron hoop
    stroke(c, round(0, 0, r - 0.028), INK, 0.06); stroke(c, round(0, 0, r - 0.022), '#8a8f92', 0.016); const p = new Path2D(); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; p.moveTo(Math.cos(t) * 0.05, Math.sin(t) * 0.05); p.lineTo(Math.cos(t) * (r - 0.09), Math.sin(t) * (r - 0.09)); } stroke(c, p, INK, 0.075, 'butt'); stroke(c, round(0, 0, r - 0.085), INK, 0.092); stroke(c, p, rim, 0.044, 'butt'); stroke(c, round(0, 0, r - 0.085), rim, 0.056);
    part(c, round(0, 0, 0.082), rim, { d1: 0.02, key: 0.022 }); flat(c, round(0, 0, 0.03), INK);
  },
  pumpkin(c, r, rim) { // a carved one, seen from the front, so one sees it roll
    part(c, round(0, 0, r - 0.014), rim, { light: 0, dark: 0 }); for (const k of [0.36, 0.74]) stroke(c, oval(0, 0, r * k, r - 0.03), tone(rim, -0.28), 0.02); stroke(c, `M0 ${r - 0.02} V${r * 0.62}`, INK, 0.075, 'butt'); stroke(c, `M0 ${r - 0.02} V${r * 0.66}`, '#4b8a4a', 0.036, 'butt');
    flat(c, poly([-r * 0.5, r * 0.06], [-r * 0.12, r * 0.06], [-r * 0.3, r * 0.44]), INK); flat(c, poly([r * 0.5, r * 0.06], [r * 0.12, r * 0.06], [r * 0.3, r * 0.44]), INK); flat(c, poly([-r * 0.62, -r * 0.18], [-r * 0.36, -r * 0.3], [-r * 0.2, -r * 0.18], [0, -r * 0.32], [r * 0.2, -r * 0.18], [r * 0.36, -r * 0.3], [r * 0.62, -r * 0.18], [r * 0.3, -r * 0.6], [-r * 0.3, -r * 0.6]), INK);
  },
  fat(c, r, rim, tyre = INK) { // deep profile
    c.fillStyle = tyre; c.beginPath(); const n = Math.round(r * 34); for (let i = 0; i < n; i++) { const t = i / n * TAU; c.moveTo(0, 0); c.arc(0, 0, r + 0.022, t, t + TAU / n * 0.56); } c.fill(); flat(c, round(0, 0, r - 0.012), tyre); stroke(c, round(0, 0, r - 0.05), tone(tyre, 0.22), 0.014);
    part(c, round(0, 0, r * 0.62), rim, { light: 0, dark: 0, key: 0.022 }); stroke(c, round(0, 0, r * 0.5), tone(rim, 0.45), 0.018); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; flat(c, round(Math.cos(t) * r * 0.34, Math.sin(t) * r * 0.34, r * 0.075), INK); } part(c, round(0, 0, r * 0.15), GOLD, { d1: 0.02, key: 0.018 });
  },
  iron(c, r, rim) { // a tractor's wheel with cleats
    const n = 14; c.fillStyle = INK; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.fillRect(r - 0.07, -0.035, 0.09, 0.07); c.restore(); } stroke(c, round(0, 0, r - 0.055), INK, 0.11); stroke(c, round(0, 0, r - 0.055), tone(rim, -0.25), 0.05); const p = new Path2D(); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; p.moveTo(0, 0); p.lineTo(Math.cos(t) * (r - 0.09), Math.sin(t) * (r - 0.09)); } stroke(c, p, INK, 0.07, 'butt'); stroke(c, p, rim, 0.04, 'butt'); part(c, round(0, 0, 0.1), rim, { d1: 0.025, key: 0.024 }); flat(c, round(0, 0, 0.034), INK);
  },
  disc(c, r, rim, tyre, wall = CREAM) { // turned from one piece of wood, painted: two rings and a flower
    part(c, round(0, 0, r - 0.014), rim, { light: 0, dark: 0 }); stroke(c, round(0, 0, r - 0.056), wall, 0.026); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; flat(c, oval(Math.cos(t) * r * 0.4, Math.sin(t) * r * 0.4, r * 0.2, r * 0.125, t), wall); } part(c, round(0, 0, r * 0.17), GOLD, { d1: 0.018, key: 0.02 });
  },
  starfish(c, r, rim, tyre, wall) { // five fat arms in a hoop
    hoop(c, r, 0.08, tyre, wall); const p = new Path2D(), n = 5, R = r - 0.085, at = (a, k) => [Math.cos(a) * k, Math.sin(a) * k]; for (let i = 0; i < n; i++) { const a = i / n * TAU, h = TAU / n / 2; p[i ? 'lineTo' : 'moveTo'](...at(a - h, R * 0.42)); p.quadraticCurveTo(...at(a - h * 0.36, R * 0.8), ...at(a - 0.12, R)); p.lineTo(...at(a + 0.12, R)); p.quadraticCurveTo(...at(a + h * 0.36, R * 0.8), ...at(a + h, R * 0.42)); } p.closePath();
    part(c, p, rim, { light: 0, dark: 0, key: 0.024 }); c.fillStyle = tone(rim, 0.6); for (let i = 0; i < n; i++) for (const k of [0.3, 0.52, 0.74]) { const [x, y] = at(i / n * TAU, R * k); c.beginPath(); c.arc(x, y, r * 0.045 * (1.3 - k * 0.6), 0, TAU); c.fill(); } part(c, round(0, 0, r * 0.13), GOLD, { d1: 0.016, key: 0.018 });
  },
  sun(c, r, rim, tyre, wall = CREAM) { // rays around a face-less disc
    hoop(c, r, 0.07, tyre, wall); flat(c, round(0, 0, r - 0.07), tone(rim, -0.42)); const l = [], n = 12; for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU, k = i % 2 ? (r - 0.07) * 0.56 : r - 0.075; l.push([Math.cos(a) * k, Math.sin(a) * k]); } const p = poly(...l); flat(c, p, rim); stroke(c, p, INK, 0.016); part(c, round(0, 0, r * 0.36), wall, { light: 0, d1: 0.02, key: 0.02 }); part(c, round(0, 0, r * 0.14), GOLD, { d1: 0.016, key: 0.018 });
  },
  mesh(c, r, rim) { // woven from wire, no rubber on the moon
    stroke(c, round(0, 0, r - 0.05), INK, 0.125); stroke(c, round(0, 0, r - 0.05), '#a9a89d', 0.08); const p = new Path2D(); for (let i = 0; i < 20; i++) { const t = i / 20 * TAU; p.moveTo(Math.cos(t) * (r - 0.095), Math.sin(t) * (r - 0.095)); p.lineTo(Math.cos(t + 0.16) * r, Math.sin(t + 0.16) * r); } stroke(c, p, INK, 0.018, 'butt'); part(c, round(0, 0, r - 0.11), rim, { light: 0, dark: 0, key: 0.022 }); stroke(c, round(0, 0, r - 0.17), tone(rim, -0.35), 0.016); for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + 0.4; flat(c, round(Math.cos(t) * 0.15, Math.sin(t) * 0.15, 0.03), INK); } flat(c, round(0, 0, 0.045), INK);
  },
};
function hoop(c, r, w, tyre = INK, wall) { stroke(c, round(0, 0, r - w / 2), tyre, w); if (tyre !== INK) { stroke(c, round(0, 0, r - 0.012), INK, 0.026); stroke(c, round(0, 0, r - w), INK, 0.018); } if (wall) stroke(c, round(0, 0, r - w * 0.66), wall, 0.034); }

// ---- riders: tin people, everyone somebody ----
// two-bone reach from (x,y) to (u,v); side picks which way the joint bends
function bend(x, y, u, v, l1, l2, side) {
  const dx = u - x, dy = v - y, D = Math.hypot(dx, dy) || 0.001, d = Math.min(D, l1 + l2 - 0.001);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), t = Math.atan2(dy, dx) + a * side;
  return [x, y, x + Math.cos(t) * l1, y + Math.sin(t) * l1, x + dx * (d / D), y + dy * (d / D)];
}
function sleeve(c, l, w, col) { rod(c, l, w, col, 0); const p = new Path2D(); p.moveTo(l[0], l[1]); p.lineTo(l[2], l[3]); p.lineTo(l[4], l[5]); c.save(); c.translate(-0.008, w * 0.2); stroke(c, p, tone(col, 0.3), w * 0.26); c.restore(); }
function boot(c, x, y, col, k = 1) { part(c, new Path2D(`M${x - 0.075 * k} ${y + 0.13 * k} L${x + 0.05 * k} ${y + 0.12 * k} L${x + 0.05 * k} ${y + 0.02 * k} Q${x + 0.18 * k} ${y + 0.02 * k} ${x + 0.17 * k} ${y - 0.05 * k} L${x - 0.075 * k} ${y - 0.05 * k} Z`), col, { d1: 0.025, key: 0.026 }); }
export const farLeg = (c, { hip, foot, leg = [0.34, 0.36], legs = '#3a3f45', boots = INK }) => { const l = bend(hip[0], hip[1], foot[0] + 0.05, foot[1] + 0.04, ...leg, 1); rod(c, l, 0.11, tone(legs, -0.4), 0); boot(c, l[4], l[5] - 0.04, tone(boots, -0.2), 0.9); };
export function rider(c, o) {
  const { hip: [hx, hy], neck: [nx, ny], bar, foot, leg = [0.34, 0.36], suit, legs = '#3a3f45', boots = '#4a2c1a', gloves = '#4a2c1a', head, hat, belt = INK, coat, skin = SKIN } = o;
  if (o.behind) o.behind(c);
  rod(c, bend(nx + 0.02, ny - 0.1, bar[0] + 0.05, bar[1] + 0.01, 0.24, 0.26, -1), 0.085, tone(suit, -0.38), 0); // far arm
  if (foot && !o.sits) { const l = bend(hx, hy - 0.01, foot[0], foot[1] + 0.04, ...leg, 1); rod(c, l, 0.135, legs, 0); const p = new Path2D(`M${l[0]} ${l[1]} L${l[2]} ${l[3]}`); c.save(); c.translate(0, 0.03); stroke(c, p, tone(legs, 0.28), 0.032); c.restore(); boot(c, l[4], l[5] - 0.04, boots); }
  if (coat) part(c, new Path2D(`M${hx + 0.1} ${hy + 0.1} L${hx - 0.16} ${hy + 0.08} Q${hx - 0.3} ${hy - 0.02} ${hx - 0.42} ${hy - 0.22} L${hx - 0.24} ${hy - 0.16} L${hx - 0.02} ${hy - 0.06} Z`), coat, { d1: 0.03 });
  // back round, chest full, belt where the coat meets the trousers
  const t = Math.atan2(ny - hy, nx - hx), u = Math.cos(t), v = Math.sin(t), at = (a, s) => `${(hx + u * a - v * s).toFixed(3)} ${(hy + v * a + u * s).toFixed(3)}`, L = Math.hypot(nx - hx, ny - hy);
  part(c, new Path2D(`M${at(-0.06, 0.12)} C${at(L * 0.35, 0.2)} ${at(L * 0.75, 0.17)} ${at(L - 0.02, 0.05)} L${at(L - 0.02, -0.06)} C${at(L * 0.72, -0.15)} ${at(L * 0.4, -0.13)} ${at(-0.04, -0.11)} Z`), suit, { inside: o.shirt });
  stroke(c, new Path2D(`M${at(0.03, 0.125)} L${at(0.05, -0.11)}`), belt, 0.036, 'butt'); if (o.neckerchief) part(c, new Path2D(`M${at(L - 0.09, 0.085)} L${at(L + 0.02, 0.07)} L${at(L + 0.02, -0.07)} L${at(L - 0.11, -0.1)} Z`), o.neckerchief, { d1: 0.02, key: 0.022 });
  const arm = bend(nx - 0.03, ny - 0.1, ...bar, 0.24, 0.26, -1); sleeve(c, arm, 0.095, o.sleeve || suit); part(c, round(arm[4], arm[5], 0.058), gloves, { d1: 0.02, key: 0.024 });
  c.save(); c.translate(nx + 0.03, ny + 0.13); HEADS[head](c, hat, skin, o); c.restore();
}
const face = (c, skin = SKIN, r = 0.155) => { // a profile looking ahead
  part(c, new Path2D(`M${-r} ${r * 0.3} Q${-r} ${r} 0 ${r} Q${r * 0.86} ${r} ${r * 0.9} ${r * 0.28} L${r * 1.28} ${-r * 0.16} L${r * 0.94} ${-r * 0.3} Q${r * 0.98} ${-r * 0.92} ${r * 0.34} ${-r * 1.04} L${-r * 0.44} ${-r * 0.92} Q${-r} ${-r * 0.5} ${-r} ${r * 0.3} Z`), skin, { light: 0, dark: -0.14, d1: 0.035, key: 0.026 });
  stroke(c, new Path2D(`M${r * 0.62} ${-r * 0.56} Q${r * 0.78} ${-r * 0.62} ${r * 0.9} ${-r * 0.52}`), '#8a3b2a', 0.022); flat(c, round(r * 0.34, -r * 0.34, r * 0.24), '#e58f78');
};
const eye = (c, x = 0.09, y = 0.035) => flat(c, oval(x, y, 0.016, 0.026), INK);
const goggles = (c, band = LEATHER, y = 0.045) => { stroke(c, new Path2D(`M-.155 ${y + 0.01} L.08 ${y}`), INK, 0.055, 'butt'); stroke(c, new Path2D(`M-.155 ${y + 0.01} L.08 ${y}`), band, 0.03, 'butt'); part(c, oval(0.1, y, 0.05, 0.056), '#a9d3d6', { light: 0.7, dark: 0, d1: 0.03, key: 0.026 }); };
const shades = c => { stroke(c, 'M.05 .05 L-.14 .055', INK, 0.02); part(c, 'M.045 .062 L.165 .058 Q.168 -.005 .115 -.008 Q.05 -.01 .045 .062 Z', '#2f5a52', { light: 0.5, dark: 0, d1: 0.025, key: 0.02 }); }; // sunglasses
export const HEADS = {
  cap(c, col, skin) { face(c, skin); part(c, 'M-.17 -.03 Q-.2 .2 .01 .2 Q.17 .19 .16 .07 L.02 .07 Q-.02 -.1 -.08 -.15 Q-.17 -.13 -.17 -.03 Z', col); goggles(c, INK); }, // leather, close to the head
  helmet(c, col, skin, o) { face(c, skin); part(c, 'M-.185 .04 Q-.19 .23 0 .23 Q.19 .23 .185 .06 Z', col, { inside: c => { if (o.stripe) flat(c, box(-0.03, 0, 0.07, 0.3, 0), o.stripe); } }); stroke(c, 'M-.13 .03 Q-.1 -.06 -.02 -.14', LEATHER, 0.036); goggles(c, INK, 0.035); },
  witch(c, col, skin, o) { part(c, 'M-.08 .08 Q-.26 .06 -.24 -.12 L-.33 -.2 L-.2 -.19 L-.21 -.28 L-.1 -.2 Q0 -.1 .02 .06 Z', o.two || '#b9b2a4', { d1: 0.03 });
    part(c, 'M-.12 .08 L.1 .1 L.14 .035 L.27 -.045 Q.28 -.085 .22 -.08 L.13 -.07 L.12 -.105 L.21 -.16 Q.2 -.21 .13 -.2 L-.02 -.17 Q-.14 -.1 -.12 .08 Z', skin, { light: 0, dark: -0.14, d1: 0.035, key: 0.026 }); eye(c, 0.075, 0.025); flat(c, round(0.02, -0.055, 0.03), '#e58f78'); stroke(c, 'M.04 -.115 Q.08 -.155 .13 -.13', '#8a3b2a', 0.02); flat(c, round(0.235, -0.045, 0.013), '#8a3b2a');
    part(c, 'M-.15 .1 Q-.12 .34 -.21 .45 Q-.3 .52 -.38 .43 Q-.33 .6 -.17 .57 Q.02 .5 .15 .13 Z', col); stroke(c, 'M-.14 .135 Q0 .19 .14 .16', o.stripe || GOLD, 0.05, 'butt'); part(c, 'M-.31 .02 Q-.02 .16 .33 .1 Q.34 .15 .15 .16 Q-.12 .17 -.31 .02 Z', col, { d1: 0.012 }); },
  paper(c, col, skin, o) { face(c, skin, 0.15); eye(c); part(c, 'M-.13 .06 Q-.19 .0 -.16 -.1 Q-.1 -.13 -.07 -.04 L-.05 .07 Z', o.two || '#7a4a2a', { d1: 0.02, key: 0.022 }); part(c, 'M-.21 .12 L.03 .39 L.24 .15 Z', col, { d1: 0.02, inside: c => { for (let i = 0; i < 4; i++) stroke(c, `M-.2 ${0.215 + i * 0.045} H.24`, tone(col, -0.4), 0.014, 'butt'); } }); stroke(c, 'M.03 .37 V.18', tone(col, -0.4), 0.012, 'butt'); part(c, 'M-.27 .05 L-.21 .175 Q.02 .2 .23 .19 L.3 .08 Q.02 .1 -.27 .05 Z', col, { d1: 0.02 }); }, // folded from a newspaper
  topper(c, col, skin) { face(c, skin); eye(c); stroke(c, 'M-.09 .04 Q-.06 -.08 .0 -.1', '#7a4a2a', 0.06); part(c, 'M-.13 .1 L-.155 .38 L.13 .4 L.115 .11 Z', col); stroke(c, 'M-.13 .135 L.115 .145', '#a83224', 0.04, 'butt'); part(c, 'M-.23 .085 Q0 .13 .22 .1 L.22 .075 Q0 .08 -.23 .055 Z', col, { d1: 0.015 }); },
  flatcap(c, col, skin) { face(c, skin); eye(c); part(c, 'M.02 -.075 Q.12 -.03 .2 -.09 Q.12 -.12 .02 -.075 Z', '#4a2c1a', { light: 0, dark: 0, key: 0.012 }); part(c, 'M-.19 .07 Q-.21 .23 .0 .22 Q.17 .2 .24 .08 Q.1 .07 .02 .09 Z', col); },
  boater(c, col, skin) { face(c, skin); shades(c); part(c, 'M-.13 .1 L-.12 .21 L.11 .22 L.12 .11 Z', col); stroke(c, 'M-.125 .13 L.12 .14', '#a83224', 0.05, 'butt'); part(c, 'M-.24 .11 L.24 .125 L.24 .09 L-.24 .075 Z', col, { d1: 0.012 }); },
  straw(c, col, skin) { face(c, skin); eye(c); stroke(c, 'M.13 -.08 L.24 -.1', LEATHER, 0.026); part(c, 'M.21 -.1 L.29 -.09 L.28 -.03 L.21 -.04 Z', LEATHER, { light: 0, dark: 0, key: 0.018 }); part(c, 'M-.15 .09 Q-.14 .27 0 .27 Q.13 .27 .14 .1 Z', col); part(c, 'M-.33 .06 Q0 .16 .32 .07 Q.2 .16 0 .15 Q-.2 .15 -.33 .06 Z', col, { d1: 0.02 }); },
  monkey(c, col) { const M = '#6b4226', F = '#e6bd8c'; part(c, round(-0.12, 0.02, 0.075), F, { dark: 0, light: 0 }); part(c, round(0, 0.02, 0.165), M); part(c, 'M.02 .1 Q.15 .13 .17 .02 Q.27 0 .25 -.09 Q.16 -.17 .03 -.12 Q-.04 0 .02 .1 Z', F, { light: 0, d1: 0.025, key: 0.022 }); eye(c, 0.11, 0.05); stroke(c, 'M.1 -.075 Q.17 -.11 .22 -.065', INK, 0.018); part(c, 'M-.09 .15 L-.06 .31 L.08 .32 L.1 .16 Z', col); stroke(c, 'M.01 .32 Q-.09 .35 -.13 .25', INK, 0.02); flat(c, round(-0.13, 0.23, 0.028), GOLD); },
  jester(c, col, skin, o) { face(c, skin); eye(c); flat(c, round(0.2, -0.01, 0.045), '#c8321f'); part(c, 'M-.16 .02 Q-.17 .17 -.03 .2 Q-.2 .38 -.34 .2 Q-.35 .06 -.16 .02 Z', col); part(c, 'M-.05 .19 Q.04 .4 .26 .33 Q.33 .24 .29 .16 Q.2 .26 .15 .07 Q.05 .12 -.05 .19 Z', o.two || GOLD); part(c, round(-0.33, 0.16, 0.036), GOLD, { d1: 0.015, key: 0.018 }); part(c, round(0.29, 0.14, 0.036), GOLD, { d1: 0.015, key: 0.018 }); part(c, 'M-.15 -.13 L-.2 -.2 L-.09 -.17 L-.05 -.23 L.01 -.17 L.09 -.21 L.1 -.14 Q0 -.1 -.15 -.13 Z', CREAM, { d1: 0.02, key: 0.022 }); },
  diver(c, col) { part(c, 'M-.2 -.19 L.2 -.19 L.16 -.1 L-.16 -.1 Z', tone(col, -0.2)); part(c, round(0, 0.03, 0.2), col); part(c, round(0.1, 0.03, 0.088), '#26454d', { light: 0.55, dark: 0, d1: 0.05 }); stroke(c, 'M.1 .115 V-.055 M.015 .03 H.185', col, 0.02); part(c, round(-0.08, 0.05, 0.05), '#26454d', { light: 0.55, dark: 0 }); part(c, box(-0.045, 0.215, 0.09, 0.055, 0.015), col, { d1: 0.015, key: 0.022 }); rivets(c, [[-0.12, -0.145], [0, -0.145], [0.12, -0.145]]); },
  kid(c, col, skin) { face(c, skin, 0.15); eye(c); rivets(c, [[0.05, -0.01], [0.08, -0.025], [0.035, -0.035]], 0.009, '#b0603c'); part(c, 'M-.16 .05 Q-.17 .2 0 .2 Q.155 .2 .15 .07 Z', col); part(c, 'M-.13 .1 Q-.27 .1 -.3 .035 Q-.2 .03 -.14 .045 Z', col, { d1: 0.015 }); flat(c, round(0, 0.2, 0.022), INK); },
  biker(c, col, skin) { face(c, skin); part(c, 'M-.13 .0 Q-.02 -.02 .05 -.055 Q.13 -.03 .17 -.06 Q.2 -.16 .1 -.24 Q.02 -.3 -.03 -.22 Q-.13 -.16 -.13 0 Z', '#b9b2a4'); shades(c); part(c, 'M-.165 .05 Q-.19 .2 0 .2 Q.17 .2 .165 .08 Q0 .11 -.165 .05 Z', col, { inside: c => rivets(c, [[-0.09, 0.13], [0, 0.155], [0.09, 0.14], [-0.04, 0.1], [0.05, 0.11]], 0.012, CREAM) }); part(c, 'M-.15 .08 L-.27 .09 L-.29 .02 L-.2 .04 L-.23 -.03 L-.14 .04 Z', col, { d1: 0.015, key: 0.022 }); },
  aviator(c, col, skin) { HEADS.cap(c, col, skin); part(c, 'M.06 -.13 L-.14 -.12 L-.2 -.04 Q-.4 .02 -.58 -.06 L-.66 .02 L-.62 -.12 Q-.42 -.1 -.24 -.19 L.05 -.21 Z', CREAM, { d1: 0.03 }); },
  astronaut(c, col) { part(c, round(0, 0.03, 0.23), col); part(c, 'M.0 .16 Q.21 .18 .215 .04 Q.21 -.1 .02 -.11 Q-.06 .02 0 .16 Z', '#c98a1e', { light: 0.65, dark: -0.35, d1: 0.05 }); part(c, box(-0.16, -0.01, 0.07, 0.09, 0.02), '#a8a69a', { d1: 0.02, key: 0.02 }); },
  king(c, col, skin) { face(c, skin); eye(c); part(c, 'M-.13 -.02 Q-.0 -.06 .06 -.05 Q.17 -.04 .17 -.09 Q.12 -.22 .02 -.21 Q-.12 -.18 -.13 -.02 Z', '#7a4a2a', { d1: 0.03 }); part(c, 'M-.155 .08 L-.2 .3 L-.08 .19 L.0 .33 L.08 .19 L.2 .31 L.155 .09 Z', col); stroke(c, 'M-.15 .11 L.15 .12', '#a83224', 0.034, 'butt'); rivets(c, [[-0.2, 0.31], [0, 0.34], [0.2, 0.32]], 0.024, col); },
  ninja(c, col, skin, o) { part(c, 'M-.13 .06 Q-.3 .16 -.46 .05 L-.52 .1 L-.5 -.02 Q-.34 .02 -.2 -.02 L-.38 -.14 L-.33 -.18 L-.12 0 Z', o.two || '#a83224', { d1: 0.02, key: 0.024 }); part(c, 'M-.17 -.02 Q-.18 .19 .01 .19 Q.17 .18 .17 .03 L.19 -.05 Q.17 -.17 .03 -.17 L-.09 -.15 Q-.17 -.1 -.17 -.02 Z', col); part(c, 'M.0 .055 L.16 .06 L.175 -.005 L.0 -.005 Z', skin, { light: 0, dark: 0, key: 0.02 }); eye(c, 0.11, 0.028); stroke(c, 'M-.165 .085 L.165 .095', o.two || '#a83224', 0.05, 'butt'); },
  hero(c, col, skin, o) { face(c, skin); part(c, 'M-.16 .0 Q-.19 .2 .01 .2 Q.17 .2 .155 .1 L.17 .005 L.0 -.005 Q-.03 -.09 -.08 -.14 Q-.16 -.12 -.16 0 Z', col); part(c, oval(0.105, 0.045, 0.036, 0.024, 0.2), CREAM, { light: 0, dark: 0, key: 0.018 }); part(c, 'M-.06 .16 L-.22 .3 L.03 .2 Z', o.two || GOLD, { d1: 0.02, key: 0.022 }); },
  professor(c, col, skin) { part(c, 'M-.1 -.06 L-.23 -.03 L-.18 .03 L-.29 .09 L-.18 .11 L-.23 .23 L-.11 .18 L-.08 .32 L0 .2 L.08 .3 L.09 .16 L0 0 Z', col); face(c, skin); part(c, 'M.07 -.065 Q.13 -.03 .19 -.08 L.17 -.12 Q.1 -.09 .06 -.1 Z', col, { light: 0, dark: 0, key: 0.014 }); stroke(c, round(0.09, 0.035, 0.044), INK, 0.018); flat(c, round(0.095, 0.035, 0.014), INK); stroke(c, 'M.05 .04 L-.1 .055', INK, 0.016); },
  nixe(c, col, skin, o) { part(c, 'M-.02 .19 Q-.2 .2 -.2 .02 Q-.22 -.1 -.36 -.14 Q-.5 -.16 -.62 -.06 Q-.6 -.26 -.46 -.32 Q-.52 -.4 -.62 -.4 Q-.44 -.52 -.28 -.4 Q-.14 -.3 -.08 -.14 Z', col, { d1: 0.035, inside: c => { for (const d of ['M-.14 .1 Q-.18 -.16 -.5 -.2', 'M-.1 0 Q-.16 -.26 -.46 -.38']) stroke(c, d, tone(col, -0.3), 0.02); } }); face(c, skin, 0.15); eye(c); stroke(c, 'M.06 .075 Q.09 .095 .125 .08', INK, 0.014); part(c, 'M-.16 -.06 Q-.2 .2 .02 .2 Q.17 .19 .15 .07 Q.04 .14 -.02 .04 Q-.06 -.08 -.16 -.06 Z', col, { d1: 0.03 }); star(c, -0.05, 0.15, 0.085, o.two || '#dc7a2b', 1.2, 0.02); }, // hair in strands, a starfish in it
  turban(c, col, skin, o) { face(c, skin); eye(c); stroke(c, 'M.1 -.075 Q.02 -.15 -.06 -.1', o.beard || '#4a2c1a', 0.03); part(c, 'M.14 .3 Q.2 .46 .08 .56 Q.0 .44 .08 .3 Z', o.two || CREAM, { d1: 0.02, key: 0.022 }); part(c, 'M-.2 .05 Q-.26 .3 .02 .33 Q.25 .3 .2 .08 Q.02 .02 -.2 .05 Z', col, { inside: c => { for (const d of ['M-.24 .1 Q.0 .32 .2 .3', 'M-.22 .2 Q-.02 .34 .1 .36', 'M-.14 .04 Q.08 .1 .24 .24']) stroke(c, d, tone(col, -0.3), 0.018); } }); part(c, round(0.13, 0.24, 0.042), o.gem || '#c5341f', { d1: 0.018, key: 0.02 }); },
  diadem(c, col, skin, o) { part(c, 'M-.1 .02 Q-.2 -.02 -.2 -.16 Q-.3 -.26 -.28 -.4 Q-.26 -.52 -.36 -.6 Q-.2 -.6 -.16 -.44 Q-.14 -.3 -.06 -.18 Z', o.hair || '#4a2c1a', { d1: 0.025, key: 0.024, inside: c => stroke(c, 'M-.3 -.22 L-.12 -.28 M-.32 -.36 L-.14 -.4 M-.32 -.5 L-.18 -.52', INK, 0.018) }); face(c, skin, 0.15); eye(c); part(c, 'M-.16 -.02 Q-.18 .18 .0 .18 Q.14 .18 .14 .08 Q0 .1 -.04 .02 Q-.08 -.08 -.16 -.02 Z', o.hair || '#4a2c1a', { d1: 0.02, key: 0.022 });
    part(c, 'M-.15 .08 Q-.28 .3 -.08 .43 Q.0 .52 .06 .45 Q.26 .36 .17 .1 Q.02 .16 -.15 .08 Z', col, { d1: 0.03, inside: c => { stroke(c, 'M-.1 .16 Q-.14 .3 -.02 .36 Q.14 .34 .12 .18', o.two || GOLD, 0.026); } }); rivets(c, [[-0.11, 0.115], [-0.045, 0.135], [0.03, 0.14], [0.1, 0.13]], 0.022, CREAM); part(c, round(0.01, 0.255, 0.038), o.two || GOLD, { d1: 0.014, key: 0.018 }); }, // the high crown of the Russian fairy tales, pearls along its edge, a plait
  knight(c, col, skin, o) { part(c, 'M-.06 .2 Q-.16 .42 -.42 .36 Q-.34 .3 -.36 .22 Q-.24 .26 -.16 .14 Z', o.two || '#c5341f', { d1: 0.025, key: 0.024 }); part(c, 'M-.19 -.17 L-.18 .06 Q-.16 .24 .02 .24 Q.19 .22 .19 .04 L.24 -.04 L.17 -.18 Z', col); part(c, 'M.0 .085 L.2 .075 L.215 .025 L.0 .02 Z', INK, { light: 0, dark: 0, key: 0.01 }); for (const x of [0.07, 0.115, 0.16]) stroke(c, `M${x} -.03 V-.11`, INK, 0.018); stroke(c, 'M-.01 .1 V-.17', tone(col, -0.35), 0.018); part(c, round(-0.02, 0.05, 0.032), GOLD, { d1: 0.012, key: 0.018 }); },
  bubble(c, col, skin, o) { HEADS.cap(c, col, skin); c.fillStyle = 'rgba(190,226,230,.32)'; c.beginPath(); c.arc(0, 0.02, 0.255, 0, TAU); c.fill(); stroke(c, round(0, 0.02, 0.255), INK, 0.026); stroke(c, 'M-.17 .13 Q-.1 .22 .02 .225', '#fdfaf0', 0.03); part(c, 'M-.2 -.2 L.2 -.2 L.17 -.13 L-.17 -.13 Z', o.two || GOLD, { d1: 0.02 }); },
};
