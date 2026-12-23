// The look of every world: a printed travel poster. Six inks, edges as if cut by hand, a little grain of the paper.
// Everything is painted once and then goes through this press, never while riding.
import { INKS, TONES, DEEP } from './inks.js';
export { INKS };
const NS = 'http://www.w3.org/2000/svg', made = new Set(); let press = null;
function filter(world, how, px) { // px: how fine the picture is, so that the cut looks the same on every size
  const id = `ink-${world}-${how}-${Math.round(px * 20)}`; if (made.has(id)) return id; made.add(id);
  if (!press) { press = document.createElementNS(NS, 'svg'); press.setAttribute('width', 0); press.setAttribute('height', 0); press.setAttribute('aria-hidden', 'true'); press.style.position = 'absolute'; document.body.append(press); }
  const f = document.createElementNS(NS, 'filter'), [r, g, b, lo, hi] = TONES[world], k = 1 / (hi - lo), row = `${r * k} ${g * k} ${b * k} 0 ${(-lo * k + DEEP[how]).toFixed(3)} `, ink = n => INKS[world].map(c => (parseInt(c.slice(1 + n * 2, 3 + n * 2), 16) / 255).toFixed(3)).join(' ');
  for (const [key, v] of Object.entries({ id, x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB' })) f.setAttribute(key, v);
  f.innerHTML = (how === 'floor' ? '' : `<feTurbulence type="fractalNoise" baseFrequency="${(0.03 / px).toFixed(4)}" numOctaves="3" seed="${world + 2}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${(8 * px).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/>`)
    + `<feColorMatrix values="${row + row + row}0 0 0 1 0"/><feComponentTransfer result="ink">${['R', 'G', 'B'].map((c, n) => `<feFunc${c} type="discrete" tableValues="${ink(n)}"/>`).join('')}</feComponentTransfer>`
    + `<feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .84  0 0 0 -2.1 .9" result="dust"/><feComposite in="dust" in2="ink" operator="atop"/>`;
  press.append(f); return id;
}
export function print(cv, world, how, px, jobs) { // jobs: print later in narrow strips, one at a time, so that no picture is held up
  const out = document.createElement('canvas'), c = out.getContext('2d'); out.width = cv.width; out.height = cv.height; if (c.filter === undefined || !(world >= 0)) return cv; // very old browsers: unprinted
  const f = `url(#${filter(world, how, px)})`, strip = (x, w) => { c.save(); c.beginPath(); c.rect(x, 0, w, cv.height); c.clip(); c.filter = f; c.drawImage(cv, 0, 0); c.restore(); };
  if (jobs) jobs.push((function* () { yield cv; for (let x = 0; x < cv.width; x += 256) { strip(x, 256); yield out; } })()); else strip(0, cv.width); return out;
}
