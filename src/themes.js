// Three rooms. far() paints the blurred back wall in pixels, props stand on the floor in metres (y up).
import { shade } from './bikeart.js';
import { REGIONS as X } from './regions.js';
import { PLACES as Y } from './places.js';
import { REALMS as Z } from './realms.js';
import { SHEETS as S } from './sheets.js';
const TAU = Math.PI * 2;

const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
// a box standing on the floor with a top and a right side
function brick3(c, x, y, w, h, d, col) {
  const dx = d * 0.5, dy = d * 0.34;
  poly(c, [[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], shade(col, -0.32));
  poly(c, [[x, y + h], [x + dx, y + h + dy], [x + w + dx, y + h + dy], [x + w, y + h]], shade(col, 0.28));
  c.fillStyle = col; c.fillRect(x, y, w, h);
}

const books = (c, R) => {
  const cols = ['#d23f31', '#f4c430', '#2f6fb7', '#f4f1ea', '#3b8b5a', '#7b4ba0'];
  let y = 0; const n = 2 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) {
    const w = 3.6 - i * 0.25 + R() * 0.6, h = 0.45 + R() * 0.35, x = -w / 2 + (R() - 0.5) * 0.5, col = cols[Math.floor(R() * cols.length)];
    brick3(c, x, y, w, h, 1.6, col);
    c.fillStyle = shade(col, -0.18); c.fillRect(x, y, 0.22, h);
    c.fillStyle = shade(col, 0.55); c.fillRect(x + 0.6, y + h * 0.36, w * 0.4, h * 0.26);
    y += h;
  }
};
const cubes = (c, R) => {
  const cols = ['#d23f31', '#f4c430', '#2f6fb7', '#3b8b5a'], s = 1.25;
  const cell = (x, y, i) => {
    const col = cols[i % 4]; brick3(c, x, y, s, s, 1.1, '#efd3a0');
    c.strokeStyle = col; c.lineWidth = 0.12; c.strokeRect(x + 0.14, y + 0.14, s - 0.28, s - 0.28);
    c.save(); c.translate(x + s / 2, y + s / 2); c.scale(0.045, -0.045); c.fillStyle = col; c.font = '17px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCDEFGK'[i % 8], 0, 1); c.restore();
  };
  const o = Math.floor(R() * 8);
  cell(-1.5, 0, o); cell(0.1, 0, o + 1); cell(-0.7, s, o + 2); if (R() > 0.4) cell(-0.55, s * 2, o + 3);
};
const ball = c => {
  disc(c, 0, 1.3, 1.3, '#d23f31');
  c.save(); c.beginPath(); c.arc(0, 1.3, 1.3, 0, TAU); c.clip();
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.ellipse(0, 1.3, 0.55, 1.3, 0.5, 0, TAU); c.fill();
  c.fillStyle = '#2f6fb7'; c.beginPath(); c.ellipse(1.1, 0.6, 0.7, 1.2, 0.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0.5, 0.3, 1.8, 0.9, 0.3, 0, TAU); c.fill();
  c.restore(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-0.5, 1.95, 0.3, 0.18, 0.6, 0, TAU); c.fill();
};
const crayons = (c, R) => {
  const cols = ['#d23f31', '#f4c430', '#3b8b5a', '#2f6fb7', '#f08bb4'];
  for (let i = 0; i < 5; i++) {
    c.save(); c.translate(-0.8 + i * 0.4, 1.6); c.rotate((2 - i) * 0.1 + (R() - 0.5) * 0.1);
    const col = cols[i], h = 2.2 + R() * 0.8; box(c, -0.19, 0, 0.38, h, 0.03, col); c.fillStyle = shade(col, -0.25); c.fillRect(0.05, 0, 0.14, h);
    poly(c, [[-0.19, h], [0.19, h], [0, h + 0.5]], '#efd3a0'); poly(c, [[-0.07, h + 0.31], [0.07, h + 0.31], [0, h + 0.5]], col); c.restore();
  }
  box(c, -1.15, 0, 2.3, 2, 0.12, '#f4f1ea'); c.fillStyle = '#2f6fb7'; c.fillRect(-1.15, 0.7, 2.3, 0.6); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0.55, 0, 0.6, 2);
};
const rocket = c => {
  poly(c, [[-1.3, 0], [-0.5, 1.7], [-0.5, 0.5]], '#d23f31'); poly(c, [[1.3, 0], [0.5, 1.7], [0.5, 0.5]], shade('#d23f31', -0.3));
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(-0.65, 0.4); c.bezierCurveTo(-1, 2.6, -0.5, 4, 0, 4.8); c.bezierCurveTo(0.5, 4, 1, 2.6, 0.65, 0.4); c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0.25, 0, 1, 5); c.fillStyle = '#d23f31'; c.fillRect(-1, 3.7, 2, 1.2); c.fillRect(-1, 0.4, 2, 0.25); c.restore();
  disc(c, 0, 2.6, 0.42, '#d23f31'); disc(c, 0, 2.6, 0.3, '#8fd3e8');
};

