import { Sim, DT } from './sim.js';
import { fieldOf, standing, placeIn, tracksOf, Shadow } from './cup.js';
import { View } from './view.js';
import { fetchRest } from './studio.js';
import { GALLERY, smallOf, CREAM } from './gallery.js';
import { drawBike, restPose, forget } from './bikeart.js';
import { BIKES, bikeById, powerOf } from './bikes.js';
import { LOOKS, lookOf } from './toys.js';
import { LEVELS, WORLDS, PIECES, pieceName, trackOf, buildOwn, drawn, encode, decode, guessPar, gravityOf } from './levels.js';
import { Track } from './track.js';
import { Endless, EDITION } from './endless.js';
import { Trail, lead } from './trail.js';
import { RUNS } from './runs.js';
import { store, save, look, unpack, loose, at, RATE, goodMap, goodDesign, goodFind, goodCup } from './store.js';
import { goalsOf, starsFor, bestOf, starsWith, runOf, enter, rankOf, forgetRides, settle, fetchRival, rivalOf, starsOnce } from './records.js';
import { FINDS, RIFT } from './rare.js';
import { pictureOf } from './finds.js';
import { cloudLine, cloudNow, startCloud } from './cloud.js';
import { input, listen, read, release, usesTilt, watchTilt, askForMotion, pressed } from './input.js';
import * as snd from './sound.js';
import { slide } from './slide.js';

const $ = id => document.getElementById(id), told = {}, say = (id, text) => { if (told[id] !== text) $(id).textContent = told[id] = text; }, // the clock is only touched when it changes
  stage = $('stage'), canvas = $('view');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const secs = t => (Math.floor(t * 100 + 1e-6) / 100).toFixed(2).replace('.', ',');
const line100 = (k, grow) => `<span class="bar-line${grow ? ' grow' : ''}"><i style="width:${(Math.min(1, Math.max(0, k)) * 100).toFixed(1)}%"></i></span>`;
const lasted = s => s < 3600 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} Min.` : `${Math.floor(s / 3600)} Std. ${Math.floor(s % 3600 / 60)} Min.`, kilometres = m => (m / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';
const metres = m => Math.floor(m).toLocaleString('de-DE') + ' m'; metres(1000); // the first call is slow, so not in a ride
const short = t => t.toFixed(1).replace('.', ',');
const starsOf = n => n === 1 ? '1 Stern' : `${n} Sterne`;
const STAR = '<i class="star"></i>', stars = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="star${i < n ? '' : ' off'}"></i>`).join('');
const view = new View(canvas), OWN = WORLDS.length; // the card after the last world holds the own tracks
settle();
const lastWorld = () => LEVELS[Math.min(store.last, LEVELS.length - 1)].world;
let W = 0, H = 0, screenNow = 'home';
const WALL = -1, credit = w => w < OWN ? `${GALLERY[w].artist}: ${GALLERY[w].title}, ${GALLERY[w].year}` : ''; // the wall of the museum instead of a painting; who painted what is seen

// ---------- layout: always landscape; a phone held upright gets the picture turned ----------
function layout() {
  const w = innerWidth, h = innerHeight, turned = matchMedia('(pointer: coarse)').matches && h > w;
  input.turned = turned; stage.classList.toggle('turned', turned);
  W = turned ? h : w; H = turned ? w : h;
  stage.style.width = turned ? W + 'px' : ''; stage.style.height = turned ? H + 'px' : '';
  view.size(W, H, dots(2)); view.show(dots(sharp));
}
// a phone that cannot keep up, two seconds in a row, gets a slightly coarser picture; the ready-made ones stay, so this costs nothing even in the middle of a ride
let sharp = 2, heavy = 0, ridden = 0; const pace = [], dots = most => Math.min(devicePixelRatio || 1, most);
function ease(dt) {
  ridden += dt; pace.push(dt); if (ridden < 1.1 || pace.length < 24) return; const at = k => pace[Math.floor(pace.length * k)]; pace.sort((a, b) => a - b); const slow = at(0.5) > 0.0195, uneven = at(0.8) > at(0.1) * 1.7; pace.length = ridden = 0; heavy = slow || uneven ? heavy + 1 : 0;
  if (heavy > 1 && (slow ? sharp > 1.2 : sharp > 1.5)) { heavy = 0; sharp = sharp > 1.5 ? 1.5 : 1.2; view.show(dots(sharp)); }
}
const shareY = e => input.turned ? 1 - e.clientX / innerWidth : e.clientY / innerHeight;
const shareX = e => input.turned ? e.clientY / innerHeight : e.clientX / innerWidth;
addEventListener('resize', layout);

let toastTimer;
const toast = (text, undo) => {
  const t = $('toast'), hide = () => t.classList.remove('on', 'act'); t.textContent = text; t.classList.add('on'); t.classList.toggle('act', !!undo);
  if (undo) { const b = el('button', 'plate'); b.textContent = 'Rückgängig'; b.onclick = () => { hide(); undo(); }; t.append(b); }
  clearTimeout(toastTimer); toastTimer = setTimeout(hide, undo ? 5000 : 2400);
};
const sum = () => LEVELS.reduce((n, l) => n + (store.best[l.id]?.s || 0), 0);
const open = i => i % 5 === 0 || !!store.best[LEVELS[i].id] || !!store.best[LEVELS[i - 1].id];

const drawPad = () => { const p = $('pad'); p.classList.toggle('on', screenNow === 'play'); p.classList.toggle('tilt', usesTilt()); };
const hintText = () => usesTilt() ? 'Rechts halten: Gas. Links halten: Bremse. Neigen dreht das Motorrad.' : matchMedia('(pointer: coarse)').matches ? 'Halte Gas. Links lehnst du dich nach hinten oder vorn.' : 'Pfeil hoch: Gas. Links und rechts: lehnen.';
function show(name) {
  if (name !== screenNow) $('toast').classList.remove('on', 'act'); // a message belongs to its page
  screenNow = document.body.dataset.screen = name; release(); $('hint').textContent = '';
  if (name !== 'play') snd.stopEngine();
  drawPad();
  if (name === 'home') { drawHome(); demo.start(); snd.playSong('halle'); }
}

// ---------- start screen: a recorded ride through the worlds ----------
const poseOf = (q, spec) => { const [x, y, a] = q, c = Math.cos(a), s = Math.sin(a), w = d => ({ x: x + c * d - s * spec.ay, y: y + s * d + c * spec.ay, a: -x / spec.r }); return { x, y, a, rear: w(-spec.ax), front: w(spec.ax) }; };
const demo = {
  i: 0, t: 0, warm: 150, run: null, list: [1, 5, 12, 17, 21, 26, 33, 39, 43, 47, 52, 59, 60, 65, 72, 78, 81, 86, 90],
  start() { this.i = this.list[lastWorld()]; this.load(); },
  load() { this.world = LEVELS[this.i].world; this.run = loose(RUNS[LEVELS[this.i].id][1]); this.t = 0; view.load(trackOf(this.i), this.world); this.snap = true; $('credit').textContent = credit(this.world); ahead(); },
  frame(dt) {
    if (this.warm > 0) { this.sim ||= new Sim(trackOf(this.i), BIKES[0]); this.sim.state = 'run'; for (let k = 0; k < 2; k++) this.sim.step({ gas: 1, brake: 0, lean: 0 }); if (!--this.warm) this.sim = null; } // the physics runs in unseen once, or the first real ride would begin with a jolt
    this.t += dt; const end = this.run.length / RATE;
    if (this.t > end) { this.i = this.list[(this.world + 1) % OWN]; this.load(); if (screenNow === 'home') snd.playSong(); }
    const q = at(this.run, this.t), p = at(this.run, this.t + 0.1), vx = (p[0] - q[0]) * 10, vy = (p[1] - q[1]) * 10;
    view.follow(q[0] + 2.5, q[1], vx, vy, dt, this.snap); this.snap = false;
    view.draw({ bikes: [{ pose: poseOf(q, bikeById(store.bike)), look: look() }] }, dt);
  },
};
let waiting = null; // the endless ride behind the button, made ahead
const ahead = () => { if (screenNow === 'home') view.prepare(LEVELS[nextTrack()].world, ...waiting ? [waiting.def.world] : [], (LEVELS[demo.i].world + 1) % OWN); }; // paint what one tap could open
function drawHome() {
  $('total').innerHTML = `${STAR}${sum()} von ${LEVELS.length * 3}<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>${line100(sum() / LEVELS.length / 3)}`;
  const wait = store.waits[store.bike], far = store.fars[store.bike]; fetchRival(store.bike);
  $('far').textContent = wait ? `Weiter ab ${metres(wait.far)}` : far ? `Bestweite ${metres(far)}` : store.far ? `Noch nie mit ${bikeById(store.bike).name}` : 'Immer eine neue Strecke';
  const i = nextTrack(); $('go-where').textContent = `${WORLDS[LEVELS[i].world].name}: ${LEVELS[i].name}`;
  if (!waiting?.def || waiting.ride !== wait || !wait && (waiting.def.track.ghost !== ghostly() || waiting.def.track.pace !== bikeById(store.bike).top)) waiting = { ride: wait, def: wait ? goOn(wait) : endlessDef() };
}
const nextTrack = () => { const n = LEVELS.length, l = Math.min(store.last, n - 1), after = open => { for (let k = l; k < l + n; k++) if (open(LEVELS[k % n].id)) return k % n; return -1; }, fresh = after(id => !store.best[id]); if (fresh >= l) return fresh; if (fresh >= 0) return l; const short = after(id => (bestOf(store.bike, id)?.s || 0) < 3); return short < 0 ? l : short; }; // whoever knows them all goes on where this vehicle still lacks a star

