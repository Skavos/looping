// Three worlds made of things to draw and play with: a sketchbook, a pinball table, a blackboard. Colours are named by their ink, from 0 dark to 5 bright (inks.js).
import { box, disc, poly } from './regions.js';
const TAU = Math.PI * 2;
export const I = k => { const v = Math.round((k + 0.5) / 6 * 255); return `rgb(${v},${v},${v})`; };
const stroke = (c, k, w, ...pts) => { c.strokeStyle = I(k); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const ring = (c, x, y, r, k, w, from = 0, to = TAU) => { c.strokeStyle = I(k); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, from, to); c.stroke(); };
const shape = (c, pts, fill, line, w) => { poly(c, pts, I(fill)); stroke(c, line, w, ...pts, pts[0]); };
const star = (c, x, y, r, k, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(c, p, I(k)); };
const wave = (x, y, w, h, n) => Array.from({ length: n * 12 + 1 }, (_, i) => [x + w * i / (n * 12), y - Math.sin(i / 12 * TAU) * h]);

// ---------- sketchbook ----------
function farBlock(c, W, H) {
  c.fillStyle = I(5); c.fillRect(0, 0, W, H); c.fillStyle = I(4);
  for (let x = 20; x < W; x += 64) c.fillRect(x, 0, 2, H); for (let y = 24; y < H; y += 64) c.fillRect(0, y, W, 2);
  for (let k = 0; k < W; k += 1240) {
    ring(c, k + 180, 130, 44, 3, 8); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; stroke(c, 3, 8, [k + 180 + Math.cos(a) * 64, 130 + Math.sin(a) * 64], [k + 180 + Math.cos(a) * 88, 130 + Math.sin(a) * 88]); }
    stroke(c, 1, 7, [k - 40, 470], [k + 150, 300], [k + 235, 385], [k + 380, 230], [k + 560, 420], [k + 650, 350], [k + 760, 470]); stroke(c, 1, 7, [k + 322, 292], [k + 352, 312], [k + 384, 286], [k + 412, 314], [k + 432, 286]); // mountains with snow
    c.strokeStyle = I(1); c.lineWidth = 7; c.beginPath(); c.moveTo(k + 560, 150); for (const [x, y, r] of [[600, 132, 34], [660, 112, 42], [724, 130, 34]]) c.arc(k + x, y, r, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(k + 762, 150); c.closePath(); c.stroke();
    const X = k + 960, Y = 190; ring(c, X, Y, 74, 2, 8); stroke(c, 2, 8, [X - 52, Y + 54], [X - 20, Y + 122]); stroke(c, 2, 8, [X + 52, Y + 54], [X + 20, Y + 122]); stroke(c, 2, 7, [X - 32, Y - 66], [X - 24, Y + 70]); stroke(c, 2, 7, [X + 32, Y - 66], [X + 24, Y + 70]); stroke(c, 2, 8, [X - 22, Y + 124], [X + 22, Y + 124], [X + 17, Y + 156], [X - 17, Y + 156], [X - 22, Y + 124]); // balloon
  }
}
function midBlock(c, W, H, R) {
  for (let x = 60, i = 0; x < W; x += 330 + R() * 260, i++) {
    if (i % 3 === 0) { shape(c, [[x, H], [x, H - 92], [x + 116, H - 92], [x + 116, H]], 5, 1, 6); shape(c, [[x - 16, H - 92], [x + 58, H - 160], [x + 132, H - 92]], 2, 1, 6); shape(c, [[x + 42, H], [x + 42, H - 48], [x + 74, H - 48], [x + 74, H]], 3, 1, 5); }
    else if (i % 3 === 1) { stroke(c, 1, 8, [x + 40, H], [x + 40, H - 70]); disc(c, x + 40, H - 118, 56, I(5)); ring(c, x + 40, H - 118, 56, 1, 6); ring(c, x + 26, H - 124, 18, 1, 5, 0.4, 2.6); ring(c, x + 60, H - 106, 16, 1, 5, 0.4, 2.6); }
    else { const y = H - 34; for (let p = 0; p < 3; p++) shape(c, [[x + 30 - 40 + p * 8, y - p * 40], [x + 30, y - 62 - p * 40], [x + 30 + 40 - p * 8, y - p * 40]], 5, 1, 6); stroke(c, 1, 8, [x + 30, H], [x + 30, y]); }
  }
}
const pencil = c => { c.save(); c.rotate(0.32); box(c, -0.32, 0.9, 0.64, 3.7, 0, I(3)); box(c, 0.08, 0.9, 0.24, 3.7, 0, I(2)); poly(c, [[-0.32, 0.92], [0.32, 0.92], [0, 0]], I(5)); poly(c, [[-0.1, 0.3], [0.1, 0.3], [0, 0]], I(0)); box(c, -0.32, 4.5, 0.64, 0.3, 0, I(4)); box(c, -0.32, 4.78, 0.64, 0.5, 0.12, I(2)); c.restore(); };
const rubber = c => { poly(c, [[-1.5, 0], [0.9, 0], [1.5, 1.05], [-0.9, 1.05]], I(5)); poly(c, [[-0.3, 0], [0.9, 0], [1.5, 1.05], [0.3, 1.05]], I(1)); };
const ruler = c => { c.save(); c.rotate(-0.12); box(c, -2.6, 0.3, 5.2, 0.8, 0.05, I(3)); for (let i = 0; i < 11; i++) box(c, -2.4 + i * 0.47, 0.75, 0.07, i % 5 ? 0.2 : 0.35, 0, I(0)); c.restore(); };
const boat = c => { poly(c, [[-2, 1.1], [2, 1.1], [1.1, 0], [-1.1, 0]], I(5)); poly(c, [[-0.9, 1.1], [0.9, 1.1], [0, 2.7]], I(4)); poly(c, [[0, 1.1], [0.9, 1.1], [0, 2.7]], I(5)); stroke(c, 1, 0.1, [-2, 1.1], [2, 1.1], [1.1, 0], [-1.1, 0], [-2, 1.1]); stroke(c, 1, 0.1, [-0.9, 1.1], [0, 2.7], [0.9, 1.1]); };
const sharpener = c => { box(c, -0.9, 0, 1.8, 1.2, 0.08, I(2)); poly(c, [[-0.7, 1.2], [0.7, 1.2], [0.4, 0.35], [-0.4, 0.35]], I(4)); disc(c, 0, 0.75, 0.13, I(0)); };

