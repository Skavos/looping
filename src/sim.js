// Bike physics. No DOM in here, so the test bot can ride the same tracks.
import { World, Vec2, Chain, Circle, Polygon, Box, Edge, WheelJoint, RevoluteJoint } from 'planck';

export const DT = 1 / 120;
const TRACK = 1, UP = 2, DOWN = 4, FLOOR = 8, BIKE = 16, BLOCK = 32, DEBRIS = 64, ROOF = 128, SHARP = 256;

const v = (x, y) => new Vec2(x, y);
const clamp = x => Math.max(-1, Math.min(1, x));

// Leaning on the ground, as a share of what it takes to lift a wheel, and how much a tipping bike resists: quick enough for a hop, slow enough to balance
const BACK = 2, FORTH = 1.8, CALM = 0.4;
const STOP = 3.6, ICE = 0.03; // the brakes; how little grip ice has against 1 anywhere else
const PUSH = 0.94; // what of the engine reaches the ground, the rest turns the wheels
const HILL = 0.6; // how much of its own weight the engine carries uphill on top, up to 35 degrees; from there it gets less, at 58 nothing is left
const HOLD = 1.2; // the tyres carry a little more than they really could, so only what is really steep makes them slip
const FLOW = 0.92, SOFT = 0.75, HARD = 1.45; // a landing keeps the swing: what the ground would take, this share of it is given back as long as the way down meets the line at up to SOFT (43 degrees), less the steeper, nothing from HARD (83 degrees)
const GLOW = 0.4; // how long the swing of a somersault pushes, in seconds
const CLAMP = 1.2; // how much faster with the line between the wheels
const WAVE = 8; // the most a dip pushes (m/s²)
const FLOAT = 0.9, SETTLE = 0.5; // how long the carpet hangs in the air, and how fast it comes to a stop there, in seconds
const WOUND = 13, SHOT = 0.8, PUFF = 21; // the clockwork: braking away so much speed winds it up, so long it lasts, so hard it pushes (m/s²)
export const RISE = 0.7; // on the rope, in seconds
const HULL = [[-0.5, -0.12], [0.25, -0.2], [0.55, 0.1], [0.4, 0.32], [-0.5, 0.24]];

export class Sim {
  constructor(track, spec) {
    this.track = track; this.spec = spec; this.solid = spec.ghost ? 0 : BLOCK;
    this.time = 0; this.state = 'ready'; this.events = [];
    this.bite = this.drag = 0; // how hard the tyres hold on to the ground right now
    this.tyre = { x: 0, y: 0, load: 0 }; this.road = { x: 0, y: 0, load: 0 }; // what the ground does to the wheels: this step, and evened out
    this.clamp = -1; this.flips = 0; this.airSpin = 0; this.air = 0; this.jump = 0; this.aloft = 0; this.came = this.swing = null; this.spun = this.glow = 0; // how long and how fast it was in the air, and the swing a landing gives back; full turns in this jump, and how long the swing they brought still pushes
    const w = this.world = new World({ gravity: v(0, -(this.g = track.gravity)) });
    if (track.endless) this.buildEndless(w, track); else this.buildTrack(w, track);
    this.buildBike(w, track.start);
    this.grounds = new Map();
    this.float = FLOAT; this.wound = this.spec.wind ? 1 : 0; this.bend = 0; // what is left of the hovering in this jump, how far the clockwork is wound up (it starts ready), how much the line bends upward under it
    this.risen = !this.spec.rise; this.rising = 0; this.safe = []; // the crane: used up or not, still being hoisted, and the places it stood well on
    w.on('begin-contact', c => this.contact(c, 1));
    w.on('end-contact', c => this.contact(c, -1));
    w.on('post-solve', (c, imp) => {
      const a = c.getFixtureA().getUserData(), b = c.getFixtureB().getUserData();
      const n = imp.normalImpulses[0];
      if (a === 'wheel' || b === 'wheel') { this.bite += Math.abs(imp.tangentImpulses[0]) / DT; this.feel(c, a === 'wheel' ? -1 : 1, imp); }
      if (n > 0.55 && (a === 'wheel' || b === 'wheel')) this.events.push({ type: 'land', force: n });
      if (n > 0.3 && (a === 'peg' || b === 'peg')) this.events.push({ type: 'peg', force: n });
      if (n > 0.03 && (a === 'block' || b === 'block')) this.events.push({ type: 'knock', force: n });
    });
  }

