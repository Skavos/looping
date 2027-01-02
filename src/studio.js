// Hangs the paintings: fetches them, and lets a worker cut them into tiles, so that no picture of the ride waits for one.
import { GALLERY, fileOf, smallOf } from './gallery.js';
import { tilesOf } from './tiles.js';
import { groundOf } from './ground.js';
const KEEP = 3; // paintings kept at the same time, about 14 MB each
const noWorker = typeof PAINTER === 'undefined' || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined';
let kits = [], man = null;

export const hire = () => new Worker(URL.createObjectURL(new Blob([PAINTER], { type: 'text/javascript' })));
export function helper(got, lost) { // one more worker, only for pieces of the track, so that they never wait for a painting
  let man = null, dead = noWorker; const end = () => { if (!dead) { dead = true; lost(); } };
  return { ask(q) { if (!dead) try { if (!man) { man = hire(); man.onerror = end; man.onmessage = ({ data: m }) => m.failed ? end() : got(m); } man.postMessage(q); } catch { end(); } return !dead; } };
}
// kit: { world, w, h, tiles: Map(place -> { img, x, y, w, h }), waiting: tiles not shown to the browser yet, full }
const fresh = world => ({ world, w: 0, h: 0, ground: null, tiles: [], inbox: [], full: false, born: 0, failed: false });
export function get(world) { // the painting of this world; it may still be on its way
  let k = kits.find(k => k.world === world); if (!k) { k = fresh(world); load(k); } kits = [k, ...kits.filter(q => q !== k)];
  for (const old of kits.splice(KEEP)) { old.gone = true; setTimeout(() => { for (const t of [...old.tiles, ...old.inbox]) t.img.close?.(); old.ground?.close?.(); }, 1500); } // the picture on the screen may still use them
  return k;
}
export function prepare(...worlds) { for (const w of worlds.slice(0, KEEP - 1).reverse()) if (w != null && !kits.some(k => k.world === w)) get(w), kits.length > 1 && kits.push(kits.shift()); } // needed soon; the one on the screen stays the first
async function load(kit) {
  try {
    const r = await fetch(fileOf(kit.world)); if (!r.ok) throw Error(r.status); const blob = await r.blob();
    if (!noWorker) { man ||= listen(hire()); man.postMessage({ world: kit.world, blob }); return; }
    const pic = await createImageBitmap(blob); take({ world: kit.world, ground: groundOf(pic) }); const gen = tilesOf(pic); for (const t of gen) { take({ world: kit.world, ...t }); await new Promise(r => setTimeout(r, 30)); }
  } catch { kit.failed = true; setTimeout(() => { if (!kit.gone && !kit.full && navigator.onLine !== false) load(kit); }, 8000); } // without a net the colour of the painting stays
}
const listen = w => { w.onmessage = ({ data: m }) => take(m); return w; };
function take(m) { const kit = kits.find(k => k.world === m.world && !k.full); if (m.failed) { if (kit) kit.failed = true; return; } if (!kit) { (m.img || m.ground)?.close?.(); return; } if (m.ground) { kit.ground = m.ground; return; } if (m.done) { kit.done = true; return; } kit.w = m.W; kit.h = m.H; kit.inbox.push(m); }
export function work(show) { // once a picture: one more tile is handed to the browser before it is needed. true: something was done
  const kit = kits.find(k => k.inbox.length); if (kit) { const t = kit.inbox.shift(); kit.tiles.push(t); show(t.img); }
  for (const k of kits) if (k.done && !k.inbox.length && !k.full) { k.full = true; k.born = performance.now(); }
  return !!kit;
}
export const idle = () => kits.every(k => k.full || k.failed);

// small versions for the menus, the gates and the results; kept as long as the page lives
const little = new Map();
export function small(world) { let q = little.get(world); if (!q) { q = new Image(); q.decoding = 'async'; q.src = smallOf(world); little.set(world, q); q.decode?.().then(() => { q.ready = true; q.onready?.(); }).catch(() => { little.delete(world); }); } return q; }
const parts = {}; // the gilded frame and its lower edge
export function piece(name) { if (parts[name]) return parts[name]; const q = parts[name] = new Image(); q.src = `art/${name}.webp`; q.decode?.().then(() => { q.ready = true; }).catch(() => { setTimeout(() => { delete parts[name]; }, 8000); }); return q; }

// afterwards, one by one: everything else, so that the game is complete without a net
export async function fetchRest(first = []) { for (const files of [first, ...GALLERY.map((_, i) => [smallOf(i), fileOf(i)])]) for (const f of files) { try { if (!await caches?.match?.(new URL(f, location.href).href)) await (await fetch(f)).blob(); } catch { return; } await new Promise(r => setTimeout(r, 1500)); } }
