// The outdoor worlds. far() and mid() are painted once in pixels (y down, height 560), props in metres (y up).
import { shade } from './bikeart.js';
const TAU = Math.PI * 2;
export const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
export const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
// the sky in flat bands with a hand-cut edge, a lamp as three rings, sun and moon as one clean disc: printed colours do not run into each other
const between = (stops, t) => { let i = 1; while (i < stops.length - 1 && t > stops[i][0]) i++; const [a, p] = stops[i - 1], [b, q] = stops[i], k = Math.max(0, Math.min(1, (t - a) / (b - a || 1))), n = (h, m) => parseInt(h.slice(1 + m * 2, 3 + m * 2), 16); return `rgb(${[0, 1, 2].map(m => Math.round(n(p, m) + (n(q, m) - n(p, m)) * k))})`; };
export const sky = (c, W, H, stops) => {
  const n = 7; c.fillStyle = between(stops, 0.5 / n); c.fillRect(0, 0, W, H);
  for (let i = 1; i < n; i++) { const y = H * i / n * 0.86; c.fillStyle = between(stops, (i + 0.5) / n); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, y + H * 0.022 * (Math.sin(x / (170 + i * 23) + i * 1.9) + 0.6 * Math.sin(x / (71 + i * 9) + i))); c.lineTo(W + 24, H); c.fill(); }
};
// a few clear stars instead of a dusty sky
export const stars = (c, W, H, n, R) => { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const x = (i + R() * 0.9) / n * W, y = H * (0.03 + R() * 0.9), r = 2.4 + R() * R() * 4.5; c.globalAlpha = 0.55 + R() * 0.35; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); } c.globalAlpha = 1; };
export const glow = (c, x, y, r, rgb, a) => { for (const [q, k] of r > 170 ? [[0.42, 0.97]] : [[0.92, 0.2], [0.64, 0.28], [0.4, 0.4]]) { c.fillStyle = `rgba(${rgb},${r > 170 ? k : a * k})`; c.beginPath(); c.arc(x, y, r * q, 0, Math.PI * 2); c.fill(); } };
// a jagged skyline; every peak gets a lit and a shaded side
function peaks(c, W, H, y, amp, step, R, lit, dark, cap) {
  for (let x = -step; x < W + step;) {
    const w = step * (0.7 + R() * 0.8), h = amp * (0.45 + R() * 0.55), top = [x + w * (0.4 + R() * 0.2), y - h], ridge = [top[0] + w * 0.08, y - h * 0.45];
    poly(c, [[x - w * 0.25, y + 4], top, [x + w * 1.25, y + 4]], dark); poly(c, [[x - w * 0.25, y + 4], top, ridge, [top[0] - w * 0.06, y + 4]], lit);
    if (cap) { poly(c, [top, [top[0] - w * 0.2, y - h * 0.68], [top[0] - w * 0.06, y - h * 0.74], [top[0] + w * 0.03, y - h * 0.62], [top[0] + w * 0.12, y - h * 0.76], [top[0] + w * 0.22, y - h * 0.68]], cap); }
    x += w;
  }
  c.fillStyle = dark; c.fillRect(0, y, W, H - y);
}

