// The track as ready-made pictures. The plane is cut into squares; whatever a square holds is painted once, ahead of the ride and beside it, and then only copied.
// Drawing a line is hard work for the graphics chip of a phone, copying a picture is next to nothing.
import { within, paintCell } from './trace.js';
import { sheet } from './pictures.js';
import { helper } from './studio.js';

const SIDE = 512, ROOM = 56e6; // dots along one square; bytes kept at most
const id = (world, ix, iy) => (world * 65536 + ix + 64) * 512 + iy + 64, column = key => Math.floor(key / 512) % 65536 - 64;

export class Cells {
  constructor() { this.map = new Map(); this.asked = new Map(); this.bytes = this.turn = this.tick = this.late = 0; this.fresh = []; this.man = helper(m => this.take(m), () => { this.asked.clear(); }); }
  reset(parts, R, home) { // another track or another size of the screen
    for (const q of this.map.values()) wipe(q); for (const m of this.fresh) m.img.close(); this.map.clear(); this.asked.clear(); this.fresh = []; this.bytes = 0; this.turn++; // what is still on its way belongs to the old track
    this.parts = parts; this.R = R; this.w = SIDE / R; this.home = home;
  }
  plan(world, ix, iy) { // what a square holds, cut to where there is something; null: nothing
    const { w, R } = this, x = ix * w, y = (iy + 1) * w, g = within({ x0: x, x1: x + w, y0: y - w, y1: y }, this.parts); if (!g) return null;
    const { box, ...rest } = g, l = Math.max(0, Math.floor((box.x0 - x) * R)), r = Math.min(SIDE, Math.ceil((box.x1 - x) * R)), t = Math.max(0, Math.floor((y - box.y1) * R)), b = Math.min(SIDE, Math.ceil((y - box.y0) * R)); if (r <= l || b <= t) return null;
    return { world, R, x: l, y: t, w: r - l, h: b - t, x0: x + l / R, y1: y - t / R, g: rest };
  }
  keep(key, q, img) { const o = { x: q.x, y: q.y, w: q.w, h: q.h, at: q.x0, img, used: this.tick }; this.map.set(key, o); this.bytes += q.w * q.h * 4; if (this.bytes > ROOM) this.tidy(); return o; }
  stale(x0, x1) { // new ground: what was painted there before is not whole
    for (const [key, q] of this.map) { const x = column(key) * this.w; if (x < x1 && x + this.w > x0) this.lose(key, q); } for (const key of this.asked.keys()) { const x = column(key) * this.w; if (x < x1 && x + this.w > x0) this.asked.delete(key); }
  }
  lose(key, q) { if (q.img) this.bytes -= q.w * q.h * 4; wipe(q); this.map.delete(key); }
  tidy() { // the squares not seen for longest go; the place where the ride starts again stays
    for (const [key, q] of [...this.map].filter(([, q]) => q.img && q.used < this.tick - 90 && !(q.at > this.home() - 24 && q.at < this.home() + 30)).sort((a, b) => a[1].used - b[1].used)) { if (this.bytes < ROOM * 0.8) return; this.lose(key, q); }
  }
  get(world, ix, iy) { // needed now: if it is not there yet, it is painted at once
    const key = id(world, ix, iy); let q = this.map.get(key);
    if (!q) { const i = this.fresh.findIndex(m => m.key === key), p = this.asked.get(key) || this.plan(world, ix, iy); this.asked.delete(key); if (i >= 0) q = this.keep(key, p, this.fresh.splice(i, 1)[0].img); else if (p) { this.late++; q = this.keep(key, p, paintCell(sheet(p.w, p.h), undefined, p)); } else this.map.set(key, q = NONE); }
    q.used = this.tick; return q;
  }
  lacks(world, x0, y0, x1, y1) { // how many squares of this view are not painted yet. Right after a start nothing is, then the view draws the line itself for a few pictures
    const w = this.w; let n = 0; for (let ix = Math.floor(x0 / w); ix * w < x1; ix++) for (let iy = Math.floor(y0 / w); iy * w < y1; iy++) { const key = id(world, ix, iy); if (this.map.has(key) || this.fresh.some(m => m.key === key)) continue; if (this.asked.has(key) || this.plan(world, ix, iy)) n++; else this.map.set(key, NONE); } return n;
  }
  take(m) { if (m.turn === this.turn && this.asked.has(m.key)) this.fresh.push(m); else m.img.close(); }
  // Once a picture: one new square is shown to the browser, one more is ordered. places: [world, x0, y0, x1, y1], the most urgent first
  ahead(show, places) {
    this.tick++; const m = this.fresh.shift(); if (m) { const q = this.asked.get(m.key); this.asked.delete(m.key); if (q && !this.map.has(m.key)) { this.keep(m.key, q, m.img); show(m.img); } else m.img.close(); }
    if (this.asked.size > 2) return; const w = this.w; let looks = 6;
    for (const [world, x0, y0, x1, y1] of places) for (let ix = Math.floor(x0 / w); ix <= x1 / w; ix++) for (let iy = Math.floor(y0 / w); iy <= y1 / w; iy++) {
      const key = id(world, ix, iy), have = this.map.get(key); if (have) { have.used = this.tick; continue; } if (this.asked.has(key)) continue;
      const p = this.plan(world, ix, iy); if (!p) { this.map.set(key, NONE); if (!--looks) return; continue; }
      if (this.man.ask({ cell: key, turn: this.turn, ...p })) this.asked.set(key, p); else if (this.tick % 3 === 0) { const q = this.keep(key, p, paintCell(sheet(p.w, p.h), undefined, p)); show(q.img); } return;
    }
  }
  draw(c, world, left, low, S, W, H, spare) { // spare: only what is there already. the canvas counts dots here; the edges of the squares fall on whole dots, so that no seam shows
    const w = this.w, X = i => Math.round((i * w - left) * S), Y = i => Math.round(H - (i * w - low) * S);
    for (let ix = Math.floor(left / w); ix * w < left + W / S; ix++) for (let iy = Math.floor(low / w); iy * w < low + H / S; iy++) {
      const q = spare ? this.map.get(id(world, ix, iy)) : this.get(world, ix, iy); if (!q?.img) continue; const x = X(ix), y = Y(iy + 1), kx = (X(ix + 1) - x) / SIDE, ky = (Y(iy) - y) / SIDE; c.drawImage(q.img, x + q.x * kx, y + q.y * ky, q.w * kx, q.h * ky);
    }
  }
}
const NONE = { img: null, used: 0 };
const wipe = q => { if (q.img?.close) q.img.close(); else if (q.img) q.img.width = 0; };
