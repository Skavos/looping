// What hangs in the sky of the endless track once in a long while. Painted once in metres (y up, about 6 x 5), shown as it is in every world.
import { drawBike, restPose, contour } from './bikeart.js';
import { INK } from './tin.js';
import { CREAM } from './gallery.js';
import { RIFT } from './rare.js';
const TAU = Math.PI * 2;
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const oval = (c, x, y, a, b, col, t = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); };
const bend = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); c.moveTo(...p[0]); for (const q of p.slice(1)) q.length === 2 ? c.lineTo(...q) : c.quadraticCurveTo(...q); c.closePath(); c.fill(); };
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...p[0]); for (const q of p.slice(1)) q.length === 2 ? c.lineTo(...q) : c.quadraticCurveTo(...q); c.stroke(); };
const cloud = (c, x, y, k, col = '#fdf6e4') => { for (const [a, b, r] of [[-1.1, 0, 0.42], [-0.5, 0.22, 0.58], [0.25, 0.26, 0.64], [0.95, 0.04, 0.46]]) disc(c, x + a * k, y + b * k, r * k, col); c.fillStyle = col; c.beginPath(); c.roundRect(x - 1.5 * k, y - 0.42 * k, 2.9 * k, 0.6 * k, 0.3 * k); c.fill(); };