// ---------- riding ----------
let race = null;
function begin(def) { // def: { track, world, id, name, par, index?, map?, from }
  view.prepare(); tally(); race = { def, lives: 3, far: 0, flips: 0, worlds: 1, time: 0, jump: 0, took: 0, before: store.fars[store.bike] || 0, ...def.ride }; if (def.track.endless) { race.trail = new Trail(def.ride?.run); race.rival = rivalOn(def.track); race.lead = null; } race.goal = goalAfter(race.far); race.popped = 0; $('play').classList.toggle('endless', !!def.track.endless); view.load(def.track, def.world); show('play'); restart(true);
  snd.playSong(WORLDS[def.world].id); if (def.track.endless) snd.nextSong(WORLDS[def.track.ahead(Math.max(def.track.start.x, 1))]?.id);
  if (def.index != null && !def.cup) { store.last = def.index; save(); }
}
// what was ridden counts once an attempt is over, whichever way it ends
function tally() {
  const q = race?.sim, t = store.total; if (!q || q.counted || q.time < 0.2) return; q.counted = true;
  t.m += Math.max(0, (race.def.track.endless ? q.far : race.now.bike.x) - race.def.track.start.x); t.s += q.time; t.flips += q.flips; race.time += q.time; race.flips += q.flips; race.jump = Math.max(race.jump, q.jump);
}
const goalAfter = m => m < 250 ? 250 : m < 500 ? 500 : (Math.floor(m / 1000) + 1) * 1000;
// the Grand Prix of a painting: its five tracks in one go, see cup.js
const cupReady = w => tracksOf(w).every(l => store.best[l.id]);
const cupDef = (w, cup = { world: w, bike: store.bike, field: fieldOf(w, store.bike), mine: [] }) => ({ ...trackDef(LEVELS.findIndex(l => l.world === w) + cup.mine.length), cup });
const enterCup = w => { const def = cupDef(w); for (const f of def.cup.field) fetchRival(f.bike); start(def); };
function meetField(d) { // all three ride along; whose ride is not here yet (no network) still has his time
  const n = d.cup.mine.length; race.field = d.cup.field.map(f => { const r = rivalOf(f.bike, d.id), own = r?.bike === f.bike, k = own ? r.t / f.times[n] : 1; return { ...f, spec: bikeById(f.bike), look: pale(f.bike), name: bikeById(f.bike).name, before: f.times.slice(0, n).reduce((a, b) => a + b, 0), run: own ? r.run : null, k, shadow: own ? new Shadow(r.run, k) : null }; });
  for (const f of race.field) if (f.run) view.ghost(f.look);
}
const clockNow = () => race.lost + race.sim.time, before = () => race.def.cup.mine.reduce((a, b) => a + b, 0);
function order(lost) { // who is ahead right now, measured where I am: how much later or earlier the others came by here
  const { x, y } = race.now.bike, mine = before() + clockNow(), n = race.def.cup.mine.length; let next = null, behind = null, place = 1;
  for (const f of race.field) { const gap = mine - (f.before + (f.shadow ? f.shadow.passed(x, y, lost) : f.times[n] * Math.min(1, clockNow() / f.times[n]))); if (gap > 0) { place++; if (!next || gap < next.gap) next = { gap, f }; } else if (!behind || gap > behind.gap) behind = { gap, f }; }
  say('aim', `Platz ${place}   ${next ? `${short(Math.max(0.1, next.gap))} s hinter ${next.f.name}` : `${short(Math.max(0.1, -behind.gap))} s vor ${behind.f.name}`}`);
}
const trackDef = i => { const l = LEVELS[i]; return { track: trackOf(i), world: l.world, id: l.id, name: l.name, index: i }; };
const ghostly = () => !!bikeById(store.bike).ghost;
const rematch = (t = store.trip) => endlessDef(t.seed, 0, t.ghost, t.pace); // the same track from its beginning
const endlessDef = (seed, x, ghost = ghostly(), pace = bikeById(store.bike).top) => { const track = new Endless(seed, 0, x, ghost, pace); return { track, world: track.first, id: 'endlos', name: 'Endlos' }; };
const goOn = wait => { const { seed, x, ghost = false, pace = 15, ...ride } = wait, def = endlessDef(seed, x, ghost, pace); if (ride.ed !== EDITION) { ride.run = ''; ride.worlds = 1; } for (const h of def.track.hearts) if (h.x <= ride.took) h.got = true; return { ...def, ride }; }; // the ride that waits
const mapDef = (m, from) => ({ track: buildOwn(m.pieces, m.world), world: m.world, id: 'map-' + m.id, name: m.name, par: [m.par, Math.round(m.par * 12.5) / 10], map: m, from });
const pale = id => ({ bike: id, design: 'gegner' }); // whoever rides ahead is made of plain paper, so that nobody takes it for himself
const rivalOn = t => { const g = store.trip; return g && g.ed === EDITION && g.seed === t.seed && !!g.ghost === t.ghost && g.pace === t.pace ? { run: unpack(g.run), spec: bikeById(g.bike), look: pale(g.bike), far: g.far, k: 1 } : null; };
function ghostFor(def) {
  if (store.ghost === 'aus') return null;
  if (def.track.endless) return race.rival || (race.trail.lost?.length ? { run: race.trail.lost, spec: race.spec, look: pale(race.spec.id), k: 1 } : null); // on a new track the last try, on a known one the best ride so far
  const id = race.spec.id, run = runOf(id, def.id), own = run && { run, spec: race.spec, look: pale(id), k: 1 }; if (own && store.ghost === 'beste') return own; // the own best with this very vehicle
  const r = def.map ? null : rivalOf(id, def.id); return r ? { run: r.run, spec: bikeById(r.bike), look: pale(r.bike), k: r.t / def.par[0] } : def.map ? own : null; // rides exactly the time for three stars
}
const meet = g => { race.ghost = g; if (g) view.ghost(g.look); };
function restart(snap = true) {
  tally(); pace.length = ridden = 0;
  const d = race.def, spec = bikeById(d.cup?.bike || store.bike), sim = new Sim(d.track, spec), late = d.cup && race.begun; if (d.cup) { race.lost = late ? race.lost + race.sim.time + (race.over || 0) : 0; race.falls = late ? race.falls + 1 : 0; race.begun = false; sim.mend = true; } // in a race the clock never begins anew
  for (let i = 0; i < 40; i++) sim.step({ gas: 0, brake: 0, lean: 0 });
  const mine = bestOf(spec.id, d.id); if (!d.track.endless && !d.map) d.par = goalsOf(spec.id, d.id);
  Object.assign(race, { sim, spec, look: look(), left: 0, rec: [], over: 0, halt: false, scene: null, best: mine?.t, prev: null });
  race.now = grab(sim); race.prev = race.now; race.snap = snap; view.warm(race.look); if (d.track.endless) race.trail.begin(); race.at = d.track.here; meet(d.cup ? null : ghostFor(d)); race.field = null; if (d.cup) { meetField(d); Promise.all(d.cup.field.map(f => fetchRival(f.bike))).then(() => { if (race.sim === sim && sim.state === 'ready') meetField(d); }); } else if (!race.ghost && !d.track.endless) fetchRival(spec.id).then(() => { if (race.sim === sim && sim.state === 'ready') meet(ghostFor(d)); }); /* just chosen, its rides are still on the way */ view.bits = []; input.lean = 0;
  if (d.track.endless) { say('time', metres(race.far)); lives(); $('hint').textContent = !store.seen.includes('gas') ? hintText() : !store.seen.includes(lifeNews(spec)) ? spec.ghost ? 'Drei Leben. Als Geist bekommst du nur durch Herzen eins dazu.' : 'Drei Leben. Etwa alle 350 m kommt eins zurück.' : special(spec) ? spec.note : ''; snd.startEngine(spec.id); return; }
  if (d.cup) { delete told.aim; say('time', secs(before() + race.lost)); say('aim', `Strecke ${d.cup.mine.length + 1} von ${tracksOf(d.cup.world).length}`); $('hint').textContent = late ? '' : special(spec) ? spec.note : ''; if (late) { sim.state = 'run'; race.begun = true; } snd.startEngine(spec.id); return; }
  delete told.aim; say('time', '0,00'); $('aim').textContent = [d.par && (mine?.s || 0) < 3 && `Ziel ${short(d.par[0])}`, race.best && `Beste ${secs(race.best)}`].filter(Boolean).join('   ');
  $('hint').textContent = !store.seen.includes('gas') ? hintText() : special(spec) ? spec.note : ''; // what a vehicle can do, once
  snd.startEngine(spec.id);
}
const lives = () => { $('aim').innerHTML = Array.from({ length: Math.max(3, race.lives) }, (_, i) => `<i class="life${i < race.lives ? '' : ' off'}"></i>`).join('') + (race.lead != null ? `  ${Math.abs(race.lead) < 0.05 ? 'gleichauf' : `${Math.abs(race.lead).toFixed(1).replace('.', ',')} s ${race.lead < 0 ? 'zurück' : 'vorn'}`}` : race.before ? `  Beste ${metres(race.before)}` : ''); };
const lifeNews = s => s.ghost ? 'endlos-geist' : 'endlos'; // a ghost can only fall, so it gets no life back
const special = s => (s.hop || s.glide || s.thrust || s.magnet || s.cage || s.light || s.bounce || s.salto || s.wing) && !store.seen.includes(s.id);
const body = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; };
const grab = s => ({ bike: body(s.bike), rear: body(s.rear), front: body(s.front), blocks: s.blocks.map(b => body(b.body)), saws: s.seesaws.map(b => body(b.body)), debris: (s.debris || []).map(d => body(d.body)) });
const mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, a: p.a + (q.a - p.a) * k });
const many = (p, q, k) => q.map((b, i) => p[i] ? mix(p[i], b, k) : b);

