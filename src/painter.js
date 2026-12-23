// The worker: paints the pictures of a world beside the game and sends them over one by one.
import { pictures, soft } from './pictures.js';
import { paintCell } from './trace.js';

let font = null, newest = 0; const rest = () => new Promise(r => setTimeout(r));
onmessage = async ({ data: q }) => {
  if ('font' in q) { if (q.font && self.fonts) font = new FontFace('Bowlby One', `url(${q.font})`).load().then(f => self.fonts.add(f)).catch(() => {}); return; } // for the signs
  if ('cell' in q) { try { const img = paintCell(new OffscreenCanvas(q.w, q.h), soft, q).transferToImageBitmap(); postMessage({ key: q.cell, turn: q.turn, img }, [img]); } catch (e) { postMessage({ failed: String(e) }); } return; } // a piece of the track
  newest = q.turn;
  try {
    await font; const have = new Set(q.have);
    for (const p of pictures(q.world, q.size, undefined, key => have.has(key))) { if (q.turn !== newest) return; const img = p.img.transferToImageBitmap(); postMessage({ turn: q.turn, ...p, img }, [img]); await rest(); } // a newer order comes first
    postMessage({ turn: q.turn, done: true });
  } catch (e) { postMessage({ failed: String(e) }); }
};