  lay(ground, strips) { for (const _ of this.laying(ground, strips, null, null, Infinity)); }
  *laying(ground, strips, first, last, most) { // piece by piece, at most so many points at once
    for (const strip of strips) {
      let from = 0;
      const kind = i => strip[i].half + (strip[i].ice ? 4 : 0); // kind of the segment ending in point i
      for (let i = 1; i <= strip.length; i++) {
        if (i < strip.length && i > 1 && kind(i) === kind(from + 1) && i - from < most) continue;
        if (i === 1) continue;
        const pts = strip.slice(from, i).filter((p, k, all) => !k || Math.hypot(p.x - all[k - 1].x, p.y - all[k - 1].y) > 0.02);
        if (pts.length > 1) {
          const chain = new Chain(pts.map(p => v(p.x, p.y)), false);
          const before = strip[from - 1] || (strip === strips[0] ? first : null), after = strip[i + 1] || (strip === strips[strips.length - 1] ? last : null);
          if (before) chain.setPrevVertex(v(before.x, before.y));
          if (after) chain.setNextVertex(v(after.x, after.y));
          const half = strip[from + 1].half;
          ground.createFixture(chain, { friction: strip[from + 1].ice && !this.spec.sure ? ICE : 1, userData: 'track', filterCategoryBits: half === 1 ? UP : half === 2 ? DOWN : TRACK }); yield;
        }
        from = i - 1;
      }
    }
  }

  roof(ground, roofs) { for (const r of roofs) ground.createFixture(new Chain(r.line.map(p => v(p.x, p.y)), false), { friction: 0.1, userData: 'roof', filterCategoryBits: ROOF }); }