function ride(dt) {
  if (race.halt) { // paused, or counting down after it
    if (race.halt !== true) { const n = Math.ceil(race.halt / 0.6); race.halt = Math.max(0, race.halt - dt); $('hint').textContent = race.halt ? n : ''; if (!race.halt) snd.startEngine(race.spec.id); }
    if (race.scene && view.blank) view.draw(race.scene, 0); return; // nothing moves, so nothing is drawn: the menu has the phone to itself
  }
  const { sim, spec } = race, cmd = read(dt, spec), going = sim.state === 'run';
  if (sim.state === 'ready' && (cmd.gas || cmd.brake)) { sim.state = 'run'; $('hint').textContent = ''; const news = !store.seen.includes('gas') ? 'gas' : race.def.track.endless && !store.seen.includes(lifeNews(spec)) ? lifeNews(spec) : special(spec) ? spec.id : ''; if (news) { store.seen.push(news); save(); } race.begun = true; }
  race.left = Math.min(race.left + dt, 0.1);
  while (race.left >= DT) {
    race.left -= DT; race.prev = race.now; sim.step(cmd); race.now = grab(sim); if (sim.turns !== race.turns) { race.turns = sim.turns; race.prev.blocks = race.now.blocks; race.prev.saws = race.now.saws; } // blocks came or went
    if (sim.rising > 0) race.prev = race.now;
    if (sim.state === 'run') { const { x, y, a } = race.now.bike; if (race.def.track.endless) stretch([x, y, a]); else if (race.rec.length / RATE <= sim.time) race.rec.push([x, y, a]); }
    for (const e of sim.events) happen(e);
  }
  const k = race.left / DT, p = race.prev, n = race.now, pose = { ...mix(p.bike, n.bike, k), rear: mix(p.rear, n.rear, k), front: mix(p.front, n.front, k) }, v = sim.bike.getLinearVelocity();
  const crashed = sim.state === 'crashed', bikes = [];
  if (race.ghost && !crashed && sim.state !== 'done') { const g = race.ghost, t = g === race.rival ? race.trail.time(sim.time) : sim.time * g.k; if (t * RATE < g.run.length) bikes.push({ pose: poseOf(at(g.run, t), g.spec), look: g.look, alpha: 0.7, ghost: true }); }
  if (race.field && !crashed && sim.state !== 'done') for (const f of race.field) { const t = clockNow() * f.k; if (f.run && t * RATE < f.run.length) bikes.push({ pose: poseOf(at(f.run, t), f.spec), look: f.look, alpha: 0.7, ghost: true }); }
  bikes.push({ pose, look: race.look, rider: !crashed, bow: spec.salto && !crashed && (sim.air > 0.1 || sim.glow > 0) ? Math.max(sim.spun, sim.glow > 0 ? 1 : 0) : null });
  const eye = crashed && n.debris.length ? n.debris[0] : pose;
  view.follow(eye.x, eye.y, crashed ? 0 : v.x, crashed ? 0 : v.y, dt, race.snap); race.snap = false;
  view.draw(race.scene = { bikes, blocks: many(p.blocks, n.blocks, k).map((b, i) => ({ ...b, s: sim.blocks[i].s, k: sim.blocks[i].k, round: sim.blocks[i].round })), seesaws: many(p.saws, n.saws, k).map((b, i) => ({ ...b, len: sim.seesaws[i].len })), debris: many(p.debris, n.debris, k).map((b, i) => ({ ...b, k: sim.debris[i].k, look: race.look })), flag: race.def.track.endless && race.before ? race.before + 3 : null }, dt);
  if (going && (sim.state !== 'run' || (race.shown = (race.shown || 0) + dt) > 0.045)) { race.shown = 0; if (race.def.track.endless) further(); else if (race.field) { say('time', secs(before() + clockNow())); if ((race.told = (race.told || 0) + 1) % 6 === 0 || sim.state !== 'run') order(); } else say('time', secs(sim.time)); }
  if (going) ease(dt);
  snd.rev(Math.min(1, Math.abs(sim.rear.getAngularVelocity()) * spec.r / Math.max(18, spec.top * 1.12)), going ? cmd.gas : 0);
  watchTilt(); $('pad').classList.toggle('away', sim.state === 'run'); for (const i of $('pad').children) i.classList.toggle('down', pressed(i.dataset.z));
  if (crashed && screenNow === 'play') { race.over += dt; const tap = pressed('gas') || pressed('brake'); if (!tap) race.free = true; if (race.over > 1.4 || (race.over > 0.35 && race.free && tap)) { race.free = false; if (race.def.track.endless) again(); else restart(true); } }
  if (sim.state === 'done') { race.over += dt; if (race.over > 0.75 && screenNow === 'play') finish(); }
}
function happen(e) {
  if (e.type === 'land') { snd.play.land(e.force); if (e.force > 2) buzz(12); }
  else if (e.type === 'knock') snd.play.knock();
  else if (e.type === 'flip') { pop(race.sim.flips > 1 ? `Salto ${race.sim.flips}` : 'Salto'); snd.play.flip(race.sim.flips); }
  else if (e.type === 'crash') { snd.play.crash(); buzz(60); snd.stopEngine(); race.free = false; tally(); if (race.def.track.endless) { further(); race.lives--; if (race.lives) race.trail.fall(); else race.trail.keep(); lives(); keepFar(); if (race.lives) pop(race.lives > 1 ? `Noch ${race.lives} Leben` : 'Letztes Leben'); else snapshot(); } }
  else if (e.type === 'rise') { snd.play.crash(); buzz(50); race.falls++; race.snap = true; order(true); }
  else if (e.type === 'gate') { view.enter(e.world, e.x); if (e.world !== race.def.world) race.worlds++; if (e.mode === 'riss') discover(RIFT, 'Der Riss'); else pop(WORLDS[e.world].name); snd.play.star(1); snd.playSong(WORLDS[e.world].id); snd.nextSong(WORLDS[race.def.track.ahead(e.x)]?.id); buzz(25); race.def.world = e.world; keepFar(); }
  else if (e.type === 'heart') { const more = race.lives < MOST; if (more) race.lives++; race.took = race.sim.far + 2; lives(); keepFar(); pop(more ? 'Extraleben' : `Schon ${MOST} Leben`); snd.play.star(2); buzz(20); }
  else if (e.type === 'find') { discover(e.id, FINDS.find(f => f.id === e.id).name); snd.play.star(2); buzz(20); }
  else if (e.type === 'peg') { snd.play.knock(); if (e.force > 1) buzz(8); }
  else if (e.type === 'done') { snapshot(); snd.play.shutter(); restartAnim($('flash')); view.confetti(race.def.track.end.x, race.def.track.end.y + 3); buzz(25); }
}
// the endless ride: three lives, metres instead of seconds
const MOST = 5; // lives, with the hearts from the hard roads
function stretch(q) { // the way behind grows stretch by stretch
  const t = race.def.track, w = race.trail; w.add(q, race.sim.time); if (race.at === t.here) return;
  const part = t.here.stage > race.at.stage; race.at = t.here; w.keep(); if (race.rival && store.ghost !== 'aus') { race.lead = lead(race.rival.run, q[0], w.time(race.sim.time)); lives(); }
  if (!part) return; if (!race.spec.ghost && race.lives < 3) { race.lives++; lives(); if (!t.here.gate) { pop('Ein Leben zurück'); snd.play.star(1); } } if (!t.here.gate) keepFar(); // every part brings one back. In front of a new painting its name is told instead, and it is saved there
}
function discover(id, name) { pop(store.found[id] ? name : `Entdeckt: ${name}`); store.found[id] = (store.found[id] || 0) + 1; save(); }
function further() {
  race.far = Math.max(race.far, race.sim.far - 3); const m = Math.floor(race.far); if (m !== told.m || told.far !== race.sim) { told.m = m; told.far = race.sim; say('time', metres(m)); }
  const from = race.goal <= 250 ? 0 : race.goal <= 1000 ? race.goal / 2 : race.goal - 1000; const k = Math.round(Math.min(1, Math.max(0, (race.far - from) / (race.goal - from))) * 200) / 2 + '%'; if (k !== told.way) $('way').style.setProperty('--k', told.way = k);
  if (race.far >= race.goal && performance.now() - race.popped > 900) { pop(race.goal < 1000 ? `${race.goal} m` : `${race.goal / 1000} km`); snd.play.star(2); buzz(25); race.goal = goalAfter(race.far); }
  if (race.before && !race.beaten && race.far > race.before) { race.beaten = true; pop('Neue Bestweite'); snd.play.record(); }
}
function keepFar() { // the best distance, and the ride itself: closing the game never loses it, only the last life ends it
  const t = race.def.track, { lives, far, flips, worlds, before, time, jump, took } = race; bike = race.spec.id, m = Math.floor(far); store.far = Math.max(store.far, m); if (m > (store.fars[bike] || 0)) store.fars[bike] = m; for (const k in store.waits) store.waits[k].run = ''; delete store.waits[bike]; if (lives && far > 1) store.waits[bike] = { seed: t.seed, ghost: t.ghost, pace: t.pace, x: t.here.start.x, lives, far, flips, worlds, before, time, jump, took, run: race.trail.text, ed: EDITION }; return save(); // the way behind, for the ghost, is kept for one ride only: it is long
}
function again() { if (!race.lives) return farthest(); race.def.track.again(); restart(true); }
const NAMES = [['time', 'Zeit', lasted], ['worlds', 'Welten', v => v], ['flips', 'Saltos', v => v], ['jump', 'Weitester Sprung', v => metres(v)]];
function keepTrip() { // the ride is over: it is the one to beat on this track, unless an earlier one came further
  const t = race.def.track, far = Math.floor(race.far), old = store.trip; if (far < 100 || !race.trail.text || race.rival && old.far >= far) return;
  store.trip = { seed: t.seed, ghost: t.ghost, pace: t.pace, bike: race.spec.id, far, run: race.trail.text, ed: EDITION };
}
function book() { const old = { ...store.top }; for (const [k] of NAMES) store.top[k] = Math.max(old[k], race[k]); return old; } // the ride is over: its records
function farthest() { // the result, in the same place as after a track
  const m = Math.floor(race.far), old = race.before, was = book(), rival = race.rival; keepTrip(); const kept = keepFar(), more = old && m > old;
  $('facts').classList.remove('table'); caption('Endlos'); $('won').innerHTML = ''; countUp($('final'), m); if (more) snd.play.record();
  $('mark').textContent = more ? `Bestweite, ${metres(m - old)} weiter` : rival && m > rival.far ? `${metres(m - rival.far)} weiter als dein Gegner` : ''; $('next-aim').textContent = kept ? '' : 'Speichern geht in diesem Browser nicht.';
  $('reach').innerHTML = old && m < old ? line100(m / old, true) + `<span>Noch ${metres(old - m)} bis zur Bestweite</span>` : '';
  $('facts').innerHTML = NAMES.map(([k, name, text]) => { const best = old && race[k] > was[k] && text(race[k]) !== text(was[k]); return `<div class="${best ? 'new' : ''}"><dt>${name}${best ? ', Rekord' : ''}</dt><dd>${text(race[k])}</dd></div>`; }).join('');
  onward('Neue Strecke'); $('retry').textContent = 'Gleiche Strecke'; $('retry').hidden = $('leave').hidden = false; $('leave').textContent = 'Fertig'; $('retry').parentElement.style.gridTemplateColumns = ''; show('result');
}
function countUp(e, m) { // the metres run up once
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { e.textContent = metres(m); return; } const r = race, t0 = performance.now();
  const go = () => { if (race !== r) return; const k = Math.min(1, (performance.now() - t0) / 900); e.textContent = metres(m * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); else e.textContent = metres(m); }; go();
}
const buzz = ms => { try { navigator.vibrate?.(ms); } catch { /* no motor */ } };
const restartAnim = e => { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };
const pop = text => { $('pop').textContent = text; restartAnim($('pop')); if (race) race.popped = performance.now(); };