function teapot(c) {
  line(c, '#d8c9a4', 0.34, [1, 0.5], [2.1, 0.2, 2.3, 1.2]); c.strokeStyle = '#d8c9a4'; c.lineWidth = 0.3; c.beginPath(); c.arc(-1.25, 0.3, 0.75, 0.9, 5.4); c.stroke();
  oval(c, 0, 0, 1.55, 1.25, '#fdf6e4'); oval(c, 0, -0.35, 1.45, 0.85, '#d8c9a4'); oval(c, 0, 0.05, 1.5, 1, '#fdf6e4'); oval(c, 0, 1.12, 0.85, 0.24, '#22395c'); disc(c, 0, 1.45, 0.2, '#22395c'); c.fillStyle = '#cbb98f'; c.beginPath(); c.roundRect(-0.8, -1.4, 1.6, 0.28, 0.1); c.fill();
  for (let i = 0; i < 5; i++) disc(c, Math.cos(i / 5 * TAU + 0.3) * 0.3, -0.05 + Math.sin(i / 5 * TAU + 0.3) * 0.3, 0.2, '#22395c'); disc(c, 0, -0.05, 0.17, '#e9b53c');
}
function ufo(c) {
  poly(c, '#f6e7b4', [-0.7, -0.4], [0.7, -0.4], [1.7, -2.4], [-1.7, -2.4]);
  c.fillStyle = '#93c4ad'; c.beginPath(); c.arc(0, 0.35, 1.05, 0, Math.PI); c.fill(); oval(c, 0.02, 0.62, 0.3, 0.38, '#4b8a4a'); for (const x of [-0.1, 0.14]) oval(c, x, 0.68, 0.07, 0.11, '#1e1712');
  oval(c, 0, 0.1, 2.4, 0.58, '#a9a89c'); oval(c, 0, 0.24, 2.3, 0.4, '#dcd8c8'); for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) disc(c, x, -0.02 - (1 - Math.abs(x) / 2.4) * 0.16, 0.15, '#e9b53c');
}
function whale(c) {
  bend(c, '#4d7f94', [-2.6, 1.5], [-1.9, 1, -1.3, 0.55], [-0.2, 1.75, 1.5, 1.2], [2.7, 0.8, 2.5, -0.2], [2, -1.2, 0.3, -1.2], [-1.4, -1.1, -1.9, 0.1], [-2.6, 0.2, -3, 0.75], [-2.5, 0.9, -2.6, 1.5]);
  bend(c, '#f0e6cc', [2.5, -0.15], [2, -1.2, 0.3, -1.2], [-0.9, -1.15, -1.4, -0.5], [0.4, -0.75, 1.2, -0.3], [1.9, 0, 2.5, -0.15]); bend(c, '#335d70', [0.3, -0.5], [0.4, -1.4, -0.5, -1.8], [-0.4, -1, -0.3, -0.6]); disc(c, 1.75, 0.2, 0.13, '#1e1712'); disc(c, 1.79, 0.25, 0.045, '#fff');
  line(c, '#c6dcd6', 0.14, [1, 1.5], [1, 2.1, 0.55, 2.25]); line(c, '#c6dcd6', 0.14, [1, 1.5], [1, 2.1, 1.45, 2.25]); cloud(c, -0.5, -1.9, 0.75); cloud(c, 1.6, -1.7, 0.5);
}
function ship(c) {
  for (const [x, h, w] of [[-1.2, 2.2, 0.9], [0.2, 2.6, 1.1], [1.5, 2, 0.8]]) { line(c, '#3a4f4b', 0.12, [x, -0.9], [x, h]); bend(c, '#dfe9d2', [x - w * 0.6, h - 0.2], [x + w * 0.6, h - 0.2], [x + w, h - 1, x + w * 0.62, h - 1.75], [x + 0.2, h - 1.5], [x - 0.05, h - 1.95], [x - 0.3, h - 1.55], [x - w * 0.55, h - 1.8], [x - w * 0.1, h - 1, x - w * 0.6, h - 0.2]); }
  bend(c, '#5d8f86', [-2.6, 0.1], [-1.9, 0], [-1.7, -0.5], [1.8, -0.5], [2.7, 0.25], [2.4, -1.4, 1.5, -1.7], [-1.6, -1.7], [-2.4, -1.4, -2.6, 0.1]); line(c, '#b9d2bd', 0.1, [-2, -0.85], [2.2, -0.85]); for (const x of [-1.2, -0.4, 0.4, 1.2]) disc(c, x, -1.22, 0.14, '#f3dc9c');
  poly(c, '#2a3d3a', [0.2, 2.6], [0.95, 2.45], [0.2, 2.25]); cloud(c, -1.2, -2, 0.62, '#fdf6e4'); cloud(c, 0.9, -2, 0.7, '#fdf6e4');
}
function dragon(c) {
  const p = [[-3, -0.6], [-2.4, 1.6, -1.6, 0.4], [-0.9, -0.9, -0.1, 0.5], [0.6, 1.9, 1.3, 0.9]]; for (const [x, y] of [[-2.45, 0.68], [-2, 0.9], [-1.55, 0.62], [-0.35, 0.65], [0.1, 1.15], [0.6, 1.5]]) poly(c, '#e9b53c', [x - 0.22, y - 0.1], [x + 0.22, y - 0.1], [x - 0.05, y + 0.42]);
  line(c, '#3d7a52', 0.72, ...p); line(c, '#ecd2a0', 0.2, ...p.map(q => q.map((v, i) => i % 2 ? v - 0.17 : v))); poly(c, '#c5341f', [-3.1, -0.4], [-3.6, -1.2], [-2.9, -1], [-2.6, -1.5], [-2.7, -0.6]);
  bend(c, '#3d7a52', [1, 1.3], [1.3, 1.95, 2, 1.6], [2.9, 1.4, 2.95, 0.95], [2.8, 0.7, 2.1, 0.75], [1.2, 0.3, 1, 1.3]); line(c, '#fff', 0.07, [2.2, 0.75], [2.28, 0.6]); line(c, '#c5341f', 0.1, [2.9, 0.85], [3.3, 0.8], [3.5, 1]); line(c, '#ecd2a0', 0.12, [1.5, 1.7], [1.2, 2.3, 0.8, 2.3]); line(c, '#ecd2a0', 0.12, [1.75, 1.7], [1.6, 2.4, 1.2, 2.55]); disc(c, 2, 1.3, 0.16, '#fff'); disc(c, 2.05, 1.3, 0.08, '#1e1712');
  for (const [x, y] of [[-1.9, 0.2], [0, 0.3]]) line(c, '#3d7a52', 0.22, [x, y], [x + 0.3, y - 0.8], [x + 0.65, y - 0.75]);
}
function phoenix(c) {
  for (const [col, k] of [['#c5341f', 1], ['#dd7a30', 0.8], ['#e9b53c', 0.56]]) { for (const s of [-1, 1]) bend(c, col, [0, 0.1], [s * 1.2 * k, 1.7 * k, s * 3 * k, 1.9 * k], [s * 2.5 * k, 1.1 * k], [s * 2.6 * k, 0.6 * k], [s * 1.9 * k, 0.3 * k], [s * 1.8 * k, -0.2 * k], [s * 1 * k, -0.2 * k], [0, -0.5 * k]); for (const s of [-0.5, 0, 0.5]) bend(c, col, [-0.18, -0.4], [s * 2.2 * k, -1.4 * k, s * 2.4 * k, -2.5 * k], [s * 1 * k, -1.6 * k, 0.18, -0.4]); }
  oval(c, 0, 0.1, 0.42, 0.85, '#dd7a30'); disc(c, 0.05, 1.12, 0.36, '#dd7a30'); poly(c, '#f3dc9c', [0.32, 1.22], [0.78, 1.05], [0.32, 0.95]); disc(c, 0.16, 1.2, 0.07, '#1e1712'); for (const a of [1.2, 1.6, 2]) line(c, '#e9b53c', 0.09, [0, 1.4], [Math.cos(a) * 0.6, 1.4 + Math.sin(a) * 0.6]);
}
function unicorn(c) {
  ['#c5341f', '#e9b53c', '#4b8a4a', '#22395c'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 0.27; c.lineCap = 'butt'; c.beginPath(); c.arc(0, -2.1, 2.9 - i * 0.26, 0.12, Math.PI - 0.12); c.stroke(); }); cloud(c, -2.4, -1.9, 0.72); cloud(c, 2.5, -1.9, 0.72);
  const W = '#fdf6e4', S = '#d9cdb2', P = '#d98a86'; line(c, S, 0.24, [0.5, 0.75], [1.1, 0.45], [0.95, 0]); line(c, S, 0.24, [-0.8, 0.75], [-1.5, 0.4], [-1.7, -0.05]); for (const [x, u] of [[0.65, 1.45], [-0.65, -1.2]]) line(c, W, 0.25, [x, 0.8], [u, 0.75], [u + 0.1 * Math.sign(x), 0.25]);
  bend(c, P, [-1, 1.35], [-2, 1.7, -2.2, 0.6], [-1.6, 0.9, -1, 0.95]); oval(c, -0.1, 1.05, 1.05, 0.52, W); bend(c, W, [0.35, 1.25], [0.9, 1.7, 1, 2.35], [1.45, 2.4], [1.5, 1.6, 0.95, 0.9]); bend(c, W, [0.95, 2.45], [1.5, 2.6, 2, 2.1], [2.05, 1.85, 1.75, 1.85], [1.35, 2.05, 1.05, 2]); poly(c, W, [1, 2.4], [1.22, 2.42], [1.05, 2.75]); poly(c, '#e9b53c', [1.28, 2.42], [1.46, 2.36], [1.75, 3.15]);
  bend(c, P, [1.05, 2.5], [0.5, 2.4, 0.5, 1.75], [0.2, 1.7, 0, 1.4], [0.6, 1.5, 0.95, 2.05]); disc(c, 1.5, 2.2, 0.07, '#1e1712');
}
function gold(c) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly(c, i % 2 ? '#f3dc9c' : '#eec35a', [0, 0.2], [Math.cos(a) * 2.6, 0.2 + Math.sin(a) * 2.6], [Math.cos(a + 0.3) * 2.6, 0.2 + Math.sin(a + 0.3) * 2.6]); } disc(c, 0, 0.2, 1.75, '#f8ebc0');
  c.save(); c.translate(-0.05, -0.75); c.scale(1.35, 1.35); drawBike(c, restPose('flitzer'), { bike: 'flitzer', design: 'gold' }); c.restore(); cloud(c, 0.1, -1.45, 1);
}
const PAINT = { teekanne: teapot, ufo, wal: whale, schiff: ship, drache: dragon, phoenix, einhorn: unicorn, gold };
export const HALF = [3.9, 3.4]; // a picture reaches so far from its middle
export const pictureOf = (id, res) => { // drawn like the toys: an ink line, then a pale edge
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.ceil(HALF[0] * 2 * res); cv.height = Math.ceil(HALF[1] * 2 * res); c.setTransform(res, 0, 0, -res, HALF[0] * res, HALF[1] * res);
  if (id === RIFT) { for (const [k, col] of [[1, '#7b2fbf'], [0.72, '#ff4fa0'], [0.4, '#8ff6ff']]) poly(c, col, [-0.5 * k, 3 * k], [0.7 * k, 1.5 * k], [0.2 * k, 0.9 * k], [1.3 * k, -0.4 * k], [0.4 * k, -0.9 * k], [0.7 * k, -3 * k], [-0.8 * k, -1.2 * k], [-0.3 * k, -0.6 * k], [-1.3 * k, 0.6 * k], [-0.4 * k, 1.3 * k]); }
  else PAINT[id](c); return contour(contour(cv, res, INK), res, CREAM);
};
