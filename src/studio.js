// Keeps the painted worlds. Whatever comes next is painted ahead by the worker; the page itself paints only what is needed at once and not there yet.
import { pictures } from './pictures.js';
const KEEP = 5; // worlds kept at the same time
let size = { w: 0, h: 0, dpr: 1 }, kits = [], order = null, wish = [], man = null, off = typeof PAINTER === 'undefined' || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined', turn = 0;

const add = (kit, { key, name, ...p }) => { kit.has.add(key); if (name) { (kit[name] ||= { ...p, tiles: [] }).tiles.push(p); } else if (key === 'ground') kit.ground = p; else kit.sprites.set(+key.slice(1), p); };
const fresh = world => ({ world, has: new Set(), sprites: new Map(), full: false });
function kitOf(world) { let k = kits.find(k => k.world === world); if (!k) k = fresh(world); kits = [k, ...kits.filter(q => q !== k)]; for (const old of kits.splice(KEEP)) wipe(old); return k; }
const wipe = kit => { for (const p of [...(kit.far?.tiles || []), ...(kit.mid?.tiles || []), ...kit.sprites.values(), ...(kit.ground ? [kit.ground] : [])]) p.img.close?.(); };
const paint = kit => pictures(kit.world, size, undefined, key => kit.has.has(key));
function take() { let n = 0; for (const p of order?.inbox.splice(0) || []) { if (order.kit.has.has(p.key)) p.img.close(); else { add(order.kit, p); n++; } } return n; }

const hire = () => new Worker(URL.createObjectURL(new Blob([PAINTER], { type: 'text/javascript' })));
export function helper(got, lost) { // one more worker, only for pieces of the track, so that they never wait for a whole world
  let man = null, dead = off; const end = () => { if (!dead) { dead = true; lost(); } };
  return { ask(q) { if (!dead) try { if (!man) { man = hire(); man.onerror = end; man.onmessage = ({ data: m }) => m.failed ? end() : got(m); } man.postMessage(q); } catch { end(); } return !dead; } };
}

export function resize(w, h, dpr) { if (size.w === w && size.h === h && size.dpr === dpr) return; size = { w, h, dpr }; drop(); }
export function drop() { stop(); const old = kits; kits = []; setTimeout(() => old.forEach(wipe), 1000); } // the picture on the screen may still use them
const stop = () => { if (order) for (const p of order.inbox) p.img.close(); order = null; turn++; };
export function get(world) { // everything about this world, now
  if (order?.kit.world === world) take(); const kit = kitOf(world); if (!kit.full) { for (const p of paint(kit)) add(kit, p); kit.full = true; } if (order?.kit === kit) stop(); next(); return kit;
}
export function once(world, { w, h, dpr }, long) { const kit = fresh(world); for (const p of pictures(world, { w, h, dpr }, long)) add(kit, p); return kit; } // for one still picture
export function prepare(...worlds) { wish = worlds; next(); } // everything about these worlds, soon, one after the other
function next() {
  const world = wish.find(w => !kits.some(k => k.world === w && k.full)); if (world == null || order?.kit.world === world || !size.w) return; stop(); const kit = kitOf(world);
  order = { kit, inbox: [], done: false, steps: null }; if (!off) try {
    if (!man) {
      man = hire(); man.onerror = fail;
      man.onmessage = ({ data: m }) => { if (m.failed) fail(); else if (order && m.turn === turn) { if (m.done) order.done = true; else order.inbox.push(m); } else m.img?.close(); };
      man.postMessage({ font: document.querySelector('style')?.textContent.match(/"Bowlby One"[^}]*?url\((data:[^)]+)\)/)?.[1] });
    }
    man.postMessage({ turn, world, size, have: [...kit.has] }); return;
  } catch { fail(); }
  order.steps = paint(kit);
}
const fail = () => { off = true; man = null; if (order) order.steps = paint(order.kit); }; // forbidden here: the page paints itself, bit by bit
export function work(show, slowly) { // once a picture: takes over one finished picture; show: hands it to the browser before it is needed
  if (!order) return; const { kit, inbox, steps } = order; let p = null;
  if (steps) { if (slowly) return; const n = steps.next(); if (n.done) { kit.full = true; order = null; next(); return; } p = n.value; }
  else { p = inbox.shift(); if (!p) { if (order.done) { kit.full = true; order = null; next(); } return; } if (kit.has.has(p.key)) { p.img.close(); return; } }
  add(kit, p); show(p.img);
}