  buildTrack(w, t) {
    const ground = w.createBody(); this.lay(ground, t.strips); this.roof(ground, t.roofs);
    const floor = w.createBody();
    floor.createFixture(new Edge(v(-60, 0), v(t.right + 80, 0)), { friction: 0.8, userData: 'floor', filterCategoryBits: FLOOR });
    ground.createFixture(new Edge(v(t.start.x - 3, t.start.y), v(t.start.x - 3, t.start.y + (t.fence || 6))), { friction: 0, userData: 'wall', filterCategoryBits: TRACK });

    this.things(ground, t); this.blocks = t.blocks.map(b => this.block(w, b)); this.seesaws = t.seesaws.map(s => this.seesaw(w, s, ground));
  }
  things(ground, t) { // outlines with points and round bumpers. Only the very point is sharp, everything else is a line like any other
    this.lay(ground, t.stars); for (const q of t.tips) ground.createFixture(new Circle(v(q.x - q.u * 0.04, q.y - q.v * 0.04), 0.06), { isSensor: true, userData: 'sharp', filterCategoryBits: SHARP });
    for (const d of t.pegs) ground.createFixture(new Circle(v(d.x, d.y), d.r), { friction: 0.15, restitution: 0.45, userData: 'peg', filterCategoryBits: TRACK });
  }
  block(w, b) {
    const body = w.createDynamicBody({ position: v(b.x, b.y), angularDamping: b.round ? 0.3 : 0 });
    body.createFixture(b.round ? new Circle(b.s / 2) : new Box(b.s / 2, b.s / 2), { density: 0.12, friction: 0.5, restitution: 0.1, userData: 'block', filterCategoryBits: BLOCK, filterMaskBits: TRACK | FLOOR | BIKE | BLOCK });
    return { body, s: b.s, k: b.k, round: b.round };
  }
  seesaw(w, s, ground) {
    const body = w.createDynamicBody({ position: v(s.x, s.y - 0.06), angularDamping: 1.2 });
    body.createFixture(new Box(s.len / 2, 0.06), { density: 0.9, friction: 1, userData: 'track', filterCategoryBits: TRACK, filterMaskBits: BIKE | BLOCK | DEBRIS });
    w.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: -0.3, upperAngle: 0.3 }, ground, body, v(s.x, s.y - 0.06)));
    body.setAngle(0.3);
    return { body, len: s.len };
  }

  // the endless track: lay what is new, clear away what is far behind
  buildEndless(w, t) {
    this.parts = new Map(); this.jobs = []; this.turns = 0; this.blocks = []; this.seesaws = []; this.seen = new Set(t.gates.filter(q => q.x < t.start.x)); this.far = t.start.x;
    this.wall = w.createBody(); this.wall.createFixture(new Edge(v(t.start.x - 2.2, t.start.y - 1), v(t.start.x - 2.2, t.start.y + 6)), { friction: 0, userData: 'wall', filterCategoryBits: TRACK });
    this.sync(); for (const job of this.jobs) for (const _ of job); this.jobs = [];
  }
  sync() { // new ground is laid and old ground cleared in small jobs, one a step, so that nothing ever stutters
    for (const c of this.track.chunks) if (!this.parts.has(c)) { const q = { blocks: [], saws: [] }; this.parts.set(c, q); this.jobs.push(this.adding(c, q)); }
    for (const [c, q] of this.parts) if (!this.track.chunks.includes(c)) { this.parts.delete(c); this.jobs.push(this.clearing(q)); }
  }
  *adding(c, q) {
    const w = this.world; q.ground = w.createBody();
    yield* this.laying(q.ground, c.strips, c.before, c.after, 40); this.roof(q.ground, c.roofs); this.things(q.ground, c); yield;
    q.saws = c.seesaws.map(s => this.seesaw(w, s, q.ground)); q.blocks = c.blocks.map(b => this.block(w, b)); this.seesaws = [...this.seesaws, ...q.saws]; this.blocks = [...this.blocks, ...q.blocks]; this.turns++;
  }
  *clearing(q) {
    const w = this.world; this.blocks = this.blocks.filter(b => !q.blocks.includes(b)); this.seesaws = this.seesaws.filter(s => !q.saws.includes(s)); this.turns++;
    for (const b of [...q.blocks, ...q.saws]) w.destroyBody(b.body);
    for (let f = q.ground.getFixtureList(); f; f = q.ground.getFixtureList()) { q.ground.destroyFixture(f); yield; } w.destroyBody(q.ground);
  }
  travel() { // new ground ahead, and the gates into other worlds with their own gravity
    const t = this.track, p = this.bike.getPosition(); this.far = Math.max(this.far, p.x);
    for (const q of t.gates) if (p.x > q.x && !this.seen.has(q)) { this.seen.add(q); const c = t.chunks.find(c => c.gate === q); this.pull(c.g); t.here = c; this.events.push({ type: 'gate', world: q.world, mode: q.mode, x: q.x }); }
    for (const q of t.finds) if (p.x > q.x - 3 && !q.got) { q.got = true; this.events.push({ type: 'find', id: q.id }); }
    const c = t.chunks.findIndex(c => p.x < c.x1), low = c < 0 ? -Infinity : Math.min(t.chunks[c].low, t.chunks[c + 1]?.low ?? Infinity); if (p.y < low - 9) this.crash('floor'); // no long fall into nothing
    if (t.advance(p.x, p.y)) this.sync(); if (this.jobs.length && this.jobs[0].next().done) this.jobs.shift();
  }
  collect() { // what the frame or the rider touches is taken
    const q = this.bike.getWorldPoint(v(0, 0.35)); for (const h of this.track.hearts) if (!h.got && Math.abs(q.x - h.x) < 1.3 && Math.hypot(q.x - h.x, q.y - h.y) < 0.8) { h.got = true; this.events.push({ type: 'heart' }); }
  }
  pull(g) { this.world.setGravity(v(0, -(this.g = g))); this.lighten(); }
  lighten() { // in space it would never come down again
    this.light = this.spec.light ? Math.min(1, Math.max(this.spec.light, 4.6 / this.g)) : 1; if (this.spec.light) for (const b of this.bodies) b.setGravityScale(this.light);
  }

  buildBike(w, start) {
    const { r, ax, ay, hz, damp, grip } = this.spec;
    const p = v(start.x, start.y + r - ay + 0.02);
    const opt = { filterCategoryBits: BIKE, filterMaskBits: this.maskFor('wheel', true) };
    const shell = { filterCategoryBits: BIKE, filterMaskBits: this.maskFor('frame', true) };
    this.bike = w.createDynamicBody({ position: p, allowSleep: false, bullet: true, angularDamping: 0.1 });
    this.bike.createFixture(new Polygon((this.spec.hull || HULL).map(p => v(...p))), { density: this.spec.hull ? 1 : 1.9, friction: this.spec.cage ? 0.05 : 0.25, userData: 'frame', ...shell });
    this.head = this.bike.createFixture(new Circle(v(...this.spec.head), this.spec.cage ? 0.05 : 0.19), { density: 0.05, userData: 'head', filterCategoryBits: BIKE, filterMaskBits: this.maskFor('head', true) });
    const wheel = x => {
      const b = w.createDynamicBody({ position: v(p.x + x, p.y + ay), allowSleep: false, bullet: true });
      b.createFixture(new Circle(r), { density: 0.55 * (0.34 / r) ** 2, friction: grip, restitution: 0.05, userData: 'wheel', ...opt });
      return b;
    };
    this.rear = wheel(-ax); this.front = wheel(ax);
    const joint = b => w.createJoint(!hz ? new RevoluteJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0 }, this.bike, b, b.getPosition()) : new WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0, frequencyHz: hz, dampingRatio: damp }, this.bike, b, b.getPosition(), v(0, 1)));
    this.jRear = joint(this.rear); this.jFront = joint(this.front);
    this.bodies = [this.bike, this.rear, this.front];
    this.mode = this.bodies.map(() => ({ up: true, side: 0, loop: null }));
    this.mass = this.bodies.reduce((m, b) => m + b.getMass(), 0);
    this.high = this.bodies.reduce((y, b) => y + b.getMass() * (b.getWorldCenter().y - start.y - 0.02), 0) / this.mass; // where its weight is, above the ground
    this.lighten();
    this.inertia = this.bike.getInertia() + 2 * this.rear.getMass() * 0.55;
  }

  maskFor(part, up) {
    if (part !== 'wheel' && this.spec.ghost) return FLOOR;
    return TRACK | FLOOR | ROOF | (up ? UP : DOWN) | (part === 'head' ? 0 : this.solid) | (part === 'wheel' || this.spec.cage ? 0 : SHARP);
  }

  contact(c, d) {
    const fa = c.getFixtureA(), fb = c.getFixtureB(), a = fa.getUserData(), b = fb.getUserData();
    const pair = (x, y) => (a === x && b === y) || (a === y && b === x);
    if (a === 'wheel' || b === 'wheel') {
      const body = (a === 'wheel' ? fa : fb).getBody();
      this.grounds.set(body, (this.grounds.get(body) || 0) + d);
    }
    if (d < 0 || this.state !== 'run') return; if (a === 'sharp' || b === 'sharp') return this.crash('sharp');
    if ((pair('head', 'track') || pair('head', 'roof')) && !this.spec.cage) this.crash('head');
    else if (a === 'floor' || b === 'floor') {
      const o = a === 'floor' ? b : a;
      if (o === 'wheel' || o === 'frame' || o === 'head') this.crash('floor');
    }
  }
  feel(c, side, imp) { // adds up the push of the ground along the line, and the weight on the wheels as far as they grip
    const { normal: n } = c.getWorldManifold(null) || {}; if (!n) return; const f = side * imp.tangentImpulses[0] / DT, q = this.tyre, grip = c.getFriction();
    q.x += n.y * f; q.y -= n.x * f; q.load += imp.normalImpulses[0] / DT * (grip > 0.5 ? grip : 0);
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
  along() { const u = this.bike.getLinearVelocity(), n = this.bike.getWorldVector(v(1, 0)); return u.x * n.x + u.y * n.y; } // speed towards its own front
  get speed() { return this.bike.getLinearVelocity().length(); }

  // input: { gas: 0..1, brake: 0..1, lean: -1 (back) .. 1 (forward) }
  step(input) {
    this.events.length = 0;
    const live = this.state === 'run';
    if (live) this.time += DT;
    if (live && this.rising > 0) this.rise();
    else if (live) { this.drive(input); this.gift(input); this.checkHung(input); }
    else for (const j of [this.jRear, this.jFront]) { j.setMotorSpeed(0); j.setMaxMotorTorque(this.state === 'crashed' ? 0 : this.mass * 2.4); }
    this.bite = 0; this.world.step(DT, 8, 4); this.drag += (this.bite - this.drag) * 0.35; { const q = this.road, t = this.tyre; for (const k of ['x', 'y', 'load']) { q[k] += (t[k] - q[k]) * 0.35; t[k] = 0; } }
    if (this.pending && live && !this.risen && this.ashes()) this.pending = null;
    if (this.pending) { const why = this.pending; this.pending = null; this.state = 'crashed'; this.breakUp(); this.events.push({ type: 'crash', why }); }
    this.sortLoops();
    if (this.state === 'run') {
      this.countFlips(); if (this.track.endless) this.travel(); if (this.track.hearts.length) this.collect();
      const p = this.bike.getPosition();
      const e = this.track.end; if (this.track.goal ? Math.abs(p.x - e.x) < 0.8 && p.y > e.y - 0.4 && p.y < e.y + 3.4 : p.x > e.x && p.y > e.y - 1) { this.state = 'done'; this.events.push({ type: 'done' }); }
    }
  }

  drive({ gas, brake, lean, hop }) {
    this.glideOn(brake); const { r, spin, twist, hz } = this.spec, held = this.clamped(), pull = this.spec.pull * (held ? CLAMP : 1);
    const g = this.grounded, spinR = -this.rear.getAngularVelocity(), top = this.spec.top * (held ? CLAMP : 1) / r;
    const m = this.mass, omega = this.bike.getAngularVelocity();
    const front = this.spec.front; // only the rear wheel is driven, unless the vehicle has all-wheel drive
    const crab = this.spec.back > 10, turned = brake && spinR < 1.5 && this.along() < 0.3;
    for (const [j, wheel, share] of [[this.jRear, this.rear, 1 - front], [this.jFront, this.front, g === 1 ? front * 0.15 : front]]) { // a front wheel that spins free while the rear one pulls would only tip the bike
      const w = -wheel.getAngularVelocity();
      if (brake) { // first it stops, then it rolls backward
        if (turned) { if (j === this.jRear || crab) { j.setMotorSpeed(this.spec.back / r); j.setMaxMotorTorque(m * (crab ? pull * r * (0.3 + share * 0.4) : 2.4) * brake); } else { j.setMotorSpeed(0); j.setMaxMotorTorque(m * 0.03); } }
        else { j.setMotorSpeed(0); j.setMaxMotorTorque(m * STOP * brake); }
      } else if (gas && share && w < top) { j.setMotorSpeed(-top * 1.2 - omega); j.setMaxMotorTorque(m * pull * r * share * gas * Math.min(1, (top - w) / top * 25)); } // it only ever pushes: a motor that also holds its speed brakes in every ramp and loop
      else { j.setMotorSpeed(0); j.setMaxMotorTorque(m * 0.03); }
    }
    const I = this.inertia, push = Math.abs(lean);
    if (g) { // on the ground leaning shifts the weight: far enough and a wheel comes up, gas helps the front one; the quicker it tips the less it is pushed, so a wheelie can be balanced
      this.bike.applyTorque((-lean * (1.5 - 0.5 * push) * (lean < 0 ? BACK : FORTH) - omega * CALM * Math.min(1, push * 3)) * (this.spec.lift || 1) * m * this.g * this.light * this.spec.ax, true);
    } else if (this.spec.cage && this.onRoof()) this.bike.applyTorque(clamp((-lean * spin - omega) / 1.4) * I * 40, true); // rolls itself back onto its wheels
    else { // in the air the bike follows softly: small tilts turn it little, and it stops turning quicker than it starts, so it can be set down exactly
      const want = -lean * (0.75 + 0.25 * push) * spin, less = want * omega < 0 || Math.abs(want) < Math.abs(omega);
      this.bike.applyTorque(clamp((want - omega) / (spin * 0.7) * (less ? 2 : 1)) * I * twist * (less ? 1.5 : 1), true);
    }
    if (this.spec.hop) { // one jump per press and landing
      if (hop && g && !this.jumped) { this.jumped = true; const n = this.bike.getWorldVector(v(0, 1)); this.throwUp(n.y > 0.2 ? n : v(0, 1), this.spec.hop, true); this.events.push({ type: 'spring' }); }
      if (!hop) this.jumped = false;
    }
    if (this.spec.bounce) { // the harder it lands, the higher it goes, a little less each time
      if (!g) { this.fly = (this.fly || 0) + DT; const u = this.bike.getLinearVelocity(); this.hit = v(u.x, u.y); }
      else { const n = this.fly > 0.15 && gas && this.normal(); this.fly = 0; if (n && n.y > 0.4) { const hard = -(this.hit.x * n.x + this.hit.y * n.y); if (hard > 2.4) { for (const b of this.bodies) { const q = b.getLinearVelocity(), d = Math.min(hard, 12) * this.spec.bounce - q.x * n.x - q.y * n.y; b.setLinearVelocity(v(q.x + n.x * d, q.y + n.y * d)); } this.events.push({ type: 'spring' }); } } }
    }
    if (this.spec.magnet) for (const b of [this.rear, this.front]) for (let e = b.getContactList(); e; e = e.next) {
      const q = e.contact, w = q.isTouching() && q.getWorldManifold(null); if (!w || (q.getFixtureA().getUserData() !== 'track' && q.getFixtureB().getUserData() !== 'track')) continue;
      const p = b.getPosition(), x = w.points[0].x - p.x, y = w.points[0].y - p.y, l = Math.hypot(x, y) || 1, f = m * this.g * this.spec.magnet / 2;
      if (this.track.strips.some(s => [s[0], s[s.length - 1]].some(e => Math.hypot(e.x - w.points[0].x, e.y - w.points[0].y) < 0.1))) break; // lets go at the end of the line, or it would pull the wheel around it
      b.applyForceToCenter(v(x / l * f, y / l * f), true); break;
    }
    if (this.spec.thrust && !g && gas && this.speed < 26) { const n = this.bike.getWorldVector(v(1, 0)); this.bike.applyForceToCenter(v(n.x * m * this.spec.thrust, n.y * m * this.spec.thrust), true); }
    if (this.spec.wing && !g) { // carried across its way towards where the nose points; it never gets faster by that
      const n = this.bike.getWorldVector(v(1, 0)), u = this.bike.getLinearVelocity(), s = u.length(); if (s > 2) { const up = clamp((u.x * n.y - u.y * n.x) / s * 2.5) * this.spec.wing * this.g * Math.min(1, s / 12) * (u.x * n.x + u.y * n.y > 0 ? 1 : 0); for (const b of this.bodies) b.applyForceToCenter(v(-u.y / s * up * b.getMass(), u.x / s * up * b.getMass()), true); }
    }
    if (this.spec.glide) for (const b of this.bodies) b.setGravityScale(!g && gas && this.bike.getLinearVelocity().y < 1 ? this.spec.glide : 1);
    // Engine and brakes tip the bike by what the tyres bring to the ground: much with good grip, hardly anything on ice. Alone they never flip it, not even on a slope, that takes leaning as well.
    const W = m * this.g * this.light;
    if (gas && g & 1) { // leaning back takes the safety off: then the engine keeps lifting however high the nose is already
      const q = this.poise(this.rear), f = Math.min(this.drag, m * pull * gas), free = Math.max(0, -lean), up = q ? q.n.y : 1, high = q ? this.high * free + q.high * (1 - free) : this.high, off = q ? this.spec.ax * free + Math.max(0, q.off) * (1 - free) : this.spec.ax;
      this.bike.applyTorque(-Math.max(f * (r * 0.45 + Math.max(0, -this.spec.ay - 0.32)), f * high - 0.72 * W * Math.max(0, up) * off), true);
    }
    else if (brake && g & 2 && !turned) { const q = this.poise(this.front); if (q && q.n.y > 0.2) this.bike.applyTorque(Math.max(0, Math.min(this.drag, 2 * m * STOP / r) * q.high - (hz ? 0.45 : 0.8) * W * q.n.y * Math.max(0, -q.off)), true); }

    if (gas && !brake && (g & 1 || g && front)) { // A driven wheel on the ground always pulls in full, as if it carried all the weight: on both wheels just as on one, and up a hill nearly as well as on the flat. What the tyre does not bring itself is added here.
      const n = this.normal(g & 1 ? this.rear : this.front); if (n) {
        const q = this.road, dx = n.y, dy = -n.x, u = this.bike.getLinearVelocity(), w = (u.x * dx + u.y * dy) / r, climb = W * HILL * Math.max(0, dy) * Math.max(0, Math.min(1, (0.85 - dy) / 0.28));
        const want = Math.min((m * pull * PUSH + climb) * gas * Math.max(0, Math.min(1, (top - w) / top * 25)), q.load * HOLD * Math.max(1, pull / 11.5)), f = Math.min(want, want - (q.x * dx + q.y * dy)) / m;
        if (f > 0) for (const b of this.bodies) b.applyForceToCenter(v(dx * f * b.getMass(), dy * f * b.getMass()), true);
      }
    }
  }

  // ---- what only one vehicle can do ----
  gift({ gas, brake }) {
    const s = this.spec, g = this.grounded; if (g) this.float = FLOAT;
    if (s.swell) { // the beach bus: where the line bends upward it carries it like a wave, the tighter and faster the more
      const u = this.along(), omega = this.bike.getAngularVelocity(); this.bend += ((g === 3 ? Math.max(0, omega * Math.sign(u)) : 0) - this.bend) * 0.12;
      if (g && !brake && this.bend > 0.15 && Math.abs(u) > 3) this.surge(Math.min(WAVE, s.swell * this.bend * Math.abs(u)), Math.sign(u), s.top * 1.22);
    }
    if (s.hover) { // the umbrella: braking in the air opens it, it stops falling and comes to a halt, once a jump
      const on = this.open = !g && !!brake && this.float > 0; if (on) { this.float -= DT; for (const b of this.bodies) { const q = b.getLinearVelocity(); b.setLinearVelocity(v(q.x * (1 - DT / SETTLE), q.y * (1 - DT / 0.07))); } } else if (!g && this.float < FLOAT) this.float = 0;
      for (const b of this.bodies) b.setGravityScale(on ? 0 : 1);
    }
    if (s.wind) { // the clockwork of the flounder: braking or rolling backward winds it up, the next gas lets go
      const u = this.along(); if (g && brake) this.wound = Math.min(1, this.wound + Math.max(0, (this.was || 0) - Math.abs(u)) / WOUND); if (g && u < -0.4 && !gas) this.wound = Math.min(1, this.wound - u * DT / 6); this.was = Math.abs(u);
      if (g && gas && !brake && this.wound > 0) { this.wound = Math.max(0, this.wound - DT / SHOT); this.surge(PUFF, 1, s.top * 1.12); }
    }
    if (s.rise && !this.risen && g === 3 && this.time - (this.safe[this.safe.length - 1]?.t ?? -1) > 0.1) { const n = this.normal(); if (n?.y > 0.75 && this.speed > 1) { const p = this.bike.getPosition(), q = this.bike.getLinearVelocity(); this.safe.push({ t: this.time, x: p.x, y: p.y, a: this.bike.getAngle(), u: q.x, w: q.y, up: this.mode.map(m => m.up) }); if (this.safe.length > 60) this.safe.shift(); } }
  }
  surge(a, way, most) { // pushes along the line, all of it at once, so nothing tips
    const n = this.normal(); if (!n) return; const dx = n.y * way, dy = -n.x * way, u = this.bike.getLinearVelocity(); if (u.x * dx + u.y * dy > most) return;
    for (const b of this.bodies) { const w = b.getLinearVelocity(); b.setLinearVelocity(v(w.x + dx * a * DT, w.y + dy * a * DT)); if (b !== this.bike) b.setAngularVelocity(b.getAngularVelocity() - way * a * DT / this.spec.r); }
  }
  ashes() { // the crane falls once, and hoists itself up where it last rode well, with a little run-up to spare
    const from = this.track.endless ? this.track.chunks[0].x0 + 3 : -Infinity, all = this.safe.filter(q => q.x > from), last = all[all.length - 1]; if (!last) return false; const until = Math.min(this.time - 1, last.t - 0.6), q = [...all].reverse().find(q => q.t <= until) || all[0]; // on the endless track the ground far behind is gone
    this.risen = true; this.rising = RISE; this.back = q; this.events.push({ type: 'rise' }); return true;
  }
  rise() { // hangs still for a moment, then goes on as fast as it was there
    const { ax, ay } = this.spec, q = this.back, c = Math.cos(q.a), s = Math.sin(q.a), end = (this.rising -= DT) <= 0, put = (b, x, y) => { b.setTransform(v(q.x + c * x - s * y, q.y + s * x + c * y), b === this.bike ? q.a : b.getAngle()); b.setLinearVelocity(end ? v(q.u, q.w) : v(0, this.g * this.light * DT)); b.setAngularVelocity(end && b !== this.bike ? -Math.hypot(q.u, q.w) * Math.sign(q.u) / this.spec.r : 0); };
    if (this.track.loops.length) this.mode.forEach((m, i) => { if (m.up !== q.up[i]) { m.up = q.up[i]; for (let f = this.bodies[i].getFixtureList(); f; f = f.getNext()) f.setFilterData({ groupIndex: 0, categoryBits: BIKE, maskBits: this.maskFor(f.getUserData(), m.up) }); } });
    put(this.bike, 0, 0); put(this.rear, -ax, ay); put(this.front, ax, ay); this.aloft = this.air = this.airSpin = this.spun = this.hung = this.still = 0; this.swing = this.came = null;
  }

  // A clean landing turns the fall into speed along the line instead of losing it. Never faster than it came down; whoever comes down crooked gets less.
  glideOn(brake) {
    const u = this.bike.getLinearVelocity();
    if (!this.grounded) { this.aloft += DT; this.glow -= DT; this.came = v(u.x, u.y); return; }
    if (this.aloft) {
      const n = (this.aloft > 0.06 || this.swing) && this.normal(), c = this.came, fast = c && Math.hypot(c.x, c.y); this.aloft = 0;
      if (n && fast > 3) {
        const along = c.x * n.y - c.y * n.x, a = Math.acos(Math.min(1, Math.abs(along) / fast)), lean = Math.abs(Math.atan2(Math.sin(this.bike.getAngle() - Math.atan2(-n.x, n.y)), Math.cos(this.bike.getAngle() - Math.atan2(-n.x, n.y))));
        if (this.spec.salto && this.spun && lean < 0.6 && a < HARD) { this.gain = this.spec.salto * Math.min(2, this.spun) * Math.sign(along); this.glow = GLOW; }
        const keep = FLOW * Math.max(0, Math.min(1, (HARD - a) / (HARD - SOFT))) * Math.max(0.4, Math.min(1, (1.5 - lean) / 0.9));
        this.swing = { v: Math.abs(along) + (fast - Math.abs(along)) * keep, way: Math.sign(along), left: 14, wait: 36 };
      } this.spun = 0;
    }
    if (this.glow > 0) this.carry(brake);
    const q = this.swing; if (!q || brake || (this.grounded < 3 && q.wait > 0 ? !q.wait-- : !q.left--)) { this.swing = null; return; } // until the second wheel is down as well; whoever brakes wants to be slower
    const n = this.normal(); if (!n) return; const dx = n.y * q.way, dy = -n.x * q.way; q.v -= this.g * this.light * dy * DT; // uphill it gets slower as always
    const lack = q.v - (u.x * dx + u.y * dy); if (lack <= 0) return; const d = lack / Math.min(6, q.left + 1); // over a few steps, no jerk
    for (const b of this.bodies) { const w = b.getLinearVelocity(); b.setLinearVelocity(v(w.x + dx * d, w.y + dy * d)); if (b !== this.bike && -b.getAngularVelocity() * q.way * this.spec.r < q.v) b.setAngularVelocity(b.getAngularVelocity() - q.way * d / this.spec.r); } // the wheels roll along, they do not spin
  }

  // the swing a clean somersault brings, spread over a moment so that it pushes and does not kick
  carry(brake) {
    if (brake) { this.glow = 0; return; } this.glow -= DT; const n = this.normal(), way = Math.sign(this.gain); if (!n) return;
    const dx = n.y * way, dy = -n.x * way, u = this.bike.getLinearVelocity(), d = Math.abs(this.gain) / GLOW * DT; if (u.x * dx + u.y * dy > this.spec.top * 1.35) return;
    for (const b of this.bodies) { const w = b.getLinearVelocity(); b.setLinearVelocity(v(w.x + dx * d, w.y + dy * d)); if (b !== this.bike) b.setAngularVelocity(b.getAngularVelocity() - way * d / this.spec.r); }
  }

  onRoof() { for (let e = this.bike.getContactList(); e; e = e.next) if (e.contact.isTouching()) return true; return false; }
  // a bike caught on the end of the line, one wheel above and one below, never gets free again
  checkHung({ gas }) {
    if (this.speed > 0.3) { this.hung = this.still = 0; return; }
    this.hung = !this.spec.ghost && this.grounded && this.above(this.rear) * this.above(this.front) < 0 ? (this.hung || 0) + DT : 0;
    this.still = gas || !this.grounded ? (this.still || 0) + DT : 0; // also lying on the roof
    if (this.hung > 0.4 || this.still > 3) this.crash('hung');
  }
  // a ghost can ride with the line between its wheels, one above and one below: both press against it, so it grips harder and runs faster
  clamped() {
    if (!this.spec.ghost) return false;
    if (this.above(this.rear) * this.above(this.front) < 0) this.clamp = this.time;
    return this.time - this.clamp < 0.2;
  }
  above(wheel) { // 1: rests on the line, -1: hangs below it, 0: touches nothing
    let n = 0;
    for (let e = wheel.getContactList(); e; e = e.next) {
      const c = e.contact, m = c.isTouching() && c.getWorldManifold(null), a = c.getFixtureA(), b = c.getFixtureB();
      if (m && (a.getUserData() === 'track' || b.getUserData() === 'track')) n += wheel.getPosition().y > m.points[0].y ? 1 : -1;
    }
    return Math.sign(n);
  }

  // which way is up from the line under the wheels
  normal(only) {
    for (const b of only ? [only] : [this.rear, this.front]) for (let e = b.getContactList(); e; e = e.next) {
      const m = e.contact.isTouching() && e.contact.getWorldManifold(null); if (!m) continue;
      const p = b.getPosition(), x = p.x - m.points[0].x, y = p.y - m.points[0].y, l = Math.hypot(x, y) || 1; return v(x / l, y / l);
    }
    return null;
  }

  poise(wheel) { // where the weight is, seen from the point this wheel stands on: how high above the line and how far along it
    const n = this.normal(wheel); if (!n) return null; const p = wheel.getPosition(), r = this.spec.r; let x = n.x * r - p.x, y = n.y * r - p.y; for (const b of this.bodies) { const c = b.getWorldCenter(), k = b.getMass() / this.mass; x += c.x * k; y += c.y * k; }
    return { n, high: x * n.x + y * n.y, off: x * n.y - y * n.x };
  }

  // sets the speed along n; add: on top of what is there
  throwUp(n, speed, add) {
    const u = this.bike.getLinearVelocity(), d = speed - (add ? Math.min(0, u.x * n.x + u.y * n.y) : u.x * n.x + u.y * n.y);
    for (const b of this.bodies) { const q = b.getLinearVelocity(); b.setLinearVelocity(v(q.x + n.x * d, q.y + n.y * d)); }
  }

  countFlips() {
    const x = this.bike.getPosition().x; if (this.grounded) { if (this.air > 0.3) this.jump = Math.max(this.jump, Math.abs(x - this.off)); this.off = x; this.air = 0; this.airSpin = 0; return; }
    this.air += DT;
    this.airSpin += this.bike.getAngularVelocity() * DT;
    if (this.air > 0.12 && Math.abs(this.airSpin) > 5.6) {
      this.flips++; this.spun++; this.events.push({ type: 'flip', back: this.airSpin > 0 });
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
    this.debris = [mk(...this.spec.head, new Circle(0.2), 'helmet'), mk(this.spec.head[0] - 0.14, this.spec.head[1] - 0.41, new Box(0.14, 0.26), 'torso')];
    this.bike.destroyFixture(this.head);
  }
}
