// Bike physics. No DOM in here, so the test bot can ride the same tracks.
import { World, Vec2, Chain, Circle, Polygon, Box, Edge, WheelJoint, RevoluteJoint } from 'planck';

export const DT = 1 / 120;
const TRACK = 1, UP = 2, DOWN = 4, FLOOR = 8, BIKE = 16, BLOCK = 32, DEBRIS = 64;

const v = (x, y) => new Vec2(x, y);
const clamp = x => Math.max(-1, Math.min(1, x));

export class Sim {
  constructor(track, spec) {
    this.track = track; this.spec = spec; this.solid = spec.ghost ? 0 : BLOCK;
    this.time = 0; this.state = 'ready'; this.events = [];
    this.flips = 0; this.airSpin = 0; this.air = 0;
    const w = this.world = new World({ gravity: v(0, -(this.g = track.gravity)) });
    this.buildTrack(w, track);
    this.buildBike(w, track.start);
    this.grounds = new Map();
    w.on('begin-contact', c => this.contact(c, 1));
    w.on('end-contact', c => this.contact(c, -1));
    w.on('post-solve', (c, imp) => {
      const a = c.getFixtureA().getUserData(), b = c.getFixtureB().getUserData();
      const n = imp.normalImpulses[0];
      if (n > 0.55 && (a === 'wheel' || b === 'wheel')) this.events.push({ type: 'land', force: n });
      if (n > 0.03 && (a === 'block' || b === 'block')) this.events.push({ type: 'knock', force: n });
    });
  }