const mug = (c, R) => {
  const col = ['#d8402f', '#f4f1ea', '#2d7f86'][Math.floor(R() * 3)];
  c.strokeStyle = shade(col, -0.2); c.lineWidth = 0.32; c.beginPath(); c.ellipse(1.35, 1.35, 0.7, 0.75, 0, 0, TAU); c.stroke();
  box(c, -1.35, 0, 2.7, 2.7, 0.3, col); c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(0.6, 0.1, 0.75, 2.5);
  c.fillStyle = shade(col, 0.35); c.beginPath(); c.ellipse(0, 2.7, 1.35, 0.34, 0, 0, TAU); c.fill(); c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(0, 2.68, 1.15, 0.25, 0, 0, TAU); c.fill();
  c.fillStyle = shade(col, col === '#f4f1ea' ? -0.55 : 0.75); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-0.85 + i * 0.62, 1.35, 0.17, 0, TAU); c.fill(); }
};
const jar = (c, R) => {
  box(c, -1.1, 0, 2.2, 3.5, 0.3, 'rgba(225,240,240,.55)');
  c.save(); c.beginPath(); c.roundRect(-0.98, 0.1, 1.96, 2.6, 0.2); c.clip();
  const pasta = R() > 0.5; c.fillStyle = pasta ? '#e9b64a' : '#a5492a'; c.fillRect(-1, 0, 2, 2.6);
  for (let i = 0; i < 40; i++) { c.fillStyle = pasta ? (i % 2 ? '#f6d27c' : '#cf9530') : (i % 2 ? '#c9623c' : '#7f3218'); c.beginPath(); c.ellipse(-0.9 + R() * 1.8, 0.15 + R() * 2.4, 0.2, 0.09, R() * 3, 0, TAU); c.fill(); }
  c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-0.8, 0.4, 0.16, 2.6); box(c, -1.15, 3.4, 2.3, 0.55, 0.1, '#d8402f'); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0.5, 3.4, 0.65, 0.55);
};
const lemon = c => {
  c.fillStyle = '#f7d21e'; c.beginPath(); c.moveTo(-1.7, 0.95); c.quadraticCurveTo(-1.3, 1.1, -1.1, 1.5); c.quadraticCurveTo(0, 2.4, 1.1, 1.4); c.quadraticCurveTo(1.35, 1.1, 1.7, 1); c.quadraticCurveTo(1.35, 0.8, 1.1, 0.45); c.quadraticCurveTo(0, -0.5, -1.1, 0.45); c.quadraticCurveTo(-1.3, 0.85, -1.7, 0.95); c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(180,110,0,.25)'; c.beginPath(); c.ellipse(0.3, 0.1, 1.8, 0.7, 0.1, 0, TAU); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-0.4, 1.55, 0.4, 0.14, 0.15, 0, TAU); c.fill();
  c.fillStyle = '#3b8b3a'; c.beginPath(); c.ellipse(-1.75, 1.35, 0.5, 0.2, 0.7, 0, TAU); c.fill();
};
const carton = c => {
  brick3(c, -1.35, 0, 2.7, 4.1, 1.3, '#2d7f86'); disc(c, 0, 2.2, 1, '#f4f1ea');
  for (let i = 0; i < 7; i++) { c.strokeStyle = i % 2 ? '#f2a01e' : '#d8402f'; c.lineWidth = 0.13; c.beginPath(); c.arc(-0.5 + (i % 3) * 0.5, 1.7 + Math.floor(i / 3) * 0.5, 0.17, 0, TAU); c.stroke(); }
  c.save(); c.translate(0, 3.6); c.scale(0.03, -0.03); c.fillStyle = '#f7d21e'; c.font = '20px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RINGE', 0, 0); c.restore();
};
const shaker = c => { box(c, -0.75, 0, 1.5, 2.2, 0.2, '#f4f1ea'); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0.3, 0, 0.45, 2.2); c.fillStyle = '#aeb4bd'; c.beginPath(); c.arc(0, 2.15, 0.75, 0, Math.PI); c.fill(); for (const x of [-0.3, 0, 0.3]) disc(c, x, 2.55, 0.06, '#40444d'); c.save(); c.translate(0, 1.1); c.scale(0.05, -0.05); c.fillStyle = '#d8402f'; c.font = '18px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S', 0, 0); c.restore(); };

