// The crane pulls itself up again after its first fall: it comes down on its own rope, swings out and rides on. A finished picture, like everything that moves while riding.
import { stamp } from './bikeart.js';
import { INK, GOLD, part, rod, round } from './tin.js';
const LONG = 7, HIGH = 1.6;
export const lift = k => HIGH * k * k; // how far above its place it still hangs. k: from 1, just caught, to 0, down again
const paint = c => { rod(c, [0, 0.2, 0, LONG], 0.035, INK, 0); part(c, round(0, 0.16, 0.13), GOLD, { d1: 0.03 }); part(c, round(0, 0.16, 0.05), INK, { d1: 0, key: 0.01 }); };
export function rope(c, p, k, res) { // from the roof upward, gone once the wheels are down
  if (k <= 0.04) return; c.save(); c.translate(p.x - Math.sin(p.a) * 1.0, p.y + Math.cos(p.a) * 1.0); c.rotate(Math.sin(k * 9) * 0.05 * k); res ? stamp(c, `rope ${res}`, res, [-0.25, -0.05, 0.25, LONG], paint) : paint(c); c.restore();
}
