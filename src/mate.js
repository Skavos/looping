// The rival on a new endless track: one of the three from the races (cup.js). He really rides there, by the same physics and with the same vehicle, and can fall as well.
// He begins where one begins oneself, at the start and after every fall. Whoever leaves him far behind meets the next one further on.
import { Sim, PACE } from './sim.js';
import { steer } from './rider.js';
import { dice } from './endless.js';

// late: after how many times 25 ms the hand follows, shaky: how restless it is, pace: share of the full speed, waver: how much that changes from one time to the next
export const WHO = [{ late: 5, shaky: 0.14, pace: 1, waver: 0.04 }, { late: 6, shaky: 0.2, pace: 0.94, waver: 0.12 }, { late: 5, shaky: 0.08, pace: 0.88, waver: 0.02 }];
export const LOST = 90, FORM = [0.6, 1]; // so many metres behind he is left behind for good; form: how good he is by the last times
const EASY = 25, WAITS = 95, DOWN = 1.4; // further ahead than EASY he takes it easier, at WAITS he stops: there the ground ends

class Body extends Sim { breakUp() {} } // no rider pops off: he is made of paper
// The same ground for somebody else: he lays nothing, clears nothing and takes nothing away
const side = track => { let seen = track.version; return Object.create(track, { hearts: { value: [] }, finds: { value: [] }, start: { value: track.start, writable: true }, here: { value: track.here, writable: true }, gravity: { value: track.gravity, writable: true }, advance: { value() { const more = track.version !== seen; seen = track.version; return more; } } }); };

export class Mate {
  constructor(track, spec, seed, form = 0.85) {
    this.track = track; this.spec = spec; this.D = dice(seed).next; this.form = form; this.who = Math.floor(this.D() * 3); this.beaten = 0; this.ground = side(track); this.sim = new Body(this.ground, spec); this.home = this.sim.bodies.map(b => { const p = b.getPosition(), q = this.sim.bike.getPosition(); return [p.x - q.x, p.y - q.y]; }); this.next(track.here, true);
  }
  next(chunk, same) { // he stands at the start of this stretch
    const w = WHO[this.who = same ? this.who : (this.who + 1) % 3]; this.pace = w.pace + (this.D() * 2 - 1) * w.waver; this.put(chunk); this.state = 'waits'; this.chunk = chunk;
  }
  put(chunk) {
    const { sim } = this, { r, ay } = this.spec; this.ground.here = chunk; sim.bodies.forEach((b, i) => { b.setPosition({ x: chunk.start.x + this.home[i][0], y: chunk.start.y + r - ay + 0.02 + this.home[i][1] }); b.setAngle(0); b.setLinearVelocity({ x: 0, y: 0 }); b.setAngularVelocity(0); });
    sim.pull(chunk.g); sim.state = 'ready'; sim.pending = sim.leap = sim.sink = sim.swing = null; sim.came = { x: 0, y: 0 }; sim.aloft = sim.hung = sim.still = sim.air = sim.airSpin = sim.spun = sim.glow = sim.tip = 0; sim.far = chunk.start.x; this.at = chunk; this.hand = []; this.shake = this.n = this.idle = 0; this.best = chunk.start.x; this.cmd = { gas: 1, brake: 0, lean: 0 };
  }
  get pose() { const of = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; }, { bike, rear, front } = this.sim; return { bike: of(bike), rear: of(rear), front: of(front) }; }
  get far() { return this.sim.far; }
  get here() { return this.state !== 'away'; }
  step(x, far, speed) { // one step, x, far, speed: where I am, how far I have come and how fast. True once he has been left behind
    const { sim, track } = this, w = WHO[this.who];
    if (this.state === 'away') { const c = track.chunks.find(c => c.stage > this.at.stage && c.start.x > far + 30); if (c) this.next(c); return false; } // the next one stands where the next part begins
    if (this.state === 'waits') { sim.step({ gas: 0, brake: 1, lean: 0 }); if (far > this.chunk.start.x + 0.3) { this.state = 'rides'; sim.state = 'run'; const v = Math.min(speed, this.spec.top * 0.9); if (v > 3) for (const b of sim.bodies) b.setLinearVelocity({ x: v, y: 0 }); } return false; }
    if (this.state === 'down') { if ((this.rest -= 1 / 120 / PACE) < 0) { if (track.chunks.includes(this.at)) { this.put(this.at); this.state = 'rides'; sim.state = 'run'; } else return this.leave(); } else sim.step({ gas: 0, brake: 0, lean: 0 }); return false; }
    const gap = sim.far - far; if (gap < -LOST || !track.chunks.some(c => sim.bike.getPosition().x < c.x1 && sim.bike.getPosition().x > c.x0 - 3)) return this.leave(); if (gap > WAITS) return false;
    if (this.n++ % 3 === 0) {
      this.shake = this.shake * 0.96 + (this.D() - 0.5) * w.shaky; const limit = this.spec.top * this.pace * this.form * Math.max(0.5, Math.min(1, 1 - (gap - EASY) / 90)), c = steer(sim, this.ground, limit), back = this.idle > 240 && this.idle % 480 < 240;
      this.hand.push({ gas: back ? 0 : c.gas, brake: back ? 1 : c.brake, lean: Math.max(-1, Math.min(1, c.lean + this.shake)) }); if (this.hand.length > w.late * PACE) this.cmd = this.hand.shift();
    }
    sim.step(this.cmd); if (sim.far > this.best + 0.05) { this.best = sim.far; this.idle = 0; } else this.idle++;
    for (const c of track.chunks) if (c.start.x < sim.far && c.x0 > this.at.x0 && sim.bike.getPosition().x > c.start.x && sim.bike.getPosition().y > c.start.y - 0.5) this.at = c;
    if (sim.state === 'crashed') { this.state = 'down'; this.rest = DOWN; }
    return false;
  }
  leave() { this.state = 'away'; this.beaten++; this.form = Math.min(FORM[1], this.form + 0.05); return true; }
  again(chunk, far) { // I have fallen: both begin anew at this stretch. Was he far ahead, he is a little slower from now on
    if (this.here && this.state !== 'waits' && this.sim.far - far > 40) this.form = Math.max(FORM[0], this.form - 0.05); this.next(chunk, true);
  }
}
