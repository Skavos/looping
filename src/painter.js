// The worker: cuts paintings and paints pieces of the track beside the game, and sends them over one by one.
import { tilesOf, soft } from './tiles.js';
import { paintCell } from './trace.js';
import { groundOf } from './ground.js';
const rest = () => new Promise(r => setTimeout(r));
onmessage = async ({ data: q }) => {
  try {
    if ('cell' in q) { const img = paintCell(new OffscreenCanvas(q.w, q.h), soft, q).transferToImageBitmap(); postMessage({ key: q.cell, turn: q.turn, img }, [img]); return; }
    const pic = await createImageBitmap(q.blob), ground = groundOf(pic).transferToImageBitmap(); postMessage({ world: q.world, ground }, [ground]); await rest();
    for (const t of tilesOf(pic)) { const img = t.img.transferToImageBitmap(); postMessage({ world: q.world, ...t, img }, [img]); await rest(); }
    postMessage({ world: q.world, done: true });
  } catch (e) { postMessage({ world: q.world, failed: String(e) }); }
};