// ---------- pinball ----------
function farFlipper(c, W, H) {
  c.fillStyle = I(1); c.fillRect(0, 0, W, H);
  for (let k = 0; k < W; k += 1300) {
    for (const [r, q] of [[330, 0], [250, 1], [170, 0]]) disc(c, k + 300, H * 0.62, r, I(q)); ring(c, k + 300, H * 0.62, 210, 3, 10); star(c, k + 300, H * 0.62, 120, 2); star(c, k + 300, H * 0.62, 62, 4);
    poly(c, [[k + 700, H], [k + 860, H], [k + 1160, 0], [k + 1000, 0]], I(0)); for (let i = 0; i < 4; i++) { const x = k + 815 + i * 66, y = H - 100 - i * 120; poly(c, [[x - 34, y + 22], [x + 6, y + 40], [x + 22, y - 34]], I(3)); }
    for (let i = 0; i < 3; i++) star(c, k + 690 + i * 108, 116 - i * 22, 40, i === 1 ? 4 : 2);
    ring(c, k + 1210, H * 0.72, 90, 0, 26, Math.PI, TAU); ring(c, k + 1210, H * 0.72, 90, 2, 10, Math.PI, TAU);
  }
}
function midFlipper(c, W, H, R) {
  for (let x = 90, i = 0; x < W; x += 420 + R() * 300, i++) {
    if (i % 3 === 0) { box(c, x - 14, H - 66, 28, 66, 0, I(0)); box(c, x - 64, H - 104, 128, 44, 22, I(2)); box(c, x - 46, H - 118, 92, 22, 11, I(5)); } // a bumper
    else if (i % 3 === 1) { stroke(c, 0, 26, [x, H - 34], [x + 104, H - 86]); stroke(c, 3, 14, [x, H - 34], [x + 104, H - 86]); disc(c, x, H - 34, 11, I(0)); } // a flipper
    else for (let k = 0; k < 4; k++) { box(c, x + k * 40, H - 84, 30, 84, 3, I(0)); box(c, x + k * 40 + 4, H - 80, 22, 40, 2, I(k % 2 ? 4 : 2)); } // drop targets
  }
}
const mushroom = c => { box(c, -0.45, 0, 0.9, 1.1, 0.05, I(5)); box(c, -1.35, 1.05, 2.7, 0.8, 0.4, I(2)); box(c, -1, 1.65, 2, 0.45, 0.22, I(4)); };
const paddle = c => { stroke(c, 5, 0.75, [-1.4, 0.5], [1.5, 1.5]); stroke(c, 2, 0.45, [-1.4, 0.5], [1.5, 1.5]); disc(c, -1.4, 0.5, 0.2, I(0)); };
const marble = c => { disc(c, 0, 1, 1, I(4)); disc(c, -0.3, 1.35, 0.3, I(5)); };
const plunger = c => { for (let i = 0; i < 6; i++) stroke(c, i % 2 ? 4 : 5, 0.16, [-0.45, 0.35 + i * 0.36], [0.45, 0.53 + i * 0.36]); box(c, -0.7, 2.5, 1.4, 0.35, 0.1, I(2)); box(c, -0.7, 0, 1.4, 0.3, 0.1, I(2)); };
const targets = c => { for (let i = 0; i < 3; i++) { box(c, -1.5 + i * 1.05, 0, 0.9, 2.2, 0.08, I(5)); disc(c, -1.05 + i * 1.05, 1.45, 0.3, I(i === 1 ? 3 : 2)); } };