function snapshot() { // the moment of the finish, for the wall
  const pc = $('photo').firstElementChild, c = pc.getContext('2d'), sw = Math.min(canvas.width, canvas.height * 1.667) * 0.7, sh = sw / 1.667, S = canvas.height / view.cam.h, b = race.now.bike;
  const x = (b.x - (view.cam.x - canvas.width / S / 2)) * S - sw * 0.45, y = canvas.height - (b.y - (view.cam.y - view.cam.h / 2)) * S - sh * 0.6;
  c.drawImage(canvas, Math.max(0, Math.min(canvas.width - sw, x)), Math.max(0, Math.min(canvas.height - sh, y)), sw, sh, 0, 0, pc.width, pc.height);
  race.kmh = Math.round(race.sim.speed * 3.6);
}
const onward = text => { $('next').textContent = text; $('next').classList.toggle('long', text.length > 10); }; // always on one line
const caption = (name, note = `${race.kmh} km/h`) => { const q = el('b'); q.textContent = name; $('strip').replaceChildren(q, `${new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}, ${note}`); };

const placeText = (def, t, more) => { const r = def.index != null && rankOf(race.spec.id, def.id, t); return r ? `Platz ${r.p} von ${r.of}${more && r.next ? `, noch ${secs(r.next.gap + 0.005)} s bis ${bikeById(r.next.bike).name}` : ''}` : ''; };
function finish() {
  if (race.def.cup) return cupStage();
  tally(); const { sim, def } = race, t = Math.floor(sim.time * 100) / 100, s = starsFor(t, def.par), before = sum(), old = enter(race.spec.id, def.id, t, s, race.rec, LEVELS[def.index]?.rev);
  const record = !old?.t || t < old.t, better = !!old?.t && record;
  const kept = save(), got = BIKES.filter(b => b.stars > before && b.stars <= sum()).map(b => b.name).join(' und ');
  $('facts').classList.remove('table'); $('final').textContent = secs(t) + ' s';
  caption(def.name);
  $('won').innerHTML = Array.from({ length: 3 }, (_, i) => `<i class="star ${i < s ? 'hit' : 'off'}" style="animation-delay:${0.35 + i * 0.28}s"></i>`).join('');
  for (let i = 0; i < s; i++) setTimeout(() => { if (screenNow === 'result') snd.play.star(i); }, 370 + i * 280);
  $('mark').textContent = got ? `Neu in der Garage: ${got}` : better ? `Bestzeit, ${secs(old.t - t)} s schneller` : '';
  if (better) setTimeout(() => screenNow === 'result' && snd.play.record(), 500 + s * 280);
  $('next-aim').textContent = !kept ? 'Speichern geht in diesem Browser nicht.' : s < 3 && def.par ? `${s + 1} Sterne bis ${short(def.par[2 - s])} s` : [!record && `Beste ${secs(old.t)} s`, placeText(def, record ? t : old.t, record)].filter(Boolean).join(', ');
  const soon = !got && sum() > before && BIKES.find(b => b.stars > sum()); $('facts').innerHTML = ''; // how near the next vehicle is, whenever new stars came in
  $('reach').innerHTML = soon ? line100(sum() / soon.stars, true) + `<span>Noch ${starsOf(soon.stars - sum())} bis ${soon.name}</span>` : '';
  onward(def.map ? (def.from === 'editor' ? 'Zum Editor' : 'Eigene Strecken') : def.index + 1 < LEVELS.length ? 'Weiter' : 'Strecken'); $('retry').hidden = false; $('retry').textContent = 'Nochmal'; $('leave').textContent = 'Strecken'; $('leave').hidden = !!def.map; $('retry').parentElement.style.gridTemplateColumns = def.map ? '1fr' : '';
  show('result'); const after = LEVELS[race.def.index + 1]; if (after) { view.prepare(after.world); snd.nextSong(WORLDS[after.world].id); }
}
// after a track of the Grand Prix: who is where. After the last one the first three stand on the podium
const RANK = ['Sieg', 'Platz 2', 'Platz 3', 'Platz 4'];
function cupStage() {
  tally(); const { def, sim } = race, { cup } = def, t = Math.floor(clockNow() * 100) / 100, had = sum(); cup.mine.push(t); let news = '';
  if (!race.falls) { const s = starsFor(t, goalsOf(cup.bike, def.id)), old = enter(cup.bike, def.id, t, s, race.rec, LEVELS[def.index]?.rev); news = !old?.t || t < old.t ? 'Bestzeit auf dieser Strecke' : ''; } // without a fall it was a ride like any other, and counts as one
  const table = standing(cup.field, cup.mine), place = placeIn(table), all = tracksOf(cup.world).length, n = cup.mine.length, end = n === all, was = store.cups[cup.bike]?.[WORLDS[cup.world].id], first = table[0].t;
  const better = end && (!was || place < was.p || place === was.p && table[place - 1].t < was.t); if (better) (store.cups[cup.bike] ||= {})[WORLDS[cup.world].id] = { p: place, t: table[place - 1].t };
  const kept = save(), got = BIKES.filter(b => b.stars > had && b.stars <= sum()).map(b => b.name).join(' und ');
  end ? caption(`Großer Preis, ${WORLDS[cup.world].name}`, bikeById(cup.bike).name) : caption(def.name); $('won').innerHTML = ''; $('final').textContent = end ? RANK[place - 1] : `Platz ${place}`;
  $('mark').textContent = got ? `Neu in der Garage: ${got}` : end ? was && better ? place < was.p ? 'Besser als je zuvor' : `${secs(was.t - table[place - 1].t)} s schneller als zuvor` : '' : news; $('next-aim').textContent = !kept ? 'Speichern geht in diesem Browser nicht.' : end ? '' : `Nach Strecke ${n} von ${all}`; $('reach').innerHTML = '';
  $('facts').innerHTML = table.map((q, i) => `<div class="${q.me ? 'new' : ''}"><dt>${i + 1}. ${q.me ? 'Du' : bikeById(q.bike).name}</dt><dd>${i ? `+${secs(q.t - first)}` : `${secs(q.t)} s`}</dd></div>`).join(''); $('facts').classList.add('table');
  if (end) { podium(table, cup); if (place < 4) { setTimeout(() => { if (screenNow === 'result') place === 1 ? snd.play.record() : snd.play.star(3 - place); }, 450); } }
  onward(end ? 'Strecken' : `Strecke ${n + 1}`); $('retry').hidden = !end; $('retry').textContent = 'Nochmal'; $('leave').hidden = false; $('leave').textContent = end ? 'Hauptmenü' : 'Aufhören'; $('retry').parentElement.style.gridTemplateColumns = end ? '' : '1fr';
  show('result'); if (!end) view.prepare(cup.world);
}
function podium(table, cup) { // instead of the photo: the painting, and before it three steps of gold with whoever came in on them
  const pc = $('photo').firstElementChild, c = pc.getContext('2d'), w = pc.width, h = pc.height, img = new Image();
  const paint = () => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#4a3a30'; c.fillRect(0, 0, w, h);
    if (img.naturalWidth) { const k = Math.max(w / img.naturalWidth, h / img.naturalHeight); c.drawImage(img, (w - img.naturalWidth * k) / 2, (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); }
    const wide = w * 0.3, floor = h - 4;
    [[1, 0.16, 58], [0, 0.5, 92], [2, 0.84, 36]].forEach(([i, x, high]) => { // second, first, third, as everywhere
      const q = table[i], id = q.me ? cup.bike : q.bike, b = bikeById(id), left = x * w - wide / 2, top = floor - high; c.fillStyle = '#1e1712'; c.fillRect(left - 2, top - 2, wide + 4, high + 8); c.fillStyle = CREAM; c.fillRect(left, top, wide, high + 6); c.fillStyle = '#b9802a'; c.fillRect(left + 3, top + 3, wide - 6, high); c.fillStyle = '#f1c65c'; c.fillRect(left + 3, top + 3, wide - 6, 7);
      c.fillStyle = '#1e1712'; c.font = '400 26px "Bowlby One",sans-serif'; c.textAlign = 'center'; c.fillText(i + 1, x * w, top + 34); const k = small(b, 40, Math.min(92, top - 6)); c.save(); c.translate(x * w, top); c.scale(k, -k); drawBike(c, restPose(id), { ...q.me ? look(id) : pale(id), res: k, edge: CREAM }); c.restore();
    });
  };
  img.onload = () => { if (screenNow === 'result' && race.def.cup === cup) paint(); }; img.src = smallOf(cup.world); paint();
}
const toMenu = () => { if (screenNow === 'play') { race.halt = false; leave(); } if (screenNow !== 'home') show('home'); };
function leave() { const d = race?.def; snd.stopEngine(); if (d?.track.endless) { if (screenNow === 'play') { further(); tally(); keepFar(); } show('home'); return; } tally(); save(); if (d?.from === 'editor') openEditor(d.map); else openTracks(d?.map ? OWN : d ? d.world : undefined); }

