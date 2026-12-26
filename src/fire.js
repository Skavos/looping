// Out of the ashes: the flames the phoenix gets up from. Cut from paper in three colours, finished pictures, one in front and one turned around behind it.
import { stamp } from './bikeart.js';
import { part, flat } from './tin.js';
import { CREAM } from './gallery.js';
const BOX = [-1.5, -0.2, 1.5, 2.2], COLOURS = ['#c5341f', '#e9b53c', '#2b2524', '#dc7a2b'];
const paint = c => { part(c, new Path2D('M-1.3 0 Q-1.44 .5 -1.1 .92 Q-1.08 .7 -.92 .62 Q-.98 1.2 -.6 1.6 Q-.62 1.28 -.4 1.12 Q-.32 1.6 .1 2.05 Q.04 1.56 .3 1.3 Q.38 1.5 .56 1.64 Q.52 1.3 .74 1.06 Q.84 1.14 .9 1.3 Q1.0 .98 .96 .8 Q1.14 .86 1.2 1.0 Q1.4 .5 1.24 0 Z'), '#c5341f', { d1: 0.05 }); flat(c, new Path2D('M-1.05 0 Q-1.1 .3 -.88 .5 Q-.74 .4 -.7 .3 Q-.66 .8 -.4 .96 Q-.34 .7 -.18 .66 Q-.06 1.1 .14 1.36 Q.16 .96 .4 .8 Q.5 .94 .58 1.0 Q.6 .66 .78 .56 Q.92 .5 .98 .36 Q1.06 .2 1.0 0 Z'), '#dc7a2b'); flat(c, new Path2D('M-.72 0 Q-.7 .24 -.5 .36 Q-.4 .28 -.34 .2 Q-.16 .56 .08 .76 Q.12 .5 .3 .4 Q.44 .46 .52 .3 Q.68 .2 .66 0 Z'), '#e9b53c'); };
export function fire(c, p, k, res) { // k: from 1, only flames, to 0, only the bird
  const up = Math.min(1, (1 - k) * 5) * Math.min(1, k * 2.2), go = side => { c.save(); c.translate(p.x, p.y - 0.62); c.scale(side * (0.75 + 0.35 * up), Math.max(0.02, up * (side > 0 ? 1 : 0.82))); res ? stamp(c, `fire ${res}`, res, BOX, paint, CREAM) : paint(c); c.restore(); };
  go(Math.floor(k * 9) % 2 ? 1 : -1);
}
export const embers = (x, y) => Array.from({ length: 34 }, (_, i) => { const a = Math.random() * Math.PI, s = 0.3 + Math.random() * 0.7; return { x, y, vx: Math.cos(a) * 6 * s, vy: Math.sin(a) * 9 * s, life: 0, max: 0.9, col: COLOURS[i % 4], a }; });