// ---------- canyon ----------
function mesa(c, x, y, w, h, col, R) {
  const t = w * (0.1 + R() * 0.08), top = y - h;
  poly(c, [[x, y], [x + t * 0.8, top + h * 0.45], [x + t, top], [x + w - t, top + h * 0.03], [x + w - t * 0.7, top + h * 0.45], [x + w, y]], col);
  poly(c, [[x + w * 0.56, y], [x + w * 0.6, top + h * 0.02], [x + w - t, top + h * 0.03], [x + w - t * 0.7, top + h * 0.45], [x + w, y]], shade(col, -0.2));
  c.fillStyle = shade(col, 0.22); c.globalAlpha = 0.6; c.fillRect(x + t, top + h * 0.14, w * 0.5 - t, h * 0.05); c.fillRect(x + t * 0.9, top + h * 0.33, w * 0.52 - t, h * 0.035); c.globalAlpha = 1;
}
function farCanyon(c, W, H, R) {
  sky(c, W, H, [[0, '#2f7fa8'], [0.35, '#f0b27a'], [0.62, '#ffd9a0'], [1, '#f7a25c']]);
  for (let k = 200; k < W; k += 1200) { glow(c, k + 260, H * 0.47, 260, '255,245,205', 0.9); disc(c, k + 260, H * 0.47, 44, '#fff6da'); }
  for (let i = 0; i < W / 130; i++) { c.fillStyle = `rgba(255,236,214,${0.35 + R() * 0.3})`; c.beginPath(); c.ellipse(R() * W, H * (0.06 + R() * 0.26), 60 + R() * 130, 4 + R() * 7, 0, 0, TAU); c.fill(); }
  for (let x = -40; x < W;) { const w = 130 + R() * 190; mesa(c, x, H * 0.72, w, 60 + R() * 90, '#c98a7c', R); x += w * (1.05 + R() * 0.8); }
  c.fillStyle = '#d99a76'; c.fillRect(0, H * 0.715, W, H);
  for (let x = 60; x < W;) { const w = 150 + R() * 230; mesa(c, x, H * 0.8, w, 120 + R() * 150, '#c4603c', R); x += w * (1.3 + R() * 1.1); }
  c.fillStyle = '#d07a48'; c.fillRect(0, H * 0.795, W, H);
}
function midCanyon(c, W, H, R) {
  for (let x = 0, i = 0; x < W; x += 520 + R() * 420, i++) {
    const y = H;
    if (i % 3 === 1) { // rock arch
      c.fillStyle = '#a8452b'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 190); c.quadraticCurveTo(x + 110, y - 262, x + 214, y - 178); c.lineTo(x + 236, y); c.lineTo(x + 176, y); c.quadraticCurveTo(x + 170, y - 168, x + 112, y - 172); c.quadraticCurveTo(x + 58, y - 164, x + 62, y); c.fill();
      c.fillStyle = 'rgba(70,10,10,.28)'; c.beginPath(); c.moveTo(x + 176, y); c.quadraticCurveTo(x + 172, y - 150, x + 130, y - 172); c.lineTo(x + 214, y - 178); c.lineTo(x + 236, y); c.fill();
    } else if (i % 3 === 2) { // roadside motel sign
      box(c, x + 30, y - 210, 10, 210, 1, '#5a3a36'); box(c, x + 104, y - 210, 10, 210, 1, '#452b2a'); box(c, x, y - 262, 150, 74, 8, '#1f6f78'); box(c, x + 6, y - 256, 138, 62, 5, '#f7e3bd');
      c.fillStyle = '#c93a2b'; c.font = '30px "Bowlby One", sans-serif'; c.textAlign = 'center'; c.fillText('MOTEL', x + 75, y - 214); poly(c, [[x + 150, y - 250], [x + 196, y - 226], [x + 150, y - 202]], '#f2a01e');
    } else { box(c, x, y - 230, 9, 230, 1, '#6b4030'); box(c, x - 34, y - 214, 78, 7, 1, '#6b4030'); box(c, x - 26, y - 194, 62, 6, 1, '#6b4030'); c.strokeStyle = 'rgba(70,35,30,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 40, y - 214); c.quadraticCurveTo(x + 190, y - 170, x + 360, y - 216); c.stroke(); }
  }
}
const cactus = (c, R) => {
  const g = '#4d8a4a', arm = (x, y, h, s) => { c.strokeStyle = g; c.lineWidth = 0.42; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, y); c.lineTo(x, y); c.lineTo(x, y + h); c.stroke(); c.strokeStyle = shade(g, -0.3); c.lineWidth = 0.1; c.beginPath(); c.moveTo(x + 0.12, y + 0.1); c.lineTo(x + 0.12, y + h); c.stroke(); };
  arm(-0.8, 1.2, 0.9 + R() * 0.5); arm(0.75, 0.9, 1 + R() * 0.6); box(c, -0.3, 0, 0.6, 3.2 + R(), 0.3, g); c.strokeStyle = shade(g, -0.3); c.lineWidth = 0.08; for (const x of [-0.08, 0.14]) { c.beginPath(); c.moveTo(x, 0.1); c.lineTo(x, 3); c.stroke(); }
};
const tyres = c => { for (let i = 0; i < 4; i++) { box(c, -0.75 + (i % 2) * 0.1, i * 0.42, 1.5, 0.42, 0.18, i % 2 ? '#c93a2b' : '#2a2a30'); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-0.55, i * 0.42 + 0.26, 0.9, 0.05); } };
const pump = c => { box(c, -0.55, 0, 1.1, 2.2, 0.14, '#c93a2b'); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0.2, 0, 0.35, 2.1); box(c, -0.38, 1.25, 0.76, 0.6, 0.06, '#f7e3bd'); disc(c, 0, 2.6, 0.42, '#f7e3bd'); disc(c, 0, 2.6, 0.3, '#1f6f78'); c.strokeStyle = '#2a2a30'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(0.55, 1.6); c.bezierCurveTo(1.2, 1.4, 0.9, 0.3, 0.62, 0.7); c.stroke(); };
const sign = c => { box(c, -0.06, 0, 0.12, 2, 0, '#8f949c'); c.save(); c.translate(0, 2.1); c.rotate(Math.PI / 4); box(c, -0.6, -0.6, 1.2, 1.2, 0.1, '#23262e'); box(c, -0.53, -0.53, 1.06, 1.06, 0.08, '#ffc51f'); c.restore(); c.strokeStyle = '#23262e'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0.1, 1.65); c.lineTo(0.1, 2); c.quadraticCurveTo(0.08, 2.25, -0.14, 2.3); c.stroke(); poly(c, [[-0.12, 2.5], [-0.12, 2.1], [-0.4, 2.31]], '#23262e'); };
const boulder = (c, R) => { const col = '#b5573a'; poly(c, [[-1.3, 0], [-1, 0.9], [-0.2, 1.3 + R() * 0.4], [0.8, 1], [1.3, 0]], col); poly(c, [[0.1, 0], [-0.2, 1.3], [0.8, 1], [1.3, 0]], shade(col, -0.25)); };