  buildTrack(w, t) {
    const ground = w.createBody();
    for (const strip of t.strips) {
      let from = 0;
      const kind = i => strip[i].half; // kind of the segment ending in point i
      for (let i = 1; i <= strip.length; i++) {
        if (i < strip.length && i > 1 && kind(i) === kind(from + 1)) continue;
        if (i === 1) continue;
        const pts = strip.slice(from, i).filter((p, k, all) => !k || Math.hypot(p.x - all[k - 1].x, p.y - all[k - 1].y) > 0.02);
        if (pts.length > 1) {
          const chain = new Chain(pts.map(p => v(p.x, p.y)), false);
          const before = strip[from - 1], after = strip[i + 1];
          if (before) chain.setPrevVertex(v(before.x, before.y));
          if (after) chain.setNextVertex(v(after.x, after.y));
          const half = kind(from + 1);
          ground.createFixture(chain, { friction: 1, userData: 'track', filterCategoryBits: half === 1 ? UP : half === 2 ? DOWN : TRACK });
        }
        from = i - 1;
      }
    }
    const floor = w.createBody();
    floor.createFixture(new Edge(v(-60, 0), v(t.end.x + 80, 0)), { friction: 0.8, userData: 'floor', filterCategoryBits: FLOOR });
    ground.createFixture(new Edge(v(0, t.start.y), v(0, t.start.y + 6)), { friction: 0, userData: 'wall', filterCategoryBits: TRACK });

    this.blocks = t.blocks.map(b => {
      const body = w.createDynamicBody({ position: v(b.x, b.y) });
      body.createFixture(new Box(b.s / 2, b.s / 2), { density: 0.12, friction: 0.5, restitution: 0.1, userData: 'block', filterCategoryBits: BLOCK, filterMaskBits: TRACK | FLOOR | BIKE | BLOCK });
      return { body, s: b.s, k: b.k };
    });
    this.seesaws = t.seesaws.map(s => {
      const body = w.createDynamicBody({ position: v(s.x, s.y - 0.06), angularDamping: 1.2 });
      body.createFixture(new Box(s.len / 2, 0.06), { density: 0.9, friction: 1, userData: 'track', filterCategoryBits: TRACK, filterMaskBits: BIKE | BLOCK | DEBRIS });
      w.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: -0.3, upperAngle: 0.3 }, ground, body, v(s.x, s.y - 0.06)));
      body.setAngle(0.3);
      return { body, len: s.len };
    });
  }

  buildBike(w, start) {
    const { r, ax, ay, hz, damp, grip } = this.spec;
    const p = v(start.x, start.y + r - ay + 0.02);
    const opt = { filterCategoryBits: BIKE, filterMaskBits: this.maskFor('wheel', true) };
    const shell = { filterCategoryBits: BIKE, filterMaskBits: this.maskFor('frame', true) };
    this.bike = w.createDynamicBody({ position: p, allowSleep: false, bullet: true, angularDamping: 0.1 });
    this.bike.createFixture(new Polygon([v(-0.5, -0.12), v(0.25, -0.2), v(0.55, 0.1), v(0.4, 0.32), v(-0.5, 0.24)]), { density: 1.9, friction: 0.25, userData: 'frame', ...shell });
    this.head = this.bike.createFixture(new Circle(v(0.02, 0.93), 0.19), { density: 0.05, userData: 'head', filterCategoryBits: BIKE, filterMaskBits: this.maskFor('head', true) });
    const wheel = x => {
      const b = w.createDynamicBody({ position: v(p.x + x, p.y + ay), allowSleep: false, bullet: true });
      b.createFixture(new Circle(r), { density: 0.55 * (0.34 / r) ** 2, friction: grip, restitution: 0.05, userData: 'wheel', ...opt });
      return b;
    };
    this.rear = wheel(-ax); this.front = wheel(ax);
    const joint = b => w.createJoint(new WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0, frequencyHz: hz, dampingRatio: damp }, this.bike, b, b.getPosition(), v(0, 1)));
    this.jRear = joint(this.rear); this.jFront = joint(this.front);
    this.bodies = [this.bike, this.rear, this.front];
    this.mode = this.bodies.map(() => ({ up: true, side: 0, loop: null }));
    this.mass = this.bodies.reduce((m, b) => m + b.getMass(), 0);
    this.inertia = this.bike.getInertia() + 2 * this.rear.getMass() * 0.55;
  }

  maskFor(part, up) {
    if (part !== 'wheel' && this.spec.ghost) return FLOOR;
    return TRACK | FLOOR | (up ? UP : DOWN) | (part === 'head' ? 0 : this.solid);
  }

  contact(c, d) {
    const fa = c.getFixtureA(), fb = c.getFixtureB(), a = fa.getUserData(), b = fb.getUserData();
    const pair = (x, y) => (a === x && b === y) || (a === y && b === x);
    if (a === 'wheel' || b === 'wheel') {
      const body = (a === 'wheel' ? fa : fb).getBody();
      this.grounds.set(body, (this.grounds.get(body) || 0) + d);
    }
    if (d < 0 || this.state !== 'run') return;
    if (pair('head', 'track')) this.crash('head');
    else if (a === 'floor' || b === 'floor') {
      const o = a === 'floor' ? b : a;
      if (o === 'wheel' || o === 'frame' || o === 'head') this.crash('floor');
    }
  }
  crash(why) { this.pending = why; }

  // loops overlap themselves: each part of the bike rides either the rising or the falling half
  sortLoops() {
    const loops = this.track.loops;
    if (!loops.length) return;
    this.bodies.forEach((b, i) => {
      const p = b.getPosition(), m = this.mode[i];
      let l = loops[0];
      for (const o of loops) if (Math.abs(o.cx - p.x) < Math.abs(l.cx - p.x)) l = o;
      const side = p.x < l.cx ? -1 : 1;
      let up = m.up;
      if (m.loop !== l) { m.loop = l; m.side = 0; up = side < 0; }
      if (p.x < l.cx - l.r - 1) up = true;
      else if (p.x > l.cx + l.r + 1) up = false;
      else if (m.side && side !== m.side && p.y > l.cy) up = side > 0;
      m.side = side;
      if (up !== m.up) {
        m.up = up;
        for (let f = b.getFixtureList(); f; f = f.getNext()) {
          f.setFilterData({ groupIndex: 0, categoryBits: BIKE, maskBits: this.maskFor(f.getUserData(), up) });
        }
      }
    });
  }

  get grounded() { return (this.grounds.get(this.rear) > 0 ? 1 : 0) + (this.grounds.get(this.front) > 0 ? 2 : 0); }
  get speed() { return this.bike.getLinearVelocity().length(); }

  // input: { gas: 0..1, brake: 0..1, lean: -1 (back) .. 1 (forward) }
  step(input) {
    this.events.length = 0;
    const live = this.state === 'run';
    if (live) this.time += DT;
    if (live) { this.drive(input); this.checkHung(input); }
    else for (const j of [this.jRear, this.jFront]) { j.setMotorSpeed(0); j.setMaxMotorTorque(this.state === 'crashed' ? 0 : this.mass * 2.4); }
    this.world.step(DT, 8, 4);
    if (this.pending) { const why = this.pending; this.pending = null; this.state = 'crashed'; this.breakUp(); this.events.push({ type: 'crash', why }); }
    this.sortLoops();
    if (this.state === 'run') {
      this.countFlips();
      const p = this.bike.getPosition();
      if (p.x > this.track.end.x && p.y > this.track.end.y - 1) { this.state = 'done'; this.events.push({ type: 'done' }); }
    }
  }

  drive({ gas, brake, lean }) {
    const { r, pull, spin, twist } = this.spec;
    const g = this.grounded, spinR = -this.rear.getAngularVelocity(), top = this.spec.top / r;
    const m = this.mass;
    for (const [j, wheel, share] of [[this.jRear, this.rear, 0.7], [this.jFront, this.front, 0.3]]) {
      const w = -wheel.getAngularVelocity();
      if (brake) {
        const back = j === this.jRear && spinR < 1.5, crab = this.spec.back > 10;
        if (back || (crab && spinR < 1.5)) { j.setMotorSpeed(this.spec.back / r); j.setMaxMotorTorque(m * (crab ? pull * r * (0.3 + share * 0.4) : 1.6) * brake); }
        else { j.setMotorSpeed(0); j.setMaxMotorTorque(m * 2.6 * brake); }
      } else if (gas && w < top) { j.setMotorSpeed(-top); j.setMaxMotorTorque(m * pull * r * share * gas); }
      else { j.setMotorSpeed(0); j.setMaxMotorTorque(m * 0.03); }
    }
    const omega = this.bike.getAngularVelocity(), I = this.inertia, on = Math.abs(lean) > 0.03;
    if (g) { // on the ground leaning is gentle, so a wheelie can be balanced
      if (on) this.bike.applyTorque(clamp((-lean * 2.4 - omega) / 0.8) * 0.85 * m * this.g * this.spec.ax, true);
    } else { // in the air tilt is a spin rate: hold still and the bike holds still
      const d = (on ? -lean * spin : 0) - omega, easing = Math.sign(d) !== Math.sign(omega) && Math.abs(omega) > 0.2;
      this.bike.applyTorque(clamp(d / 1.4) * I * twist * (easing ? 0.7 : 1), true);
    }
    if (this.spec.glide) for (const b of this.bodies) b.setGravityScale(!g && gas && this.bike.getLinearVelocity().y < 1 ? this.spec.glide : 1);
    // the engine alone should lift the nose a little, not flip the bike
    if (gas && g & 1) this.bike.applyTorque(-m * pull * r * 0.45 * gas, true);

    if (g && this.state === 'run') {
      const p = this.bike.getPosition();
      for (const b of this.track.boosts) if (p.x > b.x0 && p.x < b.x1 && Math.abs(p.y - (b.y0 + b.y1) / 2) < 2 + Math.abs(b.y1 - b.y0) / 2) {
        const f = m * 26, vel = this.speed;
        if (vel < 21) this.bike.applyForceToCenter(v(Math.cos(b.a) * f, Math.sin(b.a) * f), true);
        if (this.lastBoost !== b) { this.lastBoost = b; this.events.push({ type: 'boost' }); }
      }
    }
  }

  // a bike caught on the end of the line, one wheel above and one below, never gets free again
  checkHung({ gas }) {
    if (this.speed > 0.3 || !this.grounded) { this.hung = this.still = 0; return; }
    this.hung = this.above(this.rear) * this.above(this.front) < 0 ? (this.hung || 0) + DT : 0;
    this.still = gas ? (this.still || 0) + DT : 0;
    if (this.hung > 0.4 || this.still > 3) this.crash('hung');
  }
  above(wheel) { // 1: rests on the line, -1: hangs below it, 0: touches nothing
    let n = 0;
    for (let e = wheel.getContactList(); e; e = e.next) {
      const c = e.contact, m = c.isTouching() && c.getWorldManifold(null), a = c.getFixtureA(), b = c.getFixtureB();
      if (m && (a.getUserData() === 'track' || b.getUserData() === 'track')) n += wheel.getPosition().y > m.points[0].y ? 1 : -1;
    }
    return Math.sign(n);
  }

  countFlips() {
    if (this.grounded) { this.air = 0; this.airSpin = 0; return; }
    this.air += DT;
    this.airSpin += this.bike.getAngularVelocity() * DT;
    if (this.air > 0.12 && Math.abs(this.airSpin) > 5.6) {
      this.flips++; this.events.push({ type: 'flip', back: this.airSpin > 0 });
      this.airSpin -= Math.sign(this.airSpin) * 2 * Math.PI;
    }
  }

  breakUp() { // toy rider pops off
    const w = this.world, vel = this.bike.getLinearVelocity(), omega = this.bike.getAngularVelocity();
    const mk = (x, y, shape, k) => {
      const b = w.createDynamicBody({ position: this.bike.getWorldPoint(v(x, y)), angle: this.bike.getAngle() });
      b.createFixture(shape, { density: 0.5, friction: 0.5, restitution: 0.45, userData: 'debris', filterCategoryBits: DEBRIS, filterMaskBits: TRACK | FLOOR });
      b.setLinearVelocity(v(vel.x * 0.7 + (Math.sin(x * 40 + vel.x)) * 1.5, Math.abs(vel.y) * 0.3 + 3.5 + y));
      b.setAngularVelocity(omega + 5);
      return { body: b, k };
    };
    this.debris = [mk(0.02, 0.93, new Circle(0.2), 'helmet'), mk(-0.12, 0.52, new Box(0.14, 0.26), 'torso')];
    this.bike.destroyFixture(this.head);
  }
}