// ---------- track list ----------
let world = 0;
const line = (track, w = 100, h = 48) => { // the track as a pictogram
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const all = [...track.strips, ...track.stars, ...track.seesaws.map(s => [{ x: s.x - s.len / 2, y: s.y }, { x: s.x + s.len / 2, y: s.y }])];
  for (const s of all) for (const p of s) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const kx = (w - 4) / (x1 - x0), ky = Math.min(kx * 3.2, (h - 5) / Math.max(1, y1 - y0)), d = all.map(s => s.filter((_, i) => i % 3 === 0 || i === s.length - 1).map((p, i) => `${i ? 'L' : 'M'}${(2 + (p.x - x0) * kx).toFixed(1)} ${(h - 2.5 - (p.y - y0) * ky).toFixed(1)}`).join('')).join('');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/></svg>`;
};
// The times and stars on this page are those of one vehicle: it stands at the top, a tap leads to the others
function rider() {
  const b = $('with'), q = bikeById(store.bike), c = b.querySelector('canvas').getContext('2d'), k = small(q, 40, 72); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 104, 76); c.setTransform(k, 0, 0, -k, 52, 73); drawBike(c, restPose(q.id), { ...look(), res: k, edge: CREAM });
  b.querySelector('span').innerHTML = `${q.name}<em>${STAR}${starsWith(q.id)}</em>`; b.setAttribute('aria-label', `Mit ${q.name}: ${starsOf(starsWith(q.id))}. Anderes Fahrzeug wählen`);
}
let cardsReady = false;
function openTracks(w = lastWorld()) {
  world = w; show('tracks'); snd.playSong('halle'); fetchRival(store.bike); rider();
  const box = $('cards');
  if (!cardsReady) {
    cardsReady = true;
    [...WORLDS, { name: 'Eigene' }].forEach((q, i) => {
      const b = el('button', 'card', `${i < OWN ? `<span class="framed"><img src="${smallOf(i)}" alt="" loading="lazy" decoding="async"></span>` : '<span class="framed own"><svg viewBox="0 0 100 40"><path d="M4 32h30c26 0 26-28 10-28s-16 28 10 28h42M75 20v24M63 32h24"/></svg></span>'}<span class="name"></span>`);
      b.onclick = () => { snd.play.tap(); world = i; fillTracks(); snd.nextSong(WORLDS[i]?.id); }; box.append(b);
    });
  }
  fillTracks();
  box.children[world].scrollIntoView({ inline: 'center', block: 'nearest' });
}
function fillTracks() {
  if (world < OWN) view.prepare(world); // so that a track opens at once
  [...$('cards').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === world); const n = i < OWN ? starsWith(store.bike, LEVELS.filter(l => l.world === i)) : 0; b.lastElementChild.innerHTML = `${i < OWN ? WORLDS[i].name : 'Eigene'}${n ? `${STAR}${n}` : ''}`; }); $('credit2').textContent = credit(world);
  const list = $('list'); list.replaceChildren(); list.scrollLeft = 0;
  const tile = (name, track, best, par, go, now, id) => {
    const b = el('button', 'track', `<span class="n"></span>${line(track)}<small></small>`); b.firstElementChild.textContent = name; if (now) b.dataset.now = '';
    const rank = id && rankOf(store.bike, id, best?.t); b.lastElementChild.innerHTML = `${rank ? `<span class="rank">Platz ${rank.p}</span>` : ''}<span class="row">${stars(best?.s || 0)}</span>${best?.t ? `<b>${secs(best.t)}</b>` : par ? `Ziel ${short(par[0])}` : ''}`;
    b.onclick = () => { snd.wake(); snd.play.tap(); go(); }; list.append(b); return b;
  };
  if (world < OWN) { const nx = nextTrack(); LEVELS.forEach((l, i) => { if (l.world !== world) return; const ok = open(i), b = tile(l.name, trackOf(i), bestOf(store.bike, l.id), goalsOf(store.bike, l.id), ok ? () => start(trackDef(i)) : () => toast(`Fahre zuerst ${LEVELS[i - 1].name}`), i === nx, l.id); if (!ok) b.classList.add('shut'); }); cupTile(); return; }
  const plus = el('button', 'track plus', 'Neue Strecke'); plus.onclick = () => { snd.play.tap(); openEditor(); }; list.append(plus);
  for (const m of store.maps) tile(m.name, buildOwn(m.pieces, m.world), bestOf(store.bike, 'map-' + m.id), [m.par], () => ownMenu(m));
  const code = el('button', 'track plus', 'Code einfügen'); code.onclick = pasteCode; list.append(code);
}
function cupTile() { // the last on the page of a painting
  const w = world, ok = cupReady(w), was = store.cups[store.bike]?.[WORLDS[w].id], b = el('button', `track cup${ok ? '' : ' shut'}`, '<span class="n">Großer Preis</span><svg viewBox="0 0 100 48" aria-hidden="true"><path d="M3 46V25h31M34 46V9h32v37M66 46V31h31v15"/></svg><small></small>');
  b.lastElementChild.innerHTML = was ? `<b>${RANK[was.p - 1]}</b><b>${secs(was.t)}</b>` : 'Drei Gegner'; b.onclick = () => { snd.wake(); snd.play.tap(); if (ok) enterCup(w); else toast('Fahre zuerst alle fünf Strecken'); }; $('list').append(b);
}
function start(def) { goWide(); askForMotion().finally(() => { if (screenNow !== 'play') begin(def); else if (race?.def !== def) begin(def); }); }
function goWide() { // full screen and locked, so that tilting does not turn the page
  if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches) return;
  try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* stays in the browser */ }
}

// ---------- garage ----------
let room = null;
const flat = new Track(4).straight(60).finish(); flat.gravity = gravityOf(0);
const small = (b, k, high) => Math.min(k, high / (b.r - b.ay + (b.high || b.head[1] + 0.24))); // tall ones a little smaller, so that the helmet stays in the picture
function openGarage(from) { show('garage'); room = { x: 24, pick: store.bike, from }; view.load(flat, WALL); fillGarage(); const s = $('shelf').querySelector('[aria-pressed=true]'); s?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function fillGarage() {
  const b = bikeById(room.pick), have = sum() >= b.stars, bar = n => `<span class="bar">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  $('bike-name').textContent = b.name; $('bike-note').textContent = have ? b.note : `${b.note}. Noch ${starsOf(b.stars - sum())}`;
  $('traits').innerHTML = `Motor<span>${powerOf(b)} PS</span>Drehung${bar(b.spin > 8.3 ? 4 : b.spin > 6.4 ? 3 : b.spin < 5.6 ? 1 : 2)}${have ? `Sterne<span>${starsWith(b.id)} von ${LEVELS.length * 3}</span>Endlos<span>${store.fars[b.id] ? metres(store.fars[b.id]) : 'noch nie'}</span>` : `Geist<span>${b.ghost ? 'ja' : 'nein'}</span>`}`;
  const box = $('designs'), now = lookOf(b.id, store.design[b.id]).id; box.hidden = !have; box.replaceChildren();
  LOOKS[b.id].forEach((d, i) => {
    const t = el('button', '', '<canvas width="204" height="132"></canvas>'), c = t.firstChild.getContext('2d'); t.setAttribute('aria-label', `Design ${i + 1}`); t.setAttribute('aria-pressed', d.id === now);
    const k = small(b, 64, 125); c.setTransform(k, 0, 0, -k, 102, 127); drawBike(c, restPose(b.id), { bike: b.id, design: d.id, res: k, edge: CREAM });
    t.onclick = () => { store.design[b.id] = d.id; save(); snd.play.put(); fillGarage(); }; box.append(t);
  });
  const shelf = $('shelf'), left = shelf.scrollLeft; shelf.replaceChildren();
  for (const q of BIKES) {
    const ok = sum() >= q.stars, s = el('button', 'spot' + (ok ? '' : ' locked'), '<canvas width="200" height="108"></canvas><span></span>'); s.setAttribute('aria-pressed', q.id === room.pick);
    const c = s.firstElementChild.getContext('2d'); const k = small(q, 53, 102); c.setTransform(k, 0, 0, -k, 101, 103); drawBike(c, restPose(q.id), { ...look(q.id), res: k, edge: CREAM });
    s.lastElementChild.textContent = q.name; if (!ok) s.append(el('em', '', `${STAR}${q.stars}`));
    s.onclick = () => { room.pick = q.id; if (ok) { store.bike = q.id; save(); fetchRival(q.id); } snd.play.tap(); fillGarage(); }; shelf.append(s);
  }
  shelf.scrollLeft = left;
}
function garageFrame(dt) {
  const s = bikeById(room.pick); room.spin = (room.spin || 0) - dt * 5; view.cam.h = 4.6; view.cam.x = room.x + 0.25 + (W / H > 1.6 ? 0 : 0.4); view.cam.y = 4.72;
  view.draw({ bikes: [{ pose: restPose(s.id, room.x, 4, room.spin), look: look(s.id) }] }, dt);
}