// ---------- jungle ----------
function crown(c, x, y, r, col, R) { for (let i = 0; i < 9; i++) disc(c, x + (R() - 0.5) * r * 2, y + (R() - 0.5) * r * 0.9, r * (0.42 + R() * 0.3), col); }
function farJungle(c, W, H, R) {
  sky(c, W, H, [[0, '#6fc3b0'], [0.45, '#d9eeb0'], [1, '#8fc98a']]);
  peaks(c, W, H, H * 0.62, 250, 190, R, '#8fc7a2', '#78b592');
  for (let k = 240; k < W; k += 900) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(k, H * 0.34, 22, H * 0.34); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(k + 24, H * 0.36, 9, H * 0.32); glow(c, k + 14, H * 0.68, 90, '255,255,255', 0.7); }
  for (const [y, col, r] of [[0.66, '#5fa873', 46], [0.78, '#3f8a5a', 60]]) { for (let x = 0; x < W; x += r * 1.3) crown(c, x, H * y + R() * 26, r, col, R); c.fillStyle = col; c.fillRect(0, H * y + 20, W, H); }
  for (let i = 0; i < W / 240; i++) { const x = i * 240 + R() * 100; poly(c, [[x, 0], [x + 50, 0], [x - 60, H], [x - 190, H]], 'rgba(255,250,190,.14)'); }
}
function midJungle(c, W, H, R) {
  for (let x = 20, i = 0; x < W; x += 520 + R() * 420, i++) {
    if (i % 4 === 2) { // overgrown temple
      for (let j = 0; j < 5; j++) { box(c, x + j * 20, H - 46 * (j + 1), 230 - j * 40, 47, 2, j % 2 ? '#7d8465' : '#8b9271'); c.fillStyle = 'rgba(20,40,20,.25)'; c.fillRect(x + 130 + j * 2, H - 46 * (j + 1), 100 - j * 22, 47); } box(c, x + 98, H - 226, 34, 44, 2, '#2c3b2b'); crown(c, x + 40, H - 120, 24, '#3a7a45', R); continue;
    }
    const w = 26 + R() * 16, top = H - 400 - R() * 90; poly(c, [[x - 24, H], [x, H - 60], [x + 4, top], [x + w - 4, top], [x + w, H - 60], [x + w + 30, H]], '#4f4a32'); poly(c, [[x + w * 0.55, H], [x + w * 0.6, top], [x + w - 4, top], [x + w, H - 60], [x + w + 30, H]], '#3b3827');
    crown(c, x + w / 2, top, 74, '#2f7446', R); crown(c, x + w / 2 - 20, top - 22, 52, '#3f8c50', R);
    c.strokeStyle = '#3f7a3c'; c.lineWidth = 4; for (let j = 0; j < 3; j++) { const q = x - 60 + j * 60, l = 110 + R() * 150; c.beginPath(); c.moveTo(q, top + 20); c.quadraticCurveTo(q + 16, top + l * 0.6, q + 4, top + l); c.stroke(); }
  }
}
const palm = (c, R) => {
  const h = 3.4 + R(); c.strokeStyle = '#8a6238'; c.lineWidth = 0.34; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.7, h * 0.5, 0.25, h); c.stroke(); c.strokeStyle = '#6b4a28'; c.lineWidth = 0.06; for (let i = 1; i < 8; i++) { const t = i / 8, x = 2 * (1 - t) * t * 0.7 + t * t * 0.25; c.beginPath(); c.moveTo(x - 0.16, h * t); c.lineTo(x + 0.17, h * t + 0.05); c.stroke(); }
  for (let i = 0; i < 8; i++) { const a = -0.5 + i / 7 * 4.1, l = 1.7, x = 0.25 + Math.cos(a) * l, y = h + Math.sin(a) * l * 0.6 - 0.35; c.fillStyle = i % 2 ? '#3f9a4a' : '#2f7d3f'; c.beginPath(); c.moveTo(0.25, h); c.quadraticCurveTo((x + 0.25) / 2, y + 0.95, x, y); c.quadraticCurveTo((x + 0.25) / 2, y + 0.45, 0.25, h); c.fill(); } disc(c, 0.1, h - 0.12, 0.17, '#7a4a22'); disc(c, 0.42, h - 0.14, 0.17, '#6b3e1c');
};
const fern = (c, R) => { for (let i = 0; i < 9; i++) { const a = 0.3 + i / 8 * 2.54, l = 1.3 + R() * 0.7, x = Math.cos(a) * l, y = Math.sin(a) * l; c.fillStyle = i % 2 ? '#55b04f' : '#3a8f45'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.4 - 0.12, y * 0.9, x, y * 0.85); c.quadraticCurveTo(x * 0.6 + 0.1, y * 0.5, 0, 0); c.fill(); } };
const idol = c => { box(c, -0.9, 0, 1.8, 2.7, 0.25, '#8b9271'); c.fillStyle = 'rgba(20,40,20,.25)'; c.fillRect(0.3, 0, 0.6, 2.6); box(c, -1.1, 2.4, 2.2, 0.6, 0.15, '#9aa17e'); box(c, -0.6, 1.5, 0.4, 0.4, 0.05, '#2c3b2b'); box(c, 0.2, 1.5, 0.4, 0.4, 0.05, '#2c3b2b'); box(c, -0.5, 0.5, 1, 0.45, 0.05, '#2c3b2b'); for (let i = 0; i < 3; i++) box(c, -0.38 + i * 0.3, 0.7, 0.16, 0.25, 0, '#d9dcb8'); disc(c, -0.8, 2.9, 0.4, '#4a9a4a'); disc(c, -0.35, 3.05, 0.3, '#3a8642'); };
const flower = (c, R) => { fern(c, R); const col = ['#f0567a', '#ffc51f', '#f26a2e'][Math.floor(R() * 3)]; c.strokeStyle = '#3a8642'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.1, 1.9); c.stroke(); for (let i = 0; i < 6; i++) disc(c, 0.1 + Math.cos(i / 6 * TAU) * 0.3, 1.95 + Math.sin(i / 6 * TAU) * 0.3, 0.24, col); disc(c, 0.1, 1.95, 0.18, '#fff3b8'); };
const toucan = (c, R) => { box(c, -0.12, 0, 0.24, 1.6, 0.05, '#6b4a28'); box(c, -0.9, 1.45, 1.8, 0.18, 0.08, '#8a6238'); c.fillStyle = '#23262e'; c.beginPath(); c.ellipse(0, 2.2, 0.42, 0.66, 0.25, 0, TAU); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.ellipse(0.14, 2.45, 0.22, 0.28, 0, 0, TAU); c.fill(); c.fillStyle = '#ff9a1e'; c.beginPath(); c.moveTo(0.25, 2.75); c.quadraticCurveTo(1.05, 2.85, 1.1, 2.3); c.quadraticCurveTo(0.8, 2.42, 0.28, 2.42); c.fill(); disc(c, 0.2, 2.68, 0.07, '#23262e'); poly(c, [[-0.25, 1.75], [-0.55, 1], [-0.2, 1.1], [0.02, 1.65]], '#23262e'); };

