// The worker: paints the pictures of a world beside the game and sends them over one by one.
import { pictures } from './pictures.js';

let font = null, newest = 0; const rest = () => new Promise(r => setTimeout(r));
onmessage = async ({ data: q }) => {
  if ('font' in q) { if (q.font && self.fonts) font = new FontFace('Bowlby One', `url(${q.font})`).load().then(f => self.fonts.add(f)).catch(() => {}); return; } // for the signs
  newest = q.turn;
  try {
    await font; const have = new Set(q.have);
    for (const p of pictures(q.world, q.size, undefined, key => have.has(key))) { if (q.turn !== newest) return; const img = p.img.transferToImageBitmap(); postMessage({ turn: q.turn, ...p, img }, [img]); await rest(); } // a newer order comes first
    postMessage({ turn: q.turn, done: true });
  } catch (e) { postMessage({ failed: String(e) }); }
};
