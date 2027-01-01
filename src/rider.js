// How a rider who is not a person decides: the test rider in tools/, and the rival who comes along on the endless track (mate.js).
const index = new WeakMap(); // plain pieces of line by whole metres: of a whole track, or of each stretch of one that grows
function pieces(of) {
  let m = index.get(of); if (m && m.strips === of.strips) return m;
  m = new Map(); m.strips = of.strips;
  for (const s of of.strips) for (let i = 1; i < s.length; i++) {
    const a = s[i - 1], b = s[i];
    if (a.half || b.half || b.x <= a.x) continue;
    for (let k = Math.floor(a.x); k <= Math.floor(b.x); k++) { if (!m.has(k)) m.set(k, []); m.get(k).push([a, b]); }
  }
  index.set(of, m); return m;
}
export function heightAt(track, x, y) { // slope and height of the highest non-loop track below y
  let best = null;
  for (const of of track.chunks || [track]) for (const [a, b] of pieces(of).get(Math.floor(x)) || []) {
    if (a.x > x || b.x <= x) continue;
    const py = a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
    if (py < y + 0.8 && (!best || py > best.y)) best = { y: py, a: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  for (const q of track.pegs || []) if (q.r > 3 && Math.abs(x - q.x) < q.r * 0.9) { const d = x - q.x, h = Math.sqrt(q.r * q.r - d * d), py = q.y + h; if (py < y + 0.8 && (!best || py > best.y)) best = { y: py, a: Math.atan2(-d, h) }; } // a ball as big as a house is ground as well
  for (const s of track.seesaws) if (Math.abs(x - s.x) < s.len / 2 && s.y < y + 1.5) best = { y: s.y, a: 0 };
  return best;
}

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function steer(sim, track, limit, bias = 0) { // one decision: keeps the bike along the ground it rides on or will land on
      const p = sim.bike.getPosition(), vel = sim.bike.getLinearVelocity(), ang = sim.bike.getAngle(), om = sim.bike.getAngularVelocity();
      if (sim.grounded && track.ways?.some(w => w.back && p.x > w.x0 && p.x < w.x1 && p.y > w.back && p.y < w.top)) return { gas: 0, brake: vel.x > -4 ? 1 : 0, lean: Math.max(-1, Math.min(1, ang * 2 + om * 0.35)) }; // here the way forward leads backward
      const calm = track.ways?.find(w => w.slow && p.x > w.x0 && p.x < w.x1 && p.y > w.low && p.y < w.top); if (calm) limit = Math.min(limit, calm.slow); // a place where one goes gently
      const inLoop = track.loops.some(l => Math.hypot(p.x - l.cx, p.y - l.cy) < l.r + 0.2);
      let lean = 0;
      if (!inLoop) {
        let want = 0;
        if (sim.grounded) { const h = heightAt(track, p.x, p.y); want = h ? h.a + bias : 0; }
        else { // look where it will come down
          let t = 0, h = null;
          for (t = 0.05; t < 2.4; t += 0.05) {
            const fx = p.x + vel.x * t, fy = p.y + vel.y * t - track.gravity * t * t / 2;
            h = heightAt(track, fx, fy + 0.2);
            if (h && fy - 0.6 < h.y) break; h = null;
          }
          want = h ? h.a : 0;
        }
        const e = wrap(want - ang);
        lean = Math.max(-1, Math.min(1, -(e * 3 - om * 0.35)));
      }
      const fast = sim.speed > limit;
      return { gas: fast ? 0 : 1, brake: fast && sim.speed > limit + 2 && sim.grounded ? 0.6 : 0, lean };
}