// ---------- antarctica ----------
function farIce(c, W, H, R) {
  sky(c, W, H, [[0, '#3a78b5'], [0.4, '#a9d3e6'], [0.66, '#ffe3cf'], [1, '#cfe6f0']]);
  for (let k = 500; k < W; k += 1300) { glow(c, k, H * 0.56, 230, '255,240,215', 0.95); disc(c, k, H * 0.56, 30, '#fffaf0'); }
  peaks(c, W, H, H * 0.66, 170, 170, R, '#c4dfee', '#94bcd9', '#fff'); peaks(c, W, H, H * 0.76, 210, 260, R, '#e6f3fa', '#7fb0d4', '#fff');
  c.fillStyle = '#b9dcec'; c.fillRect(0, H * 0.755, W, H);
}
function midIce(c, W, H, R) {
  for (let x = 0, i = 0; x < W; x += 460 + R() * 380, i++) {
    const h = 120 + R() * 170, w = 150 + R() * 130;
    if (i % 3 === 1) { // research station
      box(c, x + 10, H - 60, 8, 60, 0, '#4b5a6a'); box(c, x + 150, H - 60, 8, 60, 0, '#4b5a6a'); box(c, x, H - 130, 170, 74, 12, '#d8402f'); c.fillStyle = 'rgba(60,0,0,.2)'; c.fillRect(x + 6, H - 82, 158, 24); for (let j = 0; j < 4; j++) box(c, x + 18 + j * 36, H - 114, 24, 22, 5, '#ffe6a8'); box(c, x + 126, H - 210, 5, 82, 0, '#4b5a6a'); c.fillStyle = '#f4f8fb'; c.beginPath(); c.arc(x + 128, H - 212, 25, 0.5, 3.6); c.fill(); continue;
    }
    poly(c, [[x, H], [x + w * 0.1, H - h * 0.55], [x + w * 0.34, H - h], [x + w * 0.62, H - h * 0.8], [x + w, H]], '#d9eef8'); poly(c, [[x + w * 0.4, H], [x + w * 0.44, H - h * 0.5], [x + w * 0.34, H - h], [x + w * 0.62, H - h * 0.8], [x + w, H]], '#8dc3e2'); poly(c, [[x + w * 0.62, H], [x + w * 0.58, H - h * 0.45], [x + w * 0.62, H - h * 0.8], [x + w, H]], '#6fabd2');
  }
}
const penguin = (c, R) => { for (let i = 0; i < 1 + Math.floor(R() * 3); i++) { const x = -0.9 + i * 0.95, s = 1 - i * 0.18; c.save(); c.translate(x, 0); c.scale(s, s); c.fillStyle = '#23262e'; c.beginPath(); c.ellipse(0, 0.85, 0.44, 0.85, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0.09, 0.72, 0.29, 0.62, 0, 0, TAU); c.fill(); disc(c, 0.03, 1.55, 0.3, '#23262e'); c.fillStyle = '#ffc51f'; c.beginPath(); c.ellipse(-0.1, 1.38, 0.1, 0.16, 0, 0, TAU); c.fill(); poly(c, [[0.25, 1.62], [0.58, 1.5], [0.25, 1.44]], '#ff8b1e'); disc(c, 0.14, 1.62, 0.055, '#fff'); poly(c, [[-0.36, 1.1], [-0.62, 0.5], [-0.32, 0.6]], '#23262e'); box(c, -0.18, -0.02, 0.5, 0.12, 0.05, '#ff8b1e'); c.restore(); } };
const igloo = c => { c.fillStyle = '#eef8fd'; c.beginPath(); c.arc(0, 0, 1.9, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(80,140,185,.28)'; c.beginPath(); c.arc(0, 0, 1.9, 0, 1.15); c.lineTo(0.35, 0); c.fill(); c.strokeStyle = '#a9cfe4'; c.lineWidth = 0.05; for (const r of [0.5, 1, 1.45]) { c.beginPath(); c.moveTo(-Math.sqrt(3.61 - r * r), r); c.lineTo(Math.sqrt(3.61 - r * r), r); c.stroke(); } c.fillStyle = '#dcedf7'; c.beginPath(); c.arc(-1, 0, 0.85, 0, Math.PI); c.fill(); c.fillStyle = '#234a68'; c.beginPath(); c.arc(-1.05, 0, 0.55, 0, Math.PI); c.fill(); };
const flag = c => { box(c, -0.05, 0, 0.1, 3, 0, '#8f949c'); poly(c, [[0.05, 3], [1.5, 2.75], [1.4, 2.35], [1.5, 1.95], [0.05, 2.05]], '#ff6a2b'); poly(c, [[0.05, 2.62], [1.45, 2.45], [1.42, 2.28], [0.05, 2.38]], '#fff'); };
const icicle = (c, R) => { for (let i = 0; i < 4; i++) { const x = -1 + i * 0.6, h = 1 + R() * 2; poly(c, [[x - 0.35, 0], [x - 0.1, h], [x + 0.35, 0]], '#dff2fb'); poly(c, [[x, 0], [x - 0.1, h], [x + 0.35, 0]], '#8dc8e8'); } };
const snowman = c => { disc(c, 0, 0.75, 0.8, '#f7fbfe'); disc(c, 0, 1.8, 0.56, '#f7fbfe'); disc(c, 0, 2.6, 0.4, '#f7fbfe'); c.fillStyle = 'rgba(90,150,190,.22)'; c.beginPath(); c.ellipse(0.4, 0.6, 0.38, 0.6, 0, 0, TAU); c.fill(); poly(c, [[0.1, 2.66], [0.72, 2.52], [0.1, 2.5]], '#ff8b1e'); disc(c, 0.02, 2.75, 0.05, '#23262e'); disc(c, 0.24, 2.74, 0.05, '#23262e'); box(c, -0.42, 2.2, 0.84, 0.17, 0.08, '#d8402f'); box(c, -0.42, 2.9, 0.84, 0.1, 0.03, '#23262e'); box(c, -0.27, 2.95, 0.54, 0.45, 0.03, '#23262e'); };

// ---------- cave ----------
function farCave(c, W, H, R) {
  sky(c, W, H, [[0, '#1d1420'], [0.6, '#4a2a2c'], [1, '#a1431f']]);
  for (const [col, y, a] of [['#3a2430', 0.5, 130], ['#2c1c28', 0.66, 150]]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 46) { c.lineTo(x, H * (y - 0.4) + R() * a * 0.5); c.lineTo(x + 20, H * (y - 0.34) + R() * a); } c.lineTo(W, 0); c.fill();
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 60) { c.lineTo(x, H * (y + 0.24) + R() * 20); c.lineTo(x + 28, H * (y + 0.2) - R() * a); } c.lineTo(W, H); c.fill();
    for (let k = R() * 300; k < W; k += 620 + R() * 420) { const q = H * (y + 0.2), t = ['86,226,220', '255,150,70'][Math.floor(R() * 2)]; glow(c, k, q - 30, 110, t, 0.55); for (let i = 0; i < 5; i++) { const x = k + (i - 2) * 13, h = 24 + R() * 46; poly(c, [[x - 7, q], [x - 5, q - h], [x + 1, q - h - 13], [x + 7, q - h], [x + 8, q]], `rgb(${t})`); poly(c, [[x + 1, q], [x + 1, q - h - 13], [x + 7, q - h], [x + 8, q]], 'rgba(20,30,50,.3)'); } }
  }
}
function midCave(c, W, H, R) {
  for (let x = 0, i = 0; x < W; x += 380 + R() * 340, i++) {
    const w = 60 + R() * 60;
    if (i % 3 === 1) { // mine frame with a lantern
      box(c, x, H - 330, 16, 330, 1, '#5d3d26'); box(c, x + 180, H - 330, 16, 330, 1, '#4a2f1d'); box(c, x - 16, H - 346, 228, 20, 2, '#6d4a2e'); glow(c, x + 98, H - 268, 90, '255,190,90', 0.65); c.strokeStyle = '#2a1b14'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 98, H - 326); c.lineTo(x + 98, H - 290); c.stroke(); box(c, x + 86, H - 290, 24, 34, 5, '#ffd98a'); continue;
    }
    c.fillStyle = '#22151f'; c.beginPath(); c.moveTo(x - w, H); c.quadraticCurveTo(x + w * 0.3, H - 180, x + w * 0.28, H - 300); c.quadraticCurveTo(x + w * 0.2, H - 440, x - w * 0.6, H - 560); c.lineTo(x + w * 1.7, H - 560); c.quadraticCurveTo(x + w * 0.8, H - 440, x + w * 0.72, H - 300); c.quadraticCurveTo(x + w * 0.8, H - 160, x + w * 2, H); c.fill();
    c.fillStyle = 'rgba(255,120,50,.13)'; c.beginPath(); c.moveTo(x - w, H); c.quadraticCurveTo(x + w * 0.3, H - 180, x + w * 0.28, H - 300); c.lineTo(x + w * 0.42, H - 300); c.quadraticCurveTo(x + w * 0.5, H - 150, x - w * 0.3, H); c.fill();
  }
}
const crystal = (c, R) => { const col = ['#56e2dc', '#ff9a4a', '#f08bd0'][Math.floor(R() * 3)]; const g = c.createRadialGradient(0, 1, 0.1, 0, 1, 3); g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-3, -1, 6, 5); for (let i = 0; i < 5; i++) { c.save(); c.translate((i - 2) * 0.32, 0); c.rotate((2 - i) * 0.24); const h = 1.1 + R() * 1.3; poly(c, [[-0.24, 0], [-0.2, h], [0, h + 0.35], [0.2, h], [0.24, 0]], col); poly(c, [[0, 0], [0, h + 0.35], [0.2, h], [0.24, 0]], shade(col, -0.3)); c.restore(); } };
const mushroom = (c, R) => { for (let i = 0; i < 3; i++) { const x = -0.9 + i * 0.85, h = 0.8 + R() * 1.2; box(c, x - 0.13, 0, 0.26, h, 0.1, '#e8dcc8'); c.fillStyle = '#56e2dc'; c.beginPath(); c.ellipse(x, h, 0.6, 0.45, 0, 0, Math.PI); c.fill(); disc(c, x - 0.18, h + 0.2, 0.09, '#dffcfa'); disc(c, x + 0.2, h + 0.13, 0.07, '#dffcfa'); } };
const cart = (c, R) => { poly(c, [[-1.3, 1.7], [-1, 0.45], [1, 0.45], [1.3, 1.7]], '#7a5136'); poly(c, [[0.3, 1.7], [0.3, 0.45], [1, 0.45], [1.3, 1.7]], '#5b3a25'); c.strokeStyle = '#a7adb8'; c.lineWidth = 0.12; c.beginPath(); c.moveTo(-1.35, 1.7); c.lineTo(1.35, 1.7); c.stroke(); for (let i = 0; i < 5; i++) disc(c, -0.8 + i * 0.4, 1.85 + R() * 0.15, 0.3, i % 2 ? '#ffc51f' : '#e0a010'); disc(c, -0.6, 0.35, 0.35, '#3a3f4a'); disc(c, 0.6, 0.35, 0.35, '#3a3f4a'); };
const stalag = (c, R) => { for (let i = 0; i < 3; i++) { const x = -0.9 + i * 0.8, h = 1 + R() * 2.2; poly(c, [[x - 0.5, 0], [x, h], [x + 0.5, 0]], '#6b4a52'); poly(c, [[x + 0.05, 0], [x, h], [x + 0.5, 0]], '#4c333d'); } };
const lantern = c => { box(c, -0.08, 0, 0.16, 2.4, 0, '#5d3d26'); box(c, -0.08, 2.3, 0.8, 0.13, 0, '#5d3d26'); const g = c.createRadialGradient(0.6, 1.75, 0.1, 0.6, 1.75, 2.2); g.addColorStop(0, 'rgba(255,200,100,.6)'); g.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = g; c.fillRect(-1.6, -0.5, 4.4, 4.4); box(c, 0.4, 1.45, 0.42, 0.6, 0.08, '#ffd98a'); box(c, 0.36, 2, 0.5, 0.12, 0.03, '#3a3f4a'); };