// ---------- blackboard ----------
function farTafel(c, W, H) {
  c.fillStyle = I(1); c.fillRect(0, 0, W, H); c.lineCap = 'round';
  for (let k = 0; k < W; k += 1360) {
    for (const [x, y, w] of [[60, 90, 420], [700, 250, 520], [260, 430, 380]]) { c.strokeStyle = I(2); c.lineWidth = 86; c.beginPath(); c.moveTo(k + x, y); c.quadraticCurveTo(k + x + w / 2, y - 46, k + x + w, y + 14); c.stroke(); } // wiped with a sponge
    const w = 6; stroke(c, 5, w, [k + 90, 330], [k + 90, 90]); stroke(c, 5, w, [k + 60, 250], [k + 430, 250]); stroke(c, 4, w + 1, ...wave(k + 90, 250, 310, 84, 1.5 * 1 | 0 || 1)); // a sine
    const A = [k + 560, 330], B = [k + 700, 330], C = [k + 700, 226]; stroke(c, 5, w, A, B, C, A); stroke(c, 5, w, B, [k + 804, 330], [k + 804, 226], C); stroke(c, 5, w, A, [k + 560, 470], [k + 700, 470], B); stroke(c, 4, w, A, [k + 456, 190], [k + 596, 86], C); // Pythagoras
    const X = k + 980, Y = 400; stroke(c, 5, w, [X, Y], [X + 130, Y - 130], [X, Y - 130], [X + 65, Y - 210], [X + 130, Y - 130], [X + 130, Y], [X, Y - 130], [X, Y], [X + 130, Y]); // the house drawn in one line
    ring(c, k + 1010, 100, 58, 4, w); stroke(c, 5, w, [k + 1010, 100], [k + 1056, 64]); disc(c, k + 1010, 100, 6, I(5)); stroke(c, 5, w, [k + 1200, 330], [k + 1200, 230], [k + 1250, 190], [k + 1340, 190], [k + 1340, 290], [k + 1290, 330], [k + 1200, 330]); stroke(c, 5, w, [k + 1200, 230], [k + 1290, 230], [k + 1290, 330]); stroke(c, 5, w, [k + 1290, 230], [k + 1340, 190]); // a cube
  }
}
const chalk = c => { box(c, -1.6, 0, 1.9, 0.5, 0.12, I(5)); c.save(); c.translate(0.6, 0); c.rotate(0.12); box(c, 0, 0, 1.5, 0.5, 0.12, I(4)); c.restore(); box(c, -0.9, 0.5, 1.7, 0.5, 0.12, I(3)); };
const sponge = c => { box(c, -1.5, 0, 3, 1.4, 0.3, I(4)); for (const [x, y, r] of [[-0.9, 0.9, 0.2], [0, 0.5, 0.26], [0.8, 1, 0.18], [-0.4, 1.1, 0.12]]) disc(c, x, y, r, I(3)); };
const apple = c => { disc(c, -0.45, 1.05, 0.98, I(4)); disc(c, 0.45, 1.05, 0.98, I(3)); stroke(c, 0, 0.14, [0, 1.8], [0.15, 2.6]); c.fillStyle = I(2); c.beginPath(); c.ellipse(0.62, 2.45, 0.5, 0.2, 0.4, 0, TAU); c.fill(); };
const globe = c => { box(c, -0.9, 0, 1.8, 0.25, 0.1, I(3)); box(c, -0.1, 0.2, 0.2, 0.7, 0, I(3)); disc(c, 0, 2.1, 1.25, I(2)); c.save(); c.beginPath(); c.arc(0, 2.1, 1.25, 0, TAU); c.clip(); for (const [x, y, a, b] of [[-0.7, 2.6, 0.7, 0.5], [0.6, 1.8, 0.6, 0.8], [-0.4, 1.2, 0.4, 0.4]]) { c.fillStyle = I(4); c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, TAU); c.fill(); } c.restore(); ring(c, 0, 2.1, 1.45, 3, 0.12, -1.2, 1.9); };
const setsquare = c => { poly(c, [[-2, 0], [2, 0], [0, 2]], I(4)); poly(c, [[-0.95, 0.42], [0.95, 0.42], [0, 1.36]], I(1)); for (let i = 0; i < 9; i++) box(c, -1.6 + i * 0.4, 0, 0.06, 0.2, 0, I(0)); };

export const SHEETS = {
  block: { far: farBlock, mid: midBlock, props: [pencil, rubber, ruler, boat, sharpener], floor: [I(4), I(4), I(1)], pattern: 'boards', track: { line: '#2b4c9b', top: '#9db9f0', under: '#152450', boost: '#e2674a', spring: '#e2674a' } },
  flipper: { far: farFlipper, mid: midFlipper, props: [mushroom, paddle, marble, plunger, targets], floor: [I(0), I(1), I(3)], pattern: 'rug', track: { line: '#ffcf55', top: '#fff6d8', under: '#4c1d14', boost: '#ff6f61', spring: '#ff5a7a' } },
  tafel: { far: farTafel, props: [chalk, sponge, apple, globe, setsquare], floor: [I(3), I(3), I(4)], pattern: 'boards', track: { line: '#f7f4e6', top: '#ffffff', under: '#0b1a14', boost: '#ffc85a', spring: '#ff8f7a' } },
};
