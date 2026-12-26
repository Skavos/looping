// Draws whole tracks as one picture, to see their shape: node tools/plan.mjs <file.svg> <track numbers>; with a learned ride (tools/plans) its way is drawn as well
import fs from 'node:fs';
import { LEVELS, trackOf } from '../src/levels.js';
import { BIKES } from '../src/bikes.js';
import { follow, unpackTape } from './scout.mjs';
const [file, which] = process.argv.slice(2), W = 1500; let y = 0, out = '';
for (const i of which.split(',').map(Number)) {
  const t = trackOf(i), all = [...t.strips, ...t.lines, ...t.stars].flat(), x0 = Math.min(...all.map(p => p.x)) - 2, x1 = Math.max(...all.map(p => p.x)) + 2, y0 = Math.min(...all.map(p => p.y)) - 2, y1 = Math.max(...all.map(p => p.y)) + 4, k = Math.min(W / (x1 - x0), 620 / (y1 - y0)), h = (y1 - y0) * k, X = v => ((v - x0) * k).toFixed(1), Y = v => (y + 24 + (y1 - v) * k).toFixed(1);
  const line = (l, col, w) => `<polyline fill="none" stroke="${col}" stroke-width="${w}" points="${l.map(p => `${X(p.x)},${Y(p.y)}`).join(' ')}"/>`; out += `<text x="6" y="${y + 18}" font-size="17" font-family="sans-serif">${i} ${LEVELS[i].name}</text>`;
  for (let m = Math.ceil(x0 / 10) * 10; m < x1; m += 10) out += `<line x1="${X(m)}" x2="${X(m)}" y1="${y + 24}" y2="${y + 24 + h}" stroke="#eee"/>`;
  for (const l of t.lines) out += line(l, '#bbb', 1.5); for (const l of t.strips) out += line(l, '#1e1712', 0.4 * k); for (const l of t.stars) out += line(l, '#c5341f', 2);
  out += `<circle cx="${X(t.start.x)}" cy="${Y(t.start.y + 0.7)}" r="5" fill="#4b8a4a"/><circle cx="${X(t.end.x)}" cy="${Y(t.end.y + 0.7)}" r="7" fill="#e9b53c" stroke="#000"/>`;
  try { const { tape } = JSON.parse(fs.readFileSync(`tools/plans/${LEVELS[i].id}.json`)), way = []; const r = follow(t, BIKES[0], unpackTape(tape), s => { const p = s.bike.getPosition(); if (s.world.m_stepCount % 6 === 0 || !(way.n = (way.n || 0) + 1) || way.n % 6 === 0) way.push({ x: p.x, y: p.y }); }); out += line(way, r.ok ? '#2f6fa3' : '#d33', 1.6); } catch { /* not learned yet */ }
  y += h + 36;
}
fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.ceil(y)}"><rect width="100%" height="100%" fill="#fff"/>${out}</svg>`);
