// The press of print.js once more, counted dot by dot for the worker, which has no SVG filters. Same paper, same inks, same cut.
import { INKS, TONES, DEEP } from './inks.js';

// the noise of the SVG standard (feTurbulence), one channel at a time
function noise(seed) {
  const N = 256, order = new Uint8Array(N * 2 + 2), g = [0, 1, 2, 3].map(() => new Float32Array((N * 2 + 2) * 2)), lat = []; let s = seed <= 0 ? -(seed % 2147483646) + 1 : Math.min(seed, 2147483646);
  const next = () => { s = 16807 * (s % 127773) - 2836 * Math.floor(s / 127773); if (s <= 0) s += 2147483647; return s; };
  for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { lat[i] = i; const x = (next() % (N * 2) - N) / N, y = (next() % (N * 2) - N) / N, l = Math.hypot(x, y) || 1; g[k][i * 2] = x / l; g[k][i * 2 + 1] = y / l; }
  for (let i = N - 1; i > 0; i--) { const j = next() % N, k = lat[i]; lat[i] = lat[j]; lat[j] = k; }
  for (let i = 0; i < N * 2 + 2; i++) { order[i] = lat[i % N]; if (i >= N) for (const q of g) { q[i * 2] = q[(i - N) * 2]; q[i * 2 + 1] = q[(i - N) * 2 + 1]; } }
  const one = (q, x, y) => {
    const t = x + 4096, u = y + 4096, a = Math.floor(t), b = Math.floor(u), rx = t - a, ry = u - b, bx = a & 255, by = b & 255, i = order[bx], j = order[bx + 1 & 255], b00 = order[i + by] * 2, b10 = order[j + by] * 2, b01 = order[i + (by + 1 & 255)] * 2, b11 = order[j + (by + 1 & 255)] * 2;
    const sx = rx * rx * (3 - 2 * rx), sy = ry * ry * (3 - 2 * ry), p = rx * q[b00] + ry * q[b00 + 1], r = (rx - 1) * q[b10] + ry * q[b10 + 1], v = rx * q[b01] + (ry - 1) * q[b01 + 1], w = (rx - 1) * q[b11] + (ry - 1) * q[b11 + 1], c = p + sx * (r - p), d = v + sx * (w - v); return c + sy * (d - c);
  };
  return (k, x, y, turns) => { let sum = 0, f = 1; for (let i = 0; i < turns; i++) { sum += one(g[k], x * f, y * f) / f; f *= 2; } return (sum + 1) / 2; };
}

const GRAIN = 512; let dust = null;
function grain() { // how much of the paper shows, 0 to 255; one piece of paper for everything
  if (dust) return dust; const n = noise(4); dust = new Uint8Array(GRAIN * GRAIN);
  for (let y = 0, i = 0; y < GRAIN; y++) for (let x = 0; x < GRAIN; x++) dust[i++] = Math.max(0, Math.min(1, 0.9 - 2.1 * n(3, x * 0.7, y * 0.7, 2))) * 255; return dust;
}

export function press(pic, world, how, px) {
  const { width: W, height: H, data } = pic, from = new Uint32Array(data.buffer), out = new ImageData(W, H), to = out.data, paper = grain();
  const [r, g, b, lo, hi] = TONES[world], k = 6 / 255 / (hi - lo), R = r * k, G = g * k, B = b * k, add = 6 * (DEEP[how] - lo / (hi - lo)), inks = INKS[world].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
  const STEP = 4, n = noise(world + 2), f = 0.03 / px, wild = how === 'floor' ? 0 : 8 * px, cw = Math.ceil(W / STEP) + 2; let up = new Float32Array(cw * 2), down = new Float32Array(cw * 2);
  const row = (q, y) => { if (wild) for (let i = 0; i < cw; i++) { q[i * 2] = (n(0, i * STEP * f, y * f, 3) - 0.5) * wild; q[i * 2 + 1] = (n(1, i * STEP * f, y * f, 3) - 0.5) * wild; } }; row(down, 0);
  for (let y = 0, i = 0; y < H; y++) { // the cut wanders slowly, so it is worked out on a coarse grid
    if (y % STEP === 0) { [up, down] = [down, up]; row(down, y + STEP); } const t = (y % STEP) / STEP, line = (y % GRAIN) * GRAIN;
    for (let x = 0; x < W; x++, i += 4) {
      let j = i; if (wild) {
        const c = (x / STEP | 0) * 2, s = (x % STEP) / STEP, ax = up[c] + (up[c + 2] - up[c]) * s, bx = down[c] + (down[c + 2] - down[c]) * s, ay = up[c + 1] + (up[c + 3] - up[c + 1]) * s, by = down[c + 1] + (down[c + 3] - down[c + 1]) * s;
        const u = Math.round(x + ax + (bx - ax) * t), v = Math.round(y + ay + (by - ay) * t); if (u < 0 || v < 0 || u >= W || v >= H) continue; j = (v * W + u) * 4;
      }
      if (!from[j >> 2]) continue; const l = data[j] * R + data[j + 1] * G + data[j + 2] * B + add, q = inks[l < 0 ? 0 : l > 5 ? 5 : l | 0], d = paper[line + x % GRAIN] / 255;
      to[i] = q[0] + (255 - q[0]) * d; to[i + 1] = q[1] + (242 - q[1]) * d; to[i + 2] = q[2] + (214 - q[2]) * d; to[i + 3] = data[j + 3];
    }
  }
  return out;
}