// ---------- editor ----------
const ICON = { s: 'M4 26h10q9 0 14-9M42 24h10', g: 'M4 22h48', h: 'M4 26h12c14 0 12-20 24-20h12', r: 'M4 6h12c14 0 12 20 24 20h12', w: 'M4 24c8 0 8-14 16-14s8 14 16 14 8-14 16-14', b: 'M4 20q3-8 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0', l: 'M4 27h22a11 11 0 1 1 5 0h21', f: 'M4 26h12M40 12h12M17 26h14M19 27l3 3-3 0M29 27l-3 3 3 0M24 21c2-12 6-14 12-13', k: 'M4 27h48M24 18h8v8h-8zM24 9h8v8h-8z', d: 'M4 20q8 0 13-6M39 14q5 6 13 6M19 28l4-9 4 9 4-9 4 9', a: 'M4 27q24-9 48 0M28 6l2 3 4-1 0 4 3 2-3 3 0 3-4 0-2 3-3-3-4 0 0-3-3-3 3-2 0-4 4 1z', o: 'M4 6h12M8 28h44M24 13a3 3 0 1 0 .1 0M34 19a3 3 0 1 0 .1 0M42 6a3 3 0 1 0 .1 0', z: 'M4 24c8-14 14-14 18-6s8 8 12 0M34 18L48 4l4 4-14 14-6 2z', p: 'M10 22L46 12M28 17l-6 11h12z', x: 'M4 18h16M36 23h16', i: 'M4 14h48M11 15l3 9 3-9M24 15l3 6 3-6M38 15l3 10 3-10' };
let ed = null;
function openEditor(m) {
  if (!m) { m = { id: Date.now().toString(36), name: `Strecke ${store.maps.length + 1}`, world: Math.min(world, OWN - 1), pieces: [['g', 1], ['h', 1], ['s', 1]], par: 0 }; m.par = guessPar(buildOwn(m.pieces, m.world)); m.auto = true; }
  ed = { m, sel: m.pieces.length - 1, undo: [], draw: false, stroke: null }; show('editor'); snd.playSong('halle'); $('map-name').value = m.name; rebuild(); center();
}
const keep = () => { const m = ed.m, i = store.maps.findIndex(q => q.id === m.id); if (i < 0) store.maps.unshift(m); else store.maps[i] = m; if (!save()) toast('Speichern geht in diesem Browser nicht'); };
function change(fn) { ed.undo.push(JSON.stringify([ed.m.pieces, ed.sel])); if (ed.undo.length > 60) ed.undo.shift(); fn(ed.m.pieces); dropBest(); ed.sel = Math.max(0, Math.min(ed.m.pieces.length - 1, ed.sel)); rebuild(); keep(); }
const dropBest = () => { const id = 'map-' + ed.m.id; if (forgetRides(id)) toast('Strecke geändert, die Bestzeiten beginnen neu'); };
function rebuild() {
  const m = ed.m; ed.track = buildOwn(m.pieces, m.world); if (m.auto) m.par = guessPar(ed.track); view.load(ed.track, m.world);
  $('map-world').textContent = WORLDS[m.world].name; $('map-par').textContent = `Ziel ${short(m.par)} s`;
  const t = $('tools'), p = m.pieces[ed.sel]; t.replaceChildren(); $('draw').setAttribute('aria-pressed', ed.draw); const add = (html, label, fn, on) => { const b = el('button', 'plate', html); if (label) b.setAttribute('aria-label', label); if (on != null) b.setAttribute('aria-pressed', on); b.onclick = fn; t.append(b); return b; };
  if (ed.draw) { t.append(el('b', '', 'Mit dem Finger nach rechts zeichnen')); add('Fertig', '', () => { snd.play.tap(); drawing(false); }); }
  else if (p) {
    t.append(el('b', '', pieceName(p[0]))); if (p[0] !== 'z') ['S', 'M', 'L'].forEach((n, i) => add(n, `Größe ${n}`, () => { snd.play.put(); change(ps => { ps[ed.sel] = [p[0], i]; }); }, p[1] === i));
    add('<svg viewBox="0 0 24 24"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>', 'Nach links schieben', () => ed.sel > 0 && (change(ps => { [ps[ed.sel - 1], ps[ed.sel]] = [ps[ed.sel], ps[ed.sel - 1]]; ed.sel--; }), center()));
    add('<svg viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg>', 'Nach rechts schieben', () => ed.sel < m.pieces.length - 1 && (change(ps => { [ps[ed.sel + 1], ps[ed.sel]] = [ps[ed.sel], ps[ed.sel + 1]]; ed.sel++; }), center()));
    add('<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>', 'Löschen', () => { snd.play.tap(); change(ps => ps.splice(ed.sel, 1)); center(); });
  }
  if (ed.undo.length) add('<svg viewBox="0 0 24 24"><path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4"/></svg>', 'Rückgängig', () => { const [ps, sel] = JSON.parse(ed.undo.pop()); ed.m.pieces = ps; ed.sel = sel; rebuild(); keep(); ed.draw ? drawing(true) : center(); });
}
// drawing: the line goes on where it ends now, a stroke begun further away leaves a gap
function drawing(on) { ed.draw = on; ed.stroke = null; if (on) ed.sel = ed.m.pieces.length - 1; rebuild(); const k = ed.track.marks[ed.sel]; if (on) ed.to = { x: (k ? k.x1 : 8) + 15 * W / H * 0.3, y: k ? k.y1 : ed.track.start.y }; else center(); }
const onTrack = e => ({ x: view.cam.x + (shareX(e) - 0.5) * view.cam.h * W / H, y: view.cam.y + (0.5 - shareY(e)) * view.cam.h });
function stroked() {
  const k = ed.track.marks[ed.m.pieces.length - 1], text = drawn(ed.stroke, k ? { x: k.x1, y: k.y1 } : { x: 8, y: ed.track.start.y }); ed.stroke = null; if (!text) return; if (ed.m.pieces.length >= 80) { toast('Mehr als 80 Teile gehen nicht'); return; }
  snd.play.put(); change(ps => { ps.push(['z', 1, text]); ed.sel = ps.length - 1; }); drawing(true);
}
const center = () => { const k = ed.track.marks[ed.sel]; ed.to = k ? { x: (k.x0 + k.x1) / 2, y: (k.y0 + k.y1) / 2 } : { x: 6, y: ed.track.start.y }; };
function editorFrame(dt) {
  view.cam.h += (15 - view.cam.h) * Math.min(1, dt * 6); if (ed.to) { const k = Math.min(1, dt * 8); view.cam.x += (ed.to.x - view.cam.x) * k; view.cam.y += (Math.max(6, ed.to.y + 0.6) - view.cam.y) * k; }
  if (ed.stroke && ed.finger && shareX(ed.finger) > 0.84) { view.cam.x += dt * 9; ed.stroke.push(onTrack(ed.finger)); } // at the edge the picture moves on
  const m = ed.draw ? null : ed.track.marks[ed.sel], p = ed.m.pieces[ed.sel], up = p && p[0] === 'l' ? [5.2, 6.4, 8.4][p[1]] : p && p[0] === 'k' ? [2.2, 2.2, 3.4][p[1]] : p && p[0] === 'f' ? 2.6 : p && p[0] === 'a' ? [4.6, 5.4, 7][p[1]] : 1.3;
  view.draw({ bikes: [{ pose: restPose(store.bike, ed.track.start.x, ed.track.start.y), look: look() }], marks: m && { ...m, up }, stroke: ed.stroke }, dt);
}
{ const b = el('button', 'piece', `<svg viewBox="0 0 56 32"><path d="${ICON.z}"/></svg>Zeichnen`); b.id = 'draw'; b.onclick = () => { snd.wake(); snd.play.tap(); drawing(!ed.draw); }; $('pieces').append(b); }
for (const [k, name] of PIECES) { if (k === 'z') continue; const b = el('button', 'piece', `<svg viewBox="0 0 56 32"><path d="${ICON[k]}"/></svg>${name}`); b.onclick = () => { if (ed.m.pieces.length >= 80) { toast('Mehr als 80 Teile gehen nicht'); return; } snd.wake(); snd.play.put(); ed.draw = false; change(ps => { ps.splice(ed.sel + 1, 0, [k, 1]); ed.sel = ps.length === 1 ? 0 : ed.sel + 1; }); center(); }; $('pieces').append(b); }
$('map-name').oninput = e => { ed.m.name = e.target.value.trim() || 'Ohne Namen'; keep(); };
$('map-world').onclick = () => ask('Welt', d => { const box = el('div', 'foot'); box.style.justifyContent = 'flex-start'; WORLDS.forEach((w, i) => { const b = el('button', 'plate', w.name); b.setAttribute('aria-pressed', ed.m.world === i); b.onclick = () => { d.close(); ed.m.world = i; dropBest(); rebuild(); keep(); snd.playSong(); }; box.append(b); }); d.append(box); });
$('map-par').onclick = () => ask('Ziel für 3 Sterne', d => { const row = el('div', 'set', '<button class="plate">1 s weniger</button><button class="plate">0,1 weniger</button><b style="font-size:26px"></b><button class="plate">0,1 mehr</button><button class="plate">1 s mehr</button>'), out = row.querySelector('b'), put = v => { ed.m.par = Math.max(2, Math.round(v * 10) / 10); out.textContent = short(ed.m.par) + ' s'; const b = store.best['map-' + ed.m.id]; if (b) b.s = starsFor(b.t, [ed.m.par, ed.m.par * 1.25]); rebuild(); keep(); }; [-1, -0.1, 0.1, 1].forEach((n, i) => { row.querySelectorAll('button')[i].onclick = () => { ed.m.auto = false; put(ed.m.par + n); }; }); out.textContent = short(ed.m.par) + ' s'; const f = el('div', 'foot', '<button class="plate">Automatisch</button>'); f.firstChild.onclick = () => { ed.m.auto = true; put(guessPar(ed.track)); }; d.append(row, f); });
$('map-share').onclick = () => share(ed.m);
$('map-test').onclick = () => { keep(); start(mapDef(ed.m, 'editor')); };
let drag = null;
canvas.addEventListener('pointerdown', e => { if (screenNow === 'editor' && ed.draw) { if (e.isPrimary) { ed.to = null; ed.finger = e; ed.stroke = [onTrack(e)]; canvas.setPointerCapture(e.pointerId); } } else if (screenNow === 'editor') { drag = { x: shareX(e), sx: view.cam.x, moved: false }; canvas.setPointerCapture(e.pointerId); document.activeElement?.blur?.(); } });
canvas.addEventListener('pointermove', e => { if (ed?.stroke && e.isPrimary && screenNow === 'editor') { for (const q of e.getCoalescedEvents?.() || [e]) ed.stroke.push(onTrack(q)); ed.finger = e; return; } if (!drag || screenNow !== 'editor') return; const d = shareX(e) - drag.x; if (Math.abs(d) > 0.012) { drag.moved = true; ed.to = null; } if (drag.moved) view.cam.x = Math.max(0, Math.min(ed.track.end.x + 6, drag.sx - d * view.cam.h * W / H)); });
canvas.addEventListener('pointercancel', () => { drag = null; if (ed) ed.stroke = null; });
canvas.addEventListener('pointerup', e => { if (ed?.stroke && e.isPrimary && screenNow === 'editor') { stroked(); return; } if (drag && !drag.moved && screenNow === 'editor') { const x = view.cam.x + (shareX(e) - 0.5) * view.cam.h * W / H, i = ed.track.marks.findIndex(m => x >= m.x0 && x <= m.x1); if (i >= 0) { ed.sel = i; snd.play.tap(); rebuild(); center(); } } drag = null; });

