// The look of every world: a printed travel poster. Six inks, edges as if cut by hand, a little grain of the paper.
// Everything is painted once and then goes through this press, never while riding.
export const INKS = [ // from dark to light, one row a world
  ['#3a1d2c', '#8f3a2f', '#d2653a', '#ef9d50', '#f8ce84', '#fdf0cf'], // canyon
  ['#0f2f33', '#1b5b4d', '#3f8f5c', '#93bf62', '#e8dc8c', '#fbf4d2'], // jungle
  ['#1b2a4c', '#345b8e', '#6fa5c6', '#b3d6e0', '#f3d9c8', '#fffaf0'], // antarctica
  ['#150f24', '#3b1d42', '#7d2a47', '#cb4f3a', '#f3963d', '#ffdb80'], // cave
  ['#0b1028', '#212a58', '#503f88', '#b45590', '#f28b6b', '#ffe2ac'], // space
  ['#2b2348', '#1f6c78', '#4fa39a', '#e8683f', '#f8bd5c', '#fff4da'], // nursery
  ['#2a2c50', '#2d6a7a', '#dd5f3b', '#f3ac3c', '#fbd877', '#fff5d8'], // kitchen
  ['#0d1032', '#232660', '#46439a', '#8c6fc2', '#f2a86b', '#ffeab4'], // lights out
  ['#120b2d', '#3b1762', '#8b1f7a', '#ea3a8b', '#ff8c6b', '#9ff2f5'], // neon city
  ['#3a1936', '#9d2441', '#e3503c', '#f59b4b', '#fbd37d', '#fff3d6'], // fun fair
  ['#0a2a47', '#0f5672', '#1f8f98', '#62c4aa', '#f3d581', '#fff3cf'], // under water
  ['#2e3b72', '#5d73b6', '#e27a61', '#f5b99c', '#f9ddc6', '#fffaf0'], // clouds
  ['#110f28', '#2b2652', '#4d407f', '#8c609c', '#e9a25b', '#ffeaa8'], // haunted castle
  ['#5a1f47', '#25817f', '#ee6389', '#f8a3ab', '#fbd9c0', '#fff8e8'], // candy land
  ['#2b2a40', '#8b402d', '#dd6b2f', '#f3ae40', '#d5dcc9', '#fbf3dc'], // building site
  ['#16314c', '#1f7088', '#41b1a5', '#f18b5b', '#fbd07d', '#fff5d6'], // south sea
];
// how light becomes ink: weight of red, green, blue, then the darkest and the brightest tone of the painting
const TONES = [
  [0.3, 0.59, 0.11, 0.08, 1.09], [0.3, 0.59, 0.11, 0.05, 0.98], [0.8, 0.2, 0, 0.2, 1], [0.45, 0.45, 0.1, 0.02, 0.72], [0.35, 0.45, 0.2, 0.0, 0.72], [0.5, 0.5, 0, 0.0, 1.02],
  [0.3, 0.59, 0.11, 0.1, 1], [0.3, 0.4, 0.3, 0.03, 0.62], [0.4, 0.4, 0.2, 0.03, 0.85], [0.3, 0.59, 0.11, 0.1, 1], [0.3, 0.59, 0.11, 0.08, 1], [0.85, 0.15, 0, 0.28, 1.13],
  [0.35, 0.35, 0.3, 0.04, 0.62], [0.05, 0.95, 0, 0.26, 1.08], [0, 0.55, 0.45, 0.1, 1.12], [0.6, 0.4, 0, 0.1, 1.1],
];
const DEEP = { far: 0.05, mid: -0.05, prop: -0.03, floor: 0 }; // near things are printed darker than far ones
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