// ---------- space ----------
function farSpace(c, W, H, R) {
  sky(c, W, H, [[0, '#070b14'], [0.7, '#0f2230'], [1, '#1b3a44']]);
  stars(c, W, H, W / 60, R);
  for (let k = 0; k < W; k += 1250) {
    const x = k + 480, y = H * 0.4, r = 150; c.save(); c.translate(x, y); c.rotate(-0.3);
    const ring = (a, b) => { for (const [q, col] of [[1.95, '#caa983'], [1.75, '#8f6f58'], [1.58, '#e2c59c']]) { c.strokeStyle = col; c.lineWidth = r * 0.12; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(0, 0, r * q, r * q * 0.24, 0, a, b); c.stroke(); } c.globalAlpha = 1; };
    ring(Math.PI, TAU); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); ['#f2b27a', '#e58d52', '#f7cf9c', '#d9743f', '#f2b27a', '#c9632f', '#edaa70'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-r, -r + i * r * 2 / 7, r * 2, r * 2 / 7 + 1); }); c.fillStyle = '#c4522a'; c.beginPath(); c.ellipse(-40, 34, 30, 15, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(5,10,20,.5)'; c.beginPath(); c.arc(0, 0, r * 1.5, 0, TAU); c.arc(-r * 0.36, -r * 0.3, r * 1.12, 0, TAU, true); c.fill(); c.restore(); ring(0, Math.PI); c.restore();
    disc(c, k + 980, H * 0.2, 42, '#4f9ac4'); c.save(); c.beginPath(); c.arc(k + 980, H * 0.2, 42, 0, TAU); c.clip(); c.fillStyle = '#6fbf7f'; for (const [a, b, d, e] of [[-18, -14, 20, 12], [14, 8, 17, 22], [-24, 22, 14, 9]]) { c.beginPath(); c.ellipse(k + 980 + a, H * 0.2 + b, d, e, 0.4, 0, TAU); c.fill(); } c.fillStyle = 'rgba(5,10,20,.45)'; c.beginPath(); c.arc(k + 1004, H * 0.2 + 16, 44, 0, TAU); c.fill(); c.restore();
  }
}
function midSpace(c, W, H, R) {
  for (let x = 40, i = 0; x < W; x += 520 + R() * 420, i++) {
    const y = H * (0.3 + R() * 0.35), r = 26 + R() * 40;
    if (i % 3 === 2) { c.save(); c.translate(x, y); c.rotate(-0.25); box(c, -90, -16, 62, 32, 2, '#2f6f9a'); box(c, 28, -16, 62, 32, 2, '#2f6f9a'); c.strokeStyle = '#8fc4e0'; c.lineWidth = 1.5; for (let j = 0; j < 4; j++) { c.strokeRect(-90 + j * 15.5, -16, 15.5, 32); c.strokeRect(28 + j * 15.5, -16, 15.5, 32); } box(c, -26, -20, 52, 40, 7, '#dfe6ee'); disc(c, 0, -30, 14, '#ff6a3a'); c.restore(); continue; }
    const pts = []; for (let j = 0; j < 11; j++) { const a = j / 11 * TAU, q = r * (0.8 + R() * 0.35); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]); }
    poly(c, pts, '#8a7f78'); c.save(); c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.clip(); disc(c, x - r * 0.3, y - r * 0.45, r * 0.95, '#a79b92'); disc(c, x - r * 0.35, y - r * 0.1, r * 0.2, '#7d726b'); disc(c, x + r * 0.2, y + r * 0.2, r * 0.26, '#6d635d'); c.restore();
  }
}
const lander = c => { c.strokeStyle = '#c9ccd3'; c.lineWidth = 0.12; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.6, 1.1); c.lineTo(d * 1.5, 0); c.stroke(); box(c, d * 1.5 - 0.3, 0, 0.6, 0.1, 0, '#c9ccd3'); } poly(c, [[-1, 1], [-1.1, 2], [1.1, 2], [1, 1]], '#e8b64a'); poly(c, [[0.3, 1], [0.35, 2], [1.1, 2], [1, 1]], '#b98a2c'); poly(c, [[-0.8, 2], [-0.6, 3.1], [0.6, 3.1], [0.8, 2]], '#dfe6ee'); disc(c, -0.15, 2.55, 0.28, '#23303b'); };
const astro = c => { box(c, -0.55, 0, 0.42, 0.8, 0.12, '#dfe6ee'); box(c, 0.13, 0, 0.42, 0.8, 0.12, '#b9c2ce'); box(c, -0.62, 0.7, 1.24, 1.1, 0.25, '#f4f7fa'); box(c, -0.3, 1.05, 0.6, 0.36, 0.05, '#8a94a6'); disc(c, 0, 2.2, 0.55, '#f4f7fa'); c.fillStyle = '#ff9a4a'; c.beginPath(); c.ellipse(0.1, 2.2, 0.38, 0.33, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-0.05, 2.32, 0.12, 0.07, 0.5, 0, TAU); c.fill(); c.strokeStyle = '#f4f7fa'; c.lineWidth = 0.32; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.6, 1.5); c.lineTo(1.15, 2.3); c.stroke(); };
const dome = c => { box(c, -2, 0, 4, 0.5, 0.1, '#8a94a6'); c.fillStyle = 'rgba(143,211,232,.55)'; c.beginPath(); c.arc(0, 0.5, 1.8, 0, Math.PI); c.fill(); disc(c, -0.6, 1, 0.5, '#4a9a4a'); disc(c, 0.1, 1.2, 0.6, '#5fb05a'); disc(c, 0.8, 0.95, 0.42, '#4a9a4a'); c.strokeStyle = '#dfe6ee'; c.lineWidth = 0.08; c.beginPath(); c.arc(0, 0.5, 1.8, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse(0, 0.5, 0.8, 1.8, 0, 0, Math.PI); c.stroke(); };
const moonrock = (c, R) => { poly(c, [[-1.3, 0], [-0.9, 0.8], [0, 1.1 + R() * 0.5], [0.9, 0.7], [1.2, 0]], '#9aa6ad'); poly(c, [[0, 0], [0, 1.1], [0.9, 0.7], [1.2, 0]], '#66747d'); };
const alien = c => { c.strokeStyle = '#6fd08a'; c.lineWidth = 0.13; for (const x of [-0.3, 0.3]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x * 0.6, 0.7); c.stroke(); } c.fillStyle = '#6fd08a'; c.beginPath(); c.ellipse(0, 1.1, 0.5, 0.6, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 2, 0.8, 0.55, 0, 0, TAU); c.fill(); disc(c, -0.3, 2.05, 0.23, '#fff'); disc(c, 0.3, 2.05, 0.23, '#fff'); disc(c, -0.24, 2.05, 0.11, '#23262e'); disc(c, 0.36, 2.05, 0.11, '#23262e'); c.beginPath(); c.moveTo(0.5, 1.2); c.lineTo(1, 1.8); c.stroke(); disc(c, 1.02, 1.85, 0.12, '#6fd08a'); };