// ---------- dialogs ----------
// one window at a time. Its arrow at the top left, Escape and the phone's own back all do the same: to where one came from
function ask(title, fill, back, arrow = true) {
  const d = $('dialog'), top = el('header'), h = el('h2'); d.replaceChildren(top); d.className = arrow ? '' : 'pause'; d.back = back; h.textContent = title;
  if (arrow) { const b = el('button', 'round', '<svg><use href="#i-back"/></svg>'); b.setAttribute('aria-label', 'Zurück'); b.onclick = () => { snd.play.tap(); goBack(); }; top.append(b); }
  top.append(h); fill(d); if (!d.open) d.showModal ? place(d) : d.setAttribute('open', ''); else d.scrollTop = 0; return d;
}
$('dialog').tabIndex = -1;
const goBack = () => { const d = $('dialog'); d.back ? d.back() : d.close(); };
const place = d => { input.turned ? d.show() : d.showModal(); d.scrollTop = 0; (d.querySelector('.menu .main') || d).focus({ preventScroll: true }); };
for (const id of ['cards', 'list', 'shelf', 'pieces', 'dialog']) slide($(id), () => input.turned);
$('dialog').addEventListener('cancel', e => { e.preventDefault(); goBack(); });
$('dialog').addEventListener('close', () => { if (race?.halt === true) race.halt = race.sim.state === 'run' ? 1.8 : false; }); // three, two, one
$('dialog').addEventListener('click', e => { const d = e.currentTarget; if (e.target === d && d.className !== 'pause') { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) goBack(); } }); // beside the pause menu nothing happens: nobody wants to be thrown back into the ride
const foot = (d, ...items) => { const f = el('div', 'foot'); for (const [name, fn, main] of items) { const b = el('button', main ? 'ticket small main' : 'plate'); b.textContent = name; b.onclick = () => { snd.play.tap(); if (!fn) return goBack(); d.close(); fn(); }; f.append(b); } d.append(f); };
function ownMenu(m) { ask(m.name, d => foot(d, ['Löschen', () => { const i = store.maps.indexOf(m); store.maps.splice(i, 1); save(); fillTracks(); toast('Strecke gelöscht', () => { store.maps.splice(i, 0, m); save(); if (screenNow === 'tracks') fillTracks(); }); }], ['Teilen', () => share(m)], ['Bearbeiten', () => openEditor(m)], ['Fahren', () => start(mapDef(m)), true])); }
const share = m => copyOut(encode(m), 'Code der Strecke', 'Code kopiert');
function pasteCode() { ask('Code einfügen', d => { const i = el('input'); i.id = 'paste-code'; i.placeholder = 'LOOP1'; i.autocomplete = 'off'; d.append(i); foot(d, ['Abbrechen'], ['Übernehmen', () => { const m = decode(i.value); if (!m) { toast('Das ist kein Streckencode'); return; } store.maps.unshift({ id: Date.now().toString(36), name: `Strecke ${store.maps.length + 1}`, ...m, par: m.par || guessPar(buildOwn(m.pieces, m.world)) }); save(); fillTracks(); }, true]); }); }
function pause() {
  if (screenNow !== 'play' || !race) return; const r = race, long = r.def.track.endless, own = r.def.from === 'editor';
  if (!$('dialog').open) {
    r.halt = true; snd.stopEngine(); release(); // everything stands still, also a fall
    if (long) { const keep = () => { if (race === r && screenNow === 'play') { further(); keepFar(); } }; document.hidden ? keep() : setTimeout(keep, 120); } // the menu first, then the saving
  }
  ask('Pause', d => { const m = el('div', 'menu'), out = fn => () => { r.halt = false; d.close(); fn(); };
    const add = (name, fn, cls = 'plate') => { const b = el('button', cls); b.textContent = name; b.onclick = () => { snd.play.tap(); fn(); }; m.append(b); return b; };
    add('Weiter', () => d.close(), 'ticket main');
    const from = def => out(() => { tally(); race.trail.keep(); book(); keepTrip(); begin(def()); }); // this ride is over, the next one begins
    if (long) { add('Neue Strecke', from(() => endlessDef())); add('Gleiche Strecke', from(() => rematch(r.def.track))); } else { add(r.def.cup ? 'Strecke neu beginnen' : 'Neu starten', out(() => restart(true))); if (r.def.cup) add('Großer Preis von vorn', out(() => { tally(); begin(cupDef(r.def.cup.world)); })); } add('Einstellungen', () => settings(pause));
    if (!long) add(own ? 'Editor' : 'Strecken', out(leave)); add('Hauptmenü', out(toMenu));
    d.append(m); if (long) { const n = el('p', 'note'); n.textContent = 'Im Hauptmenü wartet diese Fahrt, bis du weiterfährst.'; n.style.cssText = 'margin-top:9px;text-align:center'; d.append(n); }
  }, null, false);
}
function progress() { // everything reached so far, behind the star counter on the start screen
  ask('Fortschritt', d => { d.classList.add('wide');
    const top3 = el('div', 'goals'), goal = (name, n, of, note) => { const q = el('div', 'goal', `<span>${name}</span><b>${n} von ${of}</b>${line100(n / of, true)}${note ? `<small>${note}</small>` : ''}`); top3.append(q); }, soon = BIKES.find(b => b.stars > sum()), { top, total } = store;
    goal('Sterne', sum(), LEVELS.length * 3); goal('Strecken', LEVELS.filter(l => store.best[l.id]).length, LEVELS.length); goal('Fahrzeuge', BIKES.filter(b => b.stars <= sum()).length, BIKES.length, soon && `Noch ${starsOf(soon.stars - sum())} bis ${soon.name}`);
    d.append(top3); const box = el('div', 'told'), list = (title, rows) => box.append(el('div', '', `<h3>${title}</h3>` + rows.map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join(''))); box.style.marginTop = '10px';
    list('Rekorde in Endlos', [['Bestweite', metres(store.far)], ['Längste Zeit', lasted(top.time)], ['Meiste Welten', top.worlds], ['Meiste Saltos', top.flips], ['Weitester Sprung', metres(top.jump)]]);
    list('Insgesamt', [['Gefahren', kilometres(total.m)], ['Fahrzeit', lasted(total.s)], ['Saltos', total.flips.toLocaleString('de-DE')]]); d.append(box);
    const all = [...FINDS, { id: RIFT, name: 'Der Riss' }], seen = all.filter(f => store.found[f.id]).length, sky = el('div', 'found'); box.lastChild.insertAdjacentHTML('beforeend', `<h3>Entdeckungen in Endlos</h3><p><span>Gefunden</span><b>${seen} von ${all.length}</b></p>`);
    for (const f of all) { const have = store.found[f.id], q = el('div', have ? '' : 'no'); q.append(pictureOf(f.id, 20), have ? f.name : ''); q.setAttribute('aria-label', have ? f.name : 'Noch nicht entdeckt'); sky.append(q); } d.append(sky);
  });
}
function settings(back) {
  const again = () => settings(back);
  ask('Einstellungen', d => {
    let box = d; const row = (name, key, opts, after) => { const r = el('div', 'set', '<span></span><div></div>'); r.firstChild.textContent = name; for (const [v, t] of opts) { const b = el('button', 'plate'); b.textContent = t; b.setAttribute('aria-pressed', store[key] === v); b.onclick = () => { store[key] = v; save(); for (const q of r.lastChild.children) q.setAttribute('aria-pressed', q === b); after?.(); snd.play.tap(); }; r.lastChild.append(b); } box.append(r); };
    d.classList.add('wide'); d.append(box = el('div', 'pair'));
    row('Steuerung', 'control', [['neigen', 'Neigen'], ['knoepfe', 'Knöpfe']], askForMotion); row('Geräusche', 'sound', [[true, 'An'], [false, 'Aus']]);
    row('Neigung', 'tilt', [['sanft', 'Sanft'], ['normal', 'Normal'], ['stark', 'Stark']]); row('Motor', 'motor', [[true, 'An'], [false, 'Aus']]);
    row('Gegner', 'ghost', [['beste', 'Beste'], ['sterne', 'Ziel'], ['aus', 'Aus']]); row('Musik', 'music', [['klassik', 'Klassik'], ['modern', 'Modern'], ['aus', 'Aus']], () => snd.playSong());
    if (screenNow === 'home') { const n = el('p', 'note'); n.textContent = cloudLine(cloudNow()); n.style.marginTop = '8px'; d.append(n); foot(d, ['Bilder und Musik', () => credits(again)], ['Spielstand kopieren', copyGame], ['Spielstand einfügen', pasteGame]); }
    else if (!back) foot(d, ['Hauptmenü', toMenu]); // from the pause the way to the main menu is one step back, where it always is
  }, back);
}
function credits(back) { // who made what hangs and plays here
  ask('Bilder und Musik', d => { d.classList.add('wide');
    const box = el('div', 'credits'); GALLERY.forEach((g, i) => { const a = el('a', '', `<img class="framed" src="${smallOf(i)}" alt="" loading="lazy"><b></b><span></span>`); a.href = g.link; a.target = '_blank'; a.rel = 'noopener'; a.children[1].textContent = `${g.title}, ${g.year}`; a.children[2].textContent = `${g.artist}. ${g.from}`; box.append(a); });
    const n = el('p', 'note'); n.style.marginBottom = '8px'; n.textContent = 'Alles hier ist gemeinfrei. Der goldene Rahmen hängt im Metropolitan Museum of Art. Klassik: „Bilder einer Ausstellung“ von Modest Mussorgski (Skidmore College Orchestra), dazu die Ouvertüre zu „Figaros Hochzeit“ und die Sinfonie Nr. 40 von Wolfgang Amadeus Mozart (Czech National Symphony Orchestra) und das Air von Johann Sebastian Bach (USAF Strings). Modern: Alexander Nakarada, statusq, MintoDog, vitalezzz. Motor: Ziph.'; d.append(n, box);
  }, back);
}
const copyOut = async (text, title, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { ask(title, d => { const i = el('input'); i.value = text; i.readOnly = true; i.id = 'copy-text'; d.append(i); i.select(); foot(d, ['Fertig', null, true]); }); } };
// best times, stars, vehicles and own tracks; recorded rides would make the text far too long
const copyGame = () => copyOut('LOOPING1' + JSON.stringify({ ...store, trip: null, waits: Object.fromEntries(Object.entries(store.waits).map(([k, r]) => [k, { ...r, run: '' }])), best: Object.fromEntries(Object.entries(store.best).map(([k, b]) => [k, { t: b.t, s: b.s, bike: b.bike, v: b.v }])) }), 'Spielstand', 'Spielstand kopiert, ohne aufgezeichnete Fahrten');
// adds to what is there: better times win, own tracks stay
function takeGame(text) {
  let g; try { g = JSON.parse(text.trim().replace(/^LOOPING1/, '')); if (!g.best || !Array.isArray(g.maps)) throw 0; } catch { toast('Das ist kein Spielstand'); return; }
  const lines = Object.entries(g.best).map(([k, b]) => [b?.bike, k, b, true]); for (const [bike, own] of Object.entries(g.rides || {})) for (const [k, b] of Object.entries(own || {})) lines.push([bike, k, b]);
  for (const [bike, k, b, all] of lines) { // times ridden on a track that has changed since count no more, stars do
    if (!(b?.t >= 0) || !BIKES.some(q => q.id === bike)) continue; const l = LEVELS.find(q => q.id === k), t = b.t > 0 && b.v === l?.rev ? b.t : 0, s = Math.min(3, Math.max(0, b.s | 0)), o = store.best[k], mine = bestOf(bike, k);
    store.best[k] = t && (!o?.t || t < o.t) ? { t, s: Math.max(s, o?.s || 0), bike, v: l?.rev } : o ? { ...o, s: Math.max(s, o.s) } : { t, s, bike, v: l?.rev };
    if (all && (!s || g.rides?.[bike]?.[k])) continue; const now = all ? starsOnce(bike, k, t, s) : s; (store.rides[bike] ||= {})[k] = { t: t && (!mine?.t || t < mine.t) ? t : mine?.t || 0, s: Math.max(now, mine?.s || 0), v: l?.rev };
  }
  for (const m of g.maps) if (goodMap(m) && !store.maps.some(q => q.id === m.id)) store.maps.push({ id: String(m.id), name: String(m.name).slice(0, 18), world: m.world, pieces: m.pieces, par: m.par, auto: m.auto === true });
  for (const [k, q] of Object.entries(g.design || {})) if (!store.design[k] && goodDesign(q, k)) store.design[k] = q;
  for (const [k, n] of Object.entries(g.found || {})) if (goodFind(n, k)) store.found[k] = Math.max(store.found[k] || 0, Math.floor(n));
  for (const [k, own] of Object.entries(g.cups || {})) if (BIKES.some(b => b.id === k)) for (const [w, c] of Object.entries(own || {})) { const o = store.cups[k]?.[w]; if (goodCup(c, w) && (!o || c.p < o.p || c.p === o.p && c.t < o.t)) (store.cups[k] ||= {})[w] = { p: c.p, t: c.t }; }
  if (g.far > store.far && g.far < 1e6) store.far = Math.floor(g.far);
  for (const [k, m] of Object.entries(g.fars || (g.far > 0 && BIKES.some(b => b.id === g.bike) ? { [g.bike]: g.far } : {}))) if (BIKES.some(b => b.id === k) && m > (store.fars[k] || 0) && m < 1e6) store.fars[k] = Math.floor(m);
  for (const k of ['top', 'total']) for (const n in store[k]) if (g[k]?.[n] > store[k][n] && g[k][n] < 1e9) store[k][n] = +g[k][n];
  save(); drawHome(); toast('Spielstand übernommen');
}
// the file Klarheit put into Nextcloud
function loadGame() { const i = el('input'); i.type = 'file'; i.accept = 'application/json,.json,text/plain,.txt'; i.onchange = async () => { if (i.files[0]) takeGame(await i.files[0].text()); }; i.click(); }
function pasteGame() {
  ask('Spielstand einfügen', d => { const i = el('input'); i.id = 'paste-game'; i.autocomplete = 'off'; i.placeholder = 'LOOPING1'; d.append(i); const n = el('p'); n.style.marginTop = '8px'; n.textContent = 'Bessere Zeiten und eigene Strecken bleiben erhalten.'; d.append(n);
    foot(d, ['Abbrechen'], ['Datei laden', loadGame], ['Einfügen', () => takeGame(i.value), true]); });
}

