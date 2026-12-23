// The worker: paints the pictures of a world, prints them dot by dot like the press in print.js, and sends them in narrow strips.
import { LAYERS, STAGE, layer, thing, ground, scatter } from './pictures.js';
import { press } from './press.js';

let font = null, newest = 0; const WIDE = 256, rest = () => new Promise(r => setTimeout(r));
onmessage = async ({ data: q }) => {
  if ('font' in q) { if (q.font && self.fonts) font = new FontFace('Bowlby One', `url(${q.font})`).load().then(f => self.fonts.add(f)).catch(() => {}); return; } // for the signs
  newest = q.turn;
  try {
    await font; const { world, size, tall, turn } = q;
    const send = async (name, pic, seed) => {
      if (!pic) return; const { cv, ...rest2 } = pic, w = cv.width, h = cv.height, c = cv.getContext('2d'), out = press(c.getImageData(0, 0, w, h), world, pic.how, pic.px); postMessage({ turn, name, seed, pic: rest2, wide: w, tall: h });
      for (let x = 0; x < w; x += WIDE) { const n = Math.min(WIDE, w - x), t = new OffscreenCanvas(n, h); t.getContext('2d', { willReadFrequently: true }).putImageData(out, -x, 0); const strip = t.transferToImageBitmap(); postMessage({ turn, x, strip }, [strip]); }
      await rest(); // a newer order comes first
    };
    for (const name in LAYERS) { if (turn !== newest) return; await send(name, layer(name, world, size, STAGE)); }
    if (turn !== newest) return; await send('ground', ground(world, tall));
    const seen = new Set(); for (const p of scatter(world, 0)) if (!seen.has(p.seed)) { seen.add(p.seed); if (turn !== newest) return; await send('sprite', thing(world, p, tall), p.seed); }
    if (turn === newest) postMessage({ turn, done: true });
  } catch (e) { postMessage({ failed: String(e) }); }
};