export const REGIONS = {
  canyon: { far: farCanyon, mid: midCanyon, props: [cactus, tyres, pump, sign, boulder], floor: ['#9c4029', '#8a3522', '#b8533a'], pattern: 'spots', track: { line: '#2f2b38', top: '#ffc51f', under: '#1c1924' } },
  dschungel: { far: farJungle, mid: midJungle, props: [palm, fern, idol, flower, toucan], floor: ['#2c6b42', '#245a38', '#3f8a52'], pattern: 'spots', track: { line: '#6b3f22', top: '#ffd98a', under: '#3f2413' } },
  antarktis: { far: farIce, mid: midIce, props: [penguin, igloo, flag, icicle, snowman], floor: ['#eef7fc', '#d3e8f4', '#ffffff'], pattern: 'spots', track: { line: '#1f5d94', top: '#ffffff', under: '#133f68', boost: '#ff8b1e' } },
  hoehle: { far: farCave, mid: midCave, night: true, props: [crystal, mushroom, cart, stalag, lantern], floor: ['#ff6a1e', '#ffc04a', '#ffdd8a'], pattern: 'waves', track: { line: '#56e2dc', top: '#e4fffd', under: '#14555a' } },
  all: { far: farSpace, mid: midSpace, props: [lander, astro, dome, moonrock, alien], floor: ['#8d9aa2', '#7b8991', '#b4bfc5'], pattern: 'spots', track: { line: '#ff6a3a', top: '#fff1e6', under: '#7a2a14', boost: '#8fe3ff' } },
};