const clock = c => { box(c, -1.8, 0, 3.6, 1.9, 0.35, '#2d3566'); box(c, -1.55, 0.3, 3.1, 1.3, 0.15, '#0c0f22'); c.save(); c.translate(0, 0.94); c.scale(0.04, -0.04); c.fillStyle = '#ff6a5a'; c.font = '27px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('23:47', 0, 1); c.restore(); };
const lamp = c => {
  const g = c.createRadialGradient(0, 2.4, 0.4, 0, 2.4, 3.3); g.addColorStop(0, 'rgba(255,170,90,.55)'); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(-3.3, -0.9, 6.6, 6.6);
  box(c, -0.5, 0, 1, 1.9, 0.3, '#ffe2b8'); c.fillStyle = '#ff8f5a'; c.beginPath(); c.moveTo(-1.9, 1.7); c.quadraticCurveTo(-1.7, 3.6, 0, 3.6); c.quadraticCurveTo(1.7, 3.6, 1.9, 1.7); c.quadraticCurveTo(0, 1.35, -1.9, 1.7); c.fill();
  disc(c, -0.9, 2.4, 0.28, '#ffe9cc'); disc(c, 0.3, 2.9, 0.33, '#ffe9cc'); disc(c, 1.1, 2.2, 0.22, '#ffe9cc');
};
const robot = c => {
  const b = '#434c86'; box(c, -0.75, 0, 0.55, 0.8, 0.08, shade(b, -0.3)); box(c, 0.2, 0, 0.55, 0.8, 0.08, shade(b, -0.4)); box(c, -1.05, 0.7, 2.1, 1.7, 0.15, b); box(c, -1.5, 1, 0.4, 1.2, 0.15, shade(b, -0.2)); box(c, 1.1, 1, 0.4, 1.2, 0.15, shade(b, -0.35));
  box(c, -0.85, 2.55, 1.7, 1.2, 0.2, shade(b, 0.12)); disc(c, -0.38, 3.2, 0.2, '#b6f24a'); disc(c, 0.38, 3.2, 0.2, '#b6f24a'); box(c, -0.45, 1.3, 0.9, 0.5, 0.05, '#0c0f22'); for (let i = 0; i < 3; i++) disc(c, -0.28 + i * 0.28, 1.55, 0.08, ['#ff6a5a', '#ffd23e', '#b6f24a'][i]);
  c.strokeStyle = b; c.lineWidth = 0.08; c.beginPath(); c.moveTo(0, 3.75); c.lineTo(0, 4.2); c.stroke(); disc(c, 0, 4.25, 0.14, '#ff6a5a');
};
const nightBooks = (c, R) => { let y = 0; for (let i = 0; i < 3; i++) { const w = 3.4 - i * 0.3, col = ['#3a4279', '#544486', '#2f5278'][i]; brick3(c, -w / 2 + (R() - 0.5) * 0.4, y, w, 0.55, 1.4, col); y += 0.55; } };
const planet = c => { c.strokeStyle = '#6d74b8'; c.lineWidth = 0.14; c.beginPath(); c.moveTo(0, 0.2); c.lineTo(0, 1); c.stroke(); box(c, -0.8, 0, 1.6, 0.25, 0.1, '#6d74b8'); disc(c, 0, 2.1, 1.15, '#4a7fb0'); c.save(); c.beginPath(); c.arc(0, 2.1, 1.15, 0, TAU); c.clip(); c.fillStyle = '#5fae7d'; for (const [x, y, a, b] of [[-0.5, 2.6, 0.6, 0.4], [0.4, 1.8, 0.45, 0.6], [-0.7, 1.5, 0.35, 0.25]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.4, 0, TAU); c.fill(); } c.fillStyle = 'rgba(10,12,40,.42)'; c.beginPath(); c.arc(0.6, 1.8, 1.25, 0, TAU); c.fill(); c.restore(); };

// ---- back walls, drawn small and stretched, which gives the soft focus ----
function farRoom(c, W, H) {
  c.fillStyle = '#2b8f98'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#34a0a8'; for (let x = 0; x < W; x += 44) c.fillRect(x, 0, 20, H);
  for (let k = 0; k < W; k += 900) {
    poly(c, [[k + 330, H * 0.95], [k + 520, H * 0.95], [k + 330, H * 0.2], [k + 170, H * 0.2]], 'rgba(255,240,190,.22)');
    box(c, k + 60, H * 0.06, 190, H * 0.44, 6, '#f4f1ea'); box(c, k + 72, H * 0.085, 80, H * 0.39, 2, '#bfe6f2'); box(c, k + 158, H * 0.085, 80, H * 0.39, 2, '#cdeef7');
    disc(c, k + 120, H * 0.38, 34, '#8fcf9a'); disc(c, k + 195, H * 0.42, 44, '#7bc189');
    poly(c, [[k + 36, H * 0.03], [k + 104, H * 0.03], [k + 78, H * 0.3], [k + 50, H * 0.56], [k + 34, H * 0.56]], '#f2b33d'); poly(c, [[k + 206, H * 0.03], [k + 274, H * 0.03], [k + 276, H * 0.56], [k + 258, H * 0.56], [k + 232, H * 0.3]], '#e5a02c');
    box(c, k + 430, H * 0.34, 330, 14, 2, '#f0c98b'); c.fillStyle = 'rgba(0,40,50,.22)'; c.fillRect(k + 436, H * 0.34 + 14, 318, 9);
    const cols = ['#d23f31', '#f4c430', '#f4f1ea', '#e67a34', '#3f5fa8', '#d23f31', '#f4f1ea', '#f4c430'];
    cols.forEach((col, i) => box(c, k + 448 + i * 17, H * 0.34 - 58 - (i * 37 % 22), 15, 58 + (i * 37 % 22), 1, col));
    disc(c, k + 640, H * 0.34 - 38, 27, '#4f8fd0'); c.strokeStyle = '#f0c98b'; c.lineWidth = 5; c.beginPath(); c.arc(k + 640, H * 0.34 - 38, 33, -1.2, 1.9); c.stroke(); box(c, k + 620, H * 0.34 - 7, 40, 7, 2, '#c98f4d');
    box(c, k + 696, H * 0.34 - 46, 46, 46, 5, '#d23f31'); disc(c, k + 719, H * 0.34 - 23, 13, '#f4c430');
    box(c, k + 480, H * 0.5, 120, 90, 2, '#f4f1ea'); disc(c, k + 520, H * 0.5 + 34, 16, '#f4c430'); poly(c, [[k + 545, H * 0.5 + 76], [k + 570, H * 0.5 + 30], [k + 595, H * 0.5 + 76]], '#d23f31');
    box(c, k + 660, H * 0.62, 300, H * 0.4, 14, '#e67a34'); box(c, k + 640, H * 0.72, 330, H * 0.3, 18, '#f4f1ea'); box(c, k + 676, H * 0.63, 110, 46, 20, '#ffd98a');
    ['#d23f31', '#f4c430', '#f4f1ea', '#e67a34', '#3f5fa8', '#f4c430', '#d23f31'].forEach((col, i) => { const x = k + 300 + i * 34, y = 16 + Math.sin(i / 6 * Math.PI) * 26; poly(c, [[x, y], [x + 26, y + 2], [x + 12, y + 34]], col); });
  }
}
function farKitchen(c, W, H) {
  c.fillStyle = '#f2bd2f'; c.fillRect(0, 0, W, H);
  const s = 46; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { c.fillStyle = (x / s * 7 + y / s * 3) % 5 < 1 ? '#fbe08a' : '#f7cb4c'; c.fillRect(x + 2, y + 2, s - 4, s - 4); }
  for (let k = 0; k < W; k += 940) {
    box(c, k + 40, H * 0.3, 360, 13, 2, '#8c4a2c'); c.fillStyle = 'rgba(120,70,0,.2)'; c.fillRect(k + 46, H * 0.3 + 13, 348, 10);
    ['#d8402f', '#f4f1ea', '#2d7f86', '#d8402f'].forEach((col, i) => { box(c, k + 60 + i * 54, H * 0.3 - 62, 42, 62, 8, col); box(c, k + 58 + i * 54, H * 0.3 - 74, 46, 14, 3, shade(col, -0.25)); });
    c.strokeStyle = '#f4f1ea'; for (let i = 0; i < 3; i++) { c.lineWidth = 7; c.beginPath(); c.arc(k + 310 + i * 9, H * 0.3 - 32, 30, 0, TAU); c.stroke(); }
    c.strokeStyle = '#5a4635'; c.lineWidth = 6; c.beginPath(); c.moveTo(k + 60, H * 0.44); c.lineTo(k + 390, H * 0.44); c.stroke();
    [[90, 34, '#3d4450'], [190, 26, '#c4552f'], [280, 38, '#3d4450'], [365, 22, '#c4552f']].forEach(([x, r, col]) => { c.lineWidth = 8; c.strokeStyle = col; c.beginPath(); c.moveTo(k + x, H * 0.44); c.lineTo(k + x, H * 0.44 + 56); c.stroke(); disc(c, k + x, H * 0.44 + 56 + r, r, col); disc(c, k + x - 4, H * 0.44 + 54 + r, r * 0.72, shade(col, 0.14)); });
    box(c, k + 500, H * 0.05, 220, H * 0.42, 6, '#f4f1ea'); box(c, k + 512, H * 0.07, 196, H * 0.38, 2, '#a9dcec'); disc(c, k + 650, H * 0.17, 24, '#fff6cf'); disc(c, k + 560, H * 0.45, 60, '#6fb56b'); disc(c, k + 660, H * 0.47, 50, '#83c57b'); c.fillStyle = '#f4f1ea'; c.fillRect(k + 606, H * 0.05, 9, H * 0.42); c.fillRect(k + 500, H * 0.24, 220, 9); box(c, k + 488, H * 0.46, 244, 14, 2, '#fff');
    poly(c, [[k + 494, H * 0.03], [k + 726, H * 0.03], [k + 716, H * 0.14], [k + 504, H * 0.14]], '#d8402f'); for (let i = 0; i < 6; i++) disc(c, k + 522 + i * 35, H * 0.14, 17, i % 2 ? '#d8402f' : '#f4f1ea');
    box(c, k + 770, H * 0.12, 150, H * 0.95, 22, '#2d7f86'); c.fillStyle = 'rgba(0,30,40,.2)'; c.fillRect(k + 890, H * 0.14, 30, H); c.fillStyle = '#1f5f65'; c.fillRect(k + 770, H * 0.42, 150, 6); box(c, k + 784, H * 0.26, 9, 60, 4, '#f4f1ea'); box(c, k + 784, H * 0.47, 9, 80, 4, '#f4f1ea'); box(c, k + 826, H * 0.2, 40, 34, 2, '#f4f1ea');
  }
}
function farNight(c, W, H, R) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#171b45'); g.addColorStop(1, '#2a2a66'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.025)'; for (let x = 0; x < W; x += 44) c.fillRect(x, 0, 20, H);
  for (let k = 0; k < W; k += 900) {
    poly(c, [[k + 420, H], [k + 640, H], [k + 330, H * 0.12], [k + 150, H * 0.12]], 'rgba(150,180,255,.10)');
    box(c, k + 60, H * 0.06, 200, H * 0.46, 6, '#3c4383'); box(c, k + 72, H * 0.085, 84, H * 0.41, 2, '#0e1440'); box(c, k + 163, H * 0.085, 85, H * 0.41, 2, '#0e1440');
    disc(c, k + 200, H * 0.19, 27, '#f5efcf'); disc(c, k + 191, H * 0.175, 6, '#dcd4ab'); disc(c, k + 208, H * 0.21, 4, '#dcd4ab');
    for (let i = 0; i < 5; i++) disc(c, k + 78 + R() * 166, H * 0.1 + R() * H * 0.34, 2 + R() * 1.6, '#cfd8ff');
    box(c, k + 430, H * 0.36, 320, 13, 2, '#3a3f78'); for (let i = 0; i < 9; i++) box(c, k + 446 + i * 18, H * 0.36 - 56 - (i * 31 % 24), 15, 56 + (i * 31 % 24), 1, ['#30356b', '#474384', '#2c4a72'][i % 3]);
    disc(c, k + 680, H * 0.36 - 30, 26, '#3b568a'); box(c, k + 700, H * 0.66, 300, H * 0.4, 16, '#34396f'); box(c, k + 680, H * 0.75, 330, H * 0.3, 18, '#454b8d');
    for (let i = 0; i < 7; i++) { // stick-on stars
      const x = k + 290 + R() * 600, y = H * (0.03 + R() * 0.27), r = 5 + R() * 8, a = R() * 6; c.fillStyle = '#b6f24a'; c.globalAlpha = 0.55 + R() * 0.4; c.beginPath();
      for (let j = 0; j < 10; j++) { const q = j % 2 ? r * 0.45 : r, t = a + j / 10 * TAU; c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } c.fill(); c.globalAlpha = 1;
    }
  }
}

// same order as WORLDS
export const THEMES = [
  X.canyon, X.dschungel, X.antarktis, X.hoehle, X.all,
  { far: farRoom, props: [books, cubes, ball, crayons, rocket], floor: ['#b93a2a', '#d9643a', '#f2b33d'], pattern: 'rug', track: { line: '#ff8b1e', top: '#ffe0b0', under: '#8f3606' } },
  { far: farKitchen, props: [mug, jar, lemon, carton, shaker], floor: ['#f4f1ea', '#d8402f', '#ef9c92'], pattern: 'check', track: { line: '#2456c9', top: '#dbe6ff', under: '#122f78', boost: '#e5322d' } },
  { far: farNight, props: [clock, lamp, robot, nightBooks, planet], floor: ['#151a3f', '#1d2350', '#252c62'], pattern: 'boards', night: true, track: { line: '#a8e83c', top: '#f4ffd9', under: '#3c6b0e', boost: '#ff8ad8' } },
  Y.neon, Y.jahrmarkt, Y.wasser, Y.wolken,
  Z.spuk, Z.zucker, Z.bau, Z.suedsee,
  S.block, S.flipper, S.tafel,
];