// ---------- wiring ----------
// while riding the other thumb is on the gas, and then browsers make no click of a tap: these answer to the touch itself
const quick = (b, fn) => { b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); b.addEventListener('click', e => { if (!e.detail) fn(); }); };
$('go').onclick = () => start(trackDef(nextTrack()));
$('to-endless').onclick = () => { if (!waiting) return; snd.play.tap(); const { def } = waiting; waiting = null; start(def); };
$('to-tracks').onclick = () => { snd.play.tap(); openTracks(); };
$('total').onclick = () => { snd.play.tap(); progress(); };
$('to-garage').onclick = () => { snd.play.tap(); openGarage(); }; $('with').onclick = () => { snd.play.tap(); openGarage({ world }); };
$('to-editor').onclick = () => { snd.play.tap(); if (store.maps.length) openTracks(OWN); else openEditor(); };
for (const b of document.querySelectorAll('.gear')) b.onclick = () => { snd.play.tap(); settings(); };
$('cloud').onclick = () => { snd.play.tap(); settings(); };
for (const b of document.querySelectorAll('.back')) b.onclick = () => { snd.play.tap(); stepBack(); };
quick($('pause'), () => { snd.play.tap(); pause(); }); $('leave').onclick = () => race.def.cup && race.def.cup.mine.length === tracksOf(race.def.cup.world).length ? toMenu() : leave(); quick($('again'), () => restart(true));
$('retry').onclick = () => { snd.play.tap(); if (race.def.cup) begin(cupDef(race.def.cup.world)); else if (race.def.track.endless) begin(rematch(race.def.track)); else { show('play'); restart(true); } };
$('next').onclick = () => { const d = race.def; snd.play.tap(); if (d.cup) { if (d.cup.mine.length < tracksOf(d.cup.world).length) begin(cupDef(d.cup.world, d.cup)); else leave(); } else if (d.track.endless) begin(endlessDef()); else if (d.map) leave(); else if (d.index + 1 < LEVELS.length) begin(trackDef(d.index + 1)); else leave(); };
// a phone allows sound only once the finger is lifted, a mouse at once
for (const t of ['pointerdown', 'pointerup', 'click']) addEventListener(t, () => { snd.wake(); if (screenNow === 'home') snd.playSong(); }, { capture: true });
addEventListener('keydown', e => { snd.wake(); if ($('dialog').open && !input.turned) return; if (e.code === 'Escape') { e.preventDefault(); stepBack(); return; } if ($('dialog').open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (screenNow === 'play') { if (e.code === 'KeyR' && !race.def.track.endless) restart(true); if (e.code === 'KeyP') { e.preventDefault(); pause(); } } else if (screenNow === 'result' && e.code === 'Enter') { e.preventDefault(); $('next').click(); } });
const stepBack = () => { if ($('dialog').open) goBack(); else if (screenNow === 'play') pause(); else if (screenNow === 'result') leave(); else if (screenNow === 'garage' && room.from) openTracks(room.from.world); else if (screenNow === 'editor') { keep(); openTracks(OWN); } else if (screenNow !== 'home') show('home'); };
if (!window.claude) { history.replaceState(0, ''); history.pushState(1, ''); addEventListener('popstate', () => { if (screenNow === 'home' && !$('dialog').open) { history.back(); return; } stepBack(); history.pushState(1, ''); }); }
navigator.storage?.persist?.().catch(() => {});
listen(canvas, shareX);
document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); if (screenNow === 'play' && race?.sim.state === 'run' && !$('dialog').open) pause(); } });

let last = performance.now(), wasTilt = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  if (screenNow === 'play' || screenNow === 'result') { if (race) ride(dt); }
  else if (screenNow === 'home' && $('dialog').open) { if (view.blank) demo.frame(0); }
  else if (screenNow === 'garage') garageFrame(dt); else if (screenNow === 'editor') editorFrame(dt); else if (screenNow === 'home') demo.frame(dt);
  if (usesTilt() !== wasTilt) { wasTilt = usesTilt(); drawPad(); if (!wasTilt && input.silent && store.control === 'neigen') toast(input.silent); if (screenNow === 'play' && race?.sim.state === 'ready') $('hint').textContent = hintText(); }
}
layout(); show('home'); requestAnimationFrame(frame);
document.fonts?.ready.then(() => { forget(); view.blank = true; });
if (!navigator.connection?.saveData) setTimeout(() => fetchRest([bikeById(store.bike), ...BIKES.filter(b => b.stars <= sum() && b.id !== store.bike)].filter(b => b.id !== 'flitzer').map(b => `geister/${b.id}.json`)), 8000); // so that everything is there without a network, too
setTimeout(() => snd.early(), 400);
if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
// the backup to the own Nextcloud, once the first picture is there
if (document.querySelector('link[rel=manifest]')) setTimeout(() => startCloud($('cloud')), 1500);
window.__looping = { get race() { return race; }, begin: i => begin(trackDef(i)), endless: (seed, x) => begin(endlessDef(seed, x)), input, store, view };
