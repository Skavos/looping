import { Sim, STEP, PACE } from './sim.js';
import { View } from './view.js';
import { fetchRest } from './studio.js';
import { GALLERY, smallOf } from './gallery.js';
import { drawBike, restPose, forget } from './bikeart.js';
import { BIKES, LEADS, bikeById, leadOf, powerOf } from './bikes.js';
import { LOOKS, lookOf } from './toys.js';
import { LEVELS, WORLDS, HANGING, PIECES, pieceName, trackOf, buildOwn, drawn, encode, decode, guessPar, gravityOf } from './levels.js';
import { Track } from './track.js';
import { Endless, EDITION } from './endless.js';
import { Concert } from './concert.js';
import { Bars } from './bars.js';
import { SCORE, TITLE, LENGTH } from './scores.js';
import { Trail, lead } from './trail.js';
import { Mate } from './mate.js';
import { RUNS } from './runs.js';
import { LEGS, TRIES, MOST as FULL, NAMES as RIVALS, TO, worth, draw, again as sameRace, over, free, choose, tried, count, soFar, plansOf, orderOf, table, placeIn, goodRace, newer, Rival, liftOf } from './cup.js';
import { store, save, look, unpack, loose, tight, at, RATE, goodMap, goodDesign, goodFind, renew, today, anew, later, opened } from './store.js';
import { goalsOf, golden, starsFor, bestOf, starsWith, sum, has, goldenOn, runOf, farOf, headStart, cameTo, enter, forgetRides, settle, fetchRival, rivalOf, starsOnce } from './records.js';
import { FINDS, RIFT } from './rare.js';
import { pictureOf } from './finds.js';
import { cloudLine, cloudNow, startCloud } from './cloud.js';
import { input, listen, read, release, usesTilt, watchTilt, askForMotion, pressed } from './input.js';
import * as snd from './sound.js';
import { slide } from './slide.js';
import { press } from './press.js';

const $ = id => document.getElementById(id), told = {}, say = (id, text) => { if (told[id] !== text) $(id).textContent = told[id] = text; }, // the clock is only touched when it changes
  stage = $('stage'), canvas = $('view');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const secs = t => (Math.floor(t * 100 + 1e-6) / 100).toFixed(2).replace('.', ',');
const line100 = (k, grow) => `<span class="bar-line${grow ? ' grow' : ''}"><i style="width:${(Math.min(1, Math.max(0, k)) * 100).toFixed(1)}%"></i></span>`;
const lasted = s => s < 3600 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} Min.` : `${Math.floor(s / 3600)} Std. ${Math.floor(s % 3600 / 60)} Min.`, kilometres = m => (m / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';
const metres = m => Math.floor(m).toLocaleString('de-DE') + ' m'; metres(1000); // the first call is slow, so not in a ride
const short = t => t.toFixed(1).replace('.', ',');
const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>';
const starsOf = n => n === 1 ? '1 Stern' : `${n} Sterne`;
const STAR = '<i class="star"></i>', stars = (n, gold) => Array.from({ length: 3 }, (_, i) => `<i class="star${i >= n ? ' off' : gold ? ' gold' : ''}"></i>`).join('');
const view = new View(canvas), OWN = WORLDS.length; // the card after the last world holds the own tracks
settle(); const CUP = -1; // the card before the first world: races
const hung = l => WORLDS.map(w => w.id).filter(id => Array.isArray(l) && l.includes(id)), finaleOf = c => WORLDS[LEVELS.find(l => l.id === c.legs[LEGS - 1].id).world].id; // the paintings with a plaque: there a race was won in its finale
store.cup = newer(store.cup); if (!goodRace(store.cup)) store.cup = null; { const q = store.cups; store.cups = { n: q.n > 0 ? q.n : 0, won: q.won > 0 ? q.won : 0, form: Array.isArray(q.form) ? q.form.filter(p => p >= 0 && p <= 1).slice(-5) : [], plates: hung(q.plates) }; if (!Array.isArray(q.plates) && store.cup && over(store.cup) && placeIn(table(store.cup)) === 1) store.cups.plates.push(finaleOf(store.cup)); } // form: the share of all points in the last races
const lastWorld = () => LEVELS[Math.min(store.last, LEVELS.length - 1)].world;
let W = 0, H = 0, screenNow = 'home';
const WALL = -1; // the wall of the museum instead of a painting

// ---------- layout: always landscape; a phone held upright gets the picture turned ----------
function layout() {
  const w = innerWidth, h = innerHeight, turned = matchMedia('(pointer: coarse)').matches && h > w;
  input.turned = turned; stage.classList.toggle('turned', turned);
  W = turned ? h : w; H = turned ? w : h;
  stage.style.width = turned ? W + 'px' : ''; stage.style.height = turned ? H + 'px' : '';
  view.size(W, H, dots(2)); view.show(dots(sharp)); if (screenNow === 'home') inFrame();
}
// a phone that cannot keep up, two seconds in a row, gets a slightly coarser picture; the ready-made ones stay, so this costs nothing even in the middle of a ride
let sharp = 2, heavy = 0, ridden = 0; const pace = [], dots = most => Math.min(devicePixelRatio || 1, most);
function ease(dt) {
  ridden += dt; pace.push(dt); if (ridden < 1.1 || pace.length < 24) return; const at = k => pace[Math.floor(pace.length * k)]; pace.sort((a, b) => a - b); const slow = at(0.5) > 0.0195, uneven = at(0.8) > at(0.1) * 1.7; pace.length = ridden = 0; heavy = slow || uneven ? heavy + 1 : 0;
  if (heavy > 1 && slow && sharp <= 1.2 && race?.mate) { heavy = 0; race.mate = null; race.gap = null; race.alone = true; lives(); } // the last thing to go: the ride itself has to be smooth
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
const open = i => i % 5 === 0 || !!store.best[LEVELS[i].id] || !!store.best[LEVELS[i - 1].id];

const drawPad = () => { const p = $('pad'); p.classList.toggle('on', screenNow === 'play'); p.classList.toggle('tilt', usesTilt()); };
const hintText = () => usesTilt() ? 'Rechts halten: Gas. Links halten: Bremse. Neigen dreht das Motorrad.' : matchMedia('(pointer: coarse)').matches ? 'Halte Gas. Links lehnst du dich nach hinten oder vorn.' : 'Pfeil hoch: Gas. Links und rechts: lehnen.';
const HANG = $('room').firstElementChild, LAMP = HANG.firstElementChild;
const inFrame = () => { const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = HANG; view.win = { x, y, w, h }; }; // on the start page the ride is seen in the frame only
function into(from) { // a ride begins: the frame one has been looking at comes nearer until one is inside
  const r = $('room'), c = from === 'tracks' && $('cards').children[world]; r.classList.remove('enter'); if (from !== 'home' && from !== 'result' && !c) return;
  if (c) { const b = $('cards'), w = c.offsetWidth; r.style.cssText = `--w:${w}px;--x:${c.offsetLeft - b.scrollLeft}px;--y:${c.offsetTop}px`; } else r.style.cssText = ''; void r.offsetWidth; r.classList.add('enter');
}
function show(name) {
  if (name !== screenNow) $('toast').classList.remove('on', 'act'); // a message belongs to its page
  if (name === 'play' && screenNow !== 'play') into(screenNow); view.win = null; if (name === 'home') { $('room').className = $('room').style.cssText = ''; }
  screenNow = document.body.dataset.screen = name; release(); $('hint').textContent = '';
  if (name !== 'play') snd.stopEngine(); $('result').classList.remove('table'); $('photo').classList.remove('won');
  drawPad();
  if (name === 'home') { inFrame(); drawHome(); demo.start(); snd.playSong('halle'); }
}

// ---------- start screen: a recorded ride through the worlds ----------
const poseOf = (q, spec) => { const [x, y, a] = q, c = Math.cos(a), s = Math.sin(a), w = d => ({ x: x + c * d - s * spec.ay, y: y + s * d + c * spec.ay, a: -x / spec.r }); return { x, y, a, rear: w(-spec.ax), front: w(spec.ax) }; };
const demo = {
  i: 0, t: 0, warm: 150, run: null, list: [1, 5, 12, 17, 21, 26, 33, 39, 43, 47, 52, 59, 60, 65, 72, 78, 81, 86, 90, 95, 100, 105, 110, 116, 120, 128],
  start() { this.i = this.list[lastWorld()]; this.load(); },
  load() { this.world = LEVELS[this.i].world; this.run = loose(RUNS[LEVELS[this.i].id][1]); this.t = 0; view.load(trackOf(this.i), this.world); this.snap = true; LAMP.classList.remove('out'); ahead(); },
  frame(dt) {
    if (this.warm > 0) { this.sim ||= new Sim(trackOf(this.i), BIKES[0]); this.sim.state = 'run'; for (let k = 0; k < 2; k++) this.sim.step({ gas: 1, brake: 0, lean: 0 }); if (!--this.warm) this.sim = null; } // the physics runs in unseen once, or the first real ride would begin with a jolt
    this.t += dt; const end = this.run.length / RATE, on = Math.min(this.t, end - 0.02); if (this.t > end - 0.1) view.ready = true; // arrived: the painting is finished and hangs there for a moment, then the lamp goes out
    if (this.t > end + 2.2) LAMP.classList.add('out'); if (this.t > end + 2.9) { this.i = this.list[(this.world + 1) % OWN]; this.load(); if (screenNow === 'home') snd.playSong(); return; }
    const q = at(this.run, on), p = at(this.run, Math.min(on + 0.1, end - 0.02)), vx = (p[0] - q[0]) * 10, vy = (p[1] - q[1]) * 10;
    view.follow(q[0], q[1], vx, vy, dt, this.snap); this.snap = false;
    view.draw({ bikes: [{ pose: poseOf(q, bikeById(store.bike)), look: look() }] }, dt);
  },
};
let waiting = null; // the endless ride behind the button, made ahead
const ahead = () => { if (screenNow === 'home') view.prepare(LEVELS[nextTrack()].world, ...waiting ? [waiting.def.world] : [], (LEVELS[demo.i].world + 1) % OWN); }; // paint what one tap could open
function drawHome() {
  $('total').innerHTML = `${STAR}${sum()}`; $('total').setAttribute('aria-label', `Fortschritt: ${starsOf(sum())}`);
  const wait = store.waits[store.bike], far = farOf(store.bike); fetchRival(store.bike);
  $('far').textContent = wait ? `Weiter ab ${metres(wait.far)}` : far ? `Bestweite ${metres(far)}` : store.far ? `Noch nie mit ${classed(store.bike)}` : 'Immer neu';
  $('ridden').textContent = `${LEVELS.filter(l => store.best[l.id]).length} von ${LEVELS.length}`; $('mine').textContent = bikeById(store.bike).name;
  const i = nextTrack(); $('go-where').textContent = LEVELS[i].name; $('go').setAttribute('aria-label', `Fahren, ${WORLDS[LEVELS[i].world].name}, ${LEVELS[i].name}`);
  if (!waiting?.def || waiting.ride !== wait || !wait && (waiting.def.track.ghost !== ghostly() || waiting.def.track.pace !== bikeById(store.bike).top || waiting.def.track.head !== headStart(store.bike))) waiting = { ride: wait, def: wait ? goOn(wait) : endlessDef() };
}
const LINE = HANGING.flatMap(w => LEVELS.flatMap((l, i) => l.world === w ? [i] : [])); // all tracks as they hang on the wall
const nextTrack = () => { const n = LINE.length, l = LINE.indexOf(Math.min(store.last, n - 1)), after = open => { for (let k = l; k < l + n; k++) if (open(LEVELS[LINE[k % n]].id)) return k % n; return -1; }, fresh = after(id => !store.best[id]), short = fresh < 0 ? after(id => (bestOf(store.bike, id)?.s || 0) < 3) : -1; return LINE[fresh >= 0 ? fresh : short < 0 ? l : short]; }; // whoever knows them all goes on where this vehicle still lacks a star

// ---------- riding ----------
let race = null;
function begin(def) { // def: { track, world, id, name, par, index?, map?, from }
  const whole = screenNow === 'pick' && view.far; view.prepare(); tally(); race = { def, lives: 3, far: 0, flips: 0, worlds: 1, time: 0, jump: 0, took: 0, before: farOf(store.bike), ...def.ride }; if (def.track.endless) { race.trail = new Trail(def.ride?.run); race.rival = rivalOn(def.track); race.lead = null; } race.goal = goalAfter(race.far); race.popped = 0; $('play').classList.toggle('endless', !!def.track.endless); $('play').classList.toggle('song', !!def.piece); $('pad').hidden = !!def.show; view.load(def.track, def.world); show('play'); $('again').hidden = false; restart(true); view.survey(); if (whole && view.far) view.far = { ...whole, t: 0, hold: 0.2 }; /* seen already while choosing */ 
  if (def.piece) snd.solo(def.piece); else snd.playSong(WORLDS[def.world].id); label(); if (def.track.endless) snd.nextSong(WORLDS[def.track.ahead(Math.max(def.track.start.x, 1))]?.id);
  if (def.index != null && !def.cup) { store.last = def.index; save(); }
}
// what was ridden counts once an attempt is over, whichever way it ends
function tally() {
  const q = race?.sim, t = store.total; if (!q || q.counted || q.time < 0.2) return; q.counted = true;
  t.m += Math.max(0, (race.def.track.endless ? q.far : race.now.bike.x) - race.def.track.start.x); t.s += q.time; t.flips += q.flips; race.time += q.time; race.flips += q.flips; race.jump = Math.max(race.jump, q.jump);
}
const goalAfter = m => m < 250 ? 250 : m < 500 ? 500 : (Math.floor(m / 1000) + 1) * 1000;
const songDef = world => { const piece = SCORE[WORLDS[world].id]; return { track: new Concert(piece, world, bikeById(store.bike)), world, id: 'musik', name: 'Zur Musik', piece }; }; // a new track every time, drawn while the piece plays
const showDef = world => { const piece = SCORE[WORLDS[world].id]; return { track: new Bars(piece, world, bikeById(store.bike)), world, id: 'leisten', name: 'Zur Musik', piece, show: true }; }; // the same music, but over golden bars and nobody steers
const afresh = () => race.def.cup ? race.def.cup.now?.used < TRIES - 1 && restart(true) : race.def.show ? begin(showDef(race.def.world)) : race.def.piece ? begin(songDef(race.def.world)) : restart(true);
const trackDef = i => { const l = LEVELS[i]; return { track: trackOf(i), world: l.world, id: l.id, name: l.name, index: i }; };
// a race: five tracks, on each a choice of two vehicles and three tries, see cup.js. It waits after every try, also when the game is closed
const cupDef = (cup = store.cup) => ({ ...trackDef(legAt(cup)), cup, bike: cup.now.bike }), legAt = cup => LEVELS.findIndex(l => l.id === cup.legs[cup.mine.length].id);
const newRace = () => { const old = store.cup; store.cup = draw(Math.floor(Math.random() * 1e9), LEVELS.map((_, i) => i).filter(open), BIKES.filter(has).map(b => b.id), old, store.cups.form, store.cups.plates); save(); openPick(); };
const oldRace = () => { store.cup = sameRace(store.cup); save(); openPick(); };
const rideOn = () => store.cup.now ? start(cupDef()) : openPick();
function field(d) { // all three ride along, and also the own best try so far, or on the same race once more the last one
  const { cup } = d, n = race.leg = cup.mine.length, r = rivalOf(d.bike, d.id), was = cup.now.run || cup.was?.runs[n], run = was && loose(was), by = cup.now.run ? d.bike : cup.was?.rode[n]; // without a network the ride may not be here yet, then he still has his time
  race.field = plansOf(cup, n, d.bike).map((q, who) => ({ who, to: TO[who], t: q[1] ? Infinity : q[0], ends: q[1] ? q[0] * q[1] : Infinity, ride: r && new Rival(r.run, r.t, q) })); race.was = run?.length ? { run, spec: bikeById(by), look: pale(by) } : null; race.paper = pale(d.bike); view.ghost(race.paper); if (race.was) view.ghost(race.was.look);
}
function others(clock) { // where they are now, as far as one wants to see them
  if (store.ghost === 'aus') return []; const lift = liftOf(race.def.bike), all = race.field.filter(f => f.ride).map(f => [f.ride.run, f.ride.at(clock), lift, race.spec, race.paper]), { was } = race; if (was) all.push([was.run, clock * RATE < was.run.length ? clock : null, 0, was.spec, was.look]);
  return all.filter(q => q[1] !== null).map(([run, t, up, spec, look]) => { const q = at(run, t); return { pose: poseOf([q[0] - Math.sin(q[2]) * up, q[1] + Math.cos(q[2]) * up, q[2]], spec), look, alpha: 0.7, ghost: true }; });
}
function order() { // who is ahead right now, measured where I am: how much earlier or later the others came by here. Whoever has fallen is behind
  const { x, y } = race.now.bike, mine = race.sim.time; let next = null, last = null, place = 1;
  for (const f of race.field) { if (mine > f.ends && !f.fell) { f.fell = true; pop(`${RIVALS[f.who]} gestürzt`); } const gap = mine - (f.ride ? Math.min(f.t, f.ride.passed(x, y)) : f.t); if (gap > 0) { place++; if (!next || gap < next.gap) next = { gap, to: f.to }; } else if (gap > -Infinity && (!last || gap > last.gap)) last = { gap, to: f.to }; }
  say('aim', `Platz ${place}${next ? `   ${short(Math.max(0.1, next.gap))} s hinter ${next.to}` : last ? `   ${short(Math.max(0.1, -last.gap))} s vor ${last.to}` : ''}`);
}
// before each track: the whole of it in its painting, and below it the two vehicles
function openPick() {
  const cup = store.cup, n = cup.mine.length, i = legAt(cup), l = LEVELS[i], box = $('offer'); view.load(trackOf(i), l.world); show('pick'); view.survey(true); still = 0; snd.playSong(WORLDS[l.world].id);
  $('leg').textContent = n === LEGS - 1 ? 'Finale, doppelte Punkte' : `Strecke ${n + 1} von ${LEGS}`; $('where').textContent = l.name; $('stand').innerHTML = n ? table(cup).map(q => `<span class="${q.who === null ? 'me' : ''}">${q.who === null ? 'Du' : RIVALS[q.who]} <b>${q.p}</b></span>`).join('') : ''; box.replaceChildren();
  for (const id of cup.legs[n].bikes) { fetchRival(id);
    const q = bikeById(id), ok = free(cup, id), b = el('button', 'plate', '<canvas width="240" height="150"></canvas><b></b><span></span>'), c = b.firstElementChild.getContext('2d'), k = small(q, 74, 142); c.setTransform(k, 0, 0, -k, 120, 145); drawBike(c, restPose(id), { ...look(id), res: k });
    b.children[1].textContent = q.name; b.children[2].textContent = ok ? q.note : 'In diesem Rennen schon gefahren'; b.disabled = !ok; b.onclick = () => { snd.wake(); snd.play.tap(); choose(cup, id); save(); start(cupDef()); }; box.append(b);
  }
}
const ghostly = () => !!bikeById(store.bike).ghost;
const rematch = (t = store.trip) => endlessDef(t.seed, 0, t.ghost, t.pace, t.head, t.turns); // the same track from its beginning
const endlessDef = (seed, x, ghost = ghostly(), pace = bikeById(store.bike).top, head = headStart(store.bike), turns = null) => { const track = new Endless(seed, 0, x, ghost, pace, head, turns); return { track, world: track.first, id: 'endlos', name: 'Endlos' }; };
const goOn = wait => { const { seed, x, ghost = false, pace = 15, head = 0, turns, ...ride } = wait, def = endlessDef(seed, x, ghost, pace, head, turns); if (ride.ed !== EDITION) { ride.run = ''; ride.worlds = 1; } for (const h of def.track.hearts) if (h.x <= ride.took) h.got = true; return { ...def, ride }; }; // the ride that waits
const mapDef = (m, from) => ({ track: buildOwn(m.pieces, m.world), world: m.world, id: 'map-' + m.id, name: m.name, par: [m.par, Math.round(m.par * 12.5) / 10], map: m, from });
const pale = id => ({ bike: id, design: 'gegner' }); // whoever rides ahead is made of plain paper, so that nobody takes it for himself
const rivalOn = t => { const g = store.trip; return g && g.ed === EDITION && g.seed === t.seed && !!g.ghost === t.ghost && g.pace === t.pace && (g.head || 0) === t.head ? { run: unpack(g.run), spec: bikeById(g.bike), look: pale(g.bike), far: g.far, k: 1 } : null; };
const nextGoal = (def, b) => b?.s > 2 && def.par[2] ? def.par[2] : def.par[0];
function ghostFor(def) {
  if (store.ghost === 'aus' || def.piece) return null;
  if (def.track.endless) return race.rival || (race.trail.lost?.length ? { run: race.trail.lost, spec: race.spec, look: pale(race.spec.id), k: 1 } : null); // on a new track the last try, on a known one the best ride so far
  const id = race.spec.id, best = runOf(id, def.id), own = best && { run: best.run, spec: bikeById(best.bike), look: pale(best.bike), k: 1 }; if (own && store.ghost === 'beste') return own; // the own best with 100 PS, or with 300
  const r = def.map ? null : rivalOf(id, def.id); return r ? { run: r.run, spec: bikeById(r.bike), look: pale(r.bike), k: r.t / nextGoal(def, bestOf(id, def.id)) } : def.map ? own : null; // rides exactly the time for three stars, and once they are there the master time
}
const meet = g => { race.ghost = g; if (g) view.ghost(g.look); };
function company(d, spec, far) { // on a new endless track one of the three from the races rides along, from wherever one begins
  race.gap = null; if (!d.track.endless || race.rival || race.alone || store.ghost === 'aus') { race.mate = null; return; }
  if (race.mate) race.mate.again(d.track.here, far); else { race.mate = new Mate(d.track, spec, Math.floor(Math.random() * 1e9), store.form); race.paper = pale(spec.id); view.ghost(race.paper); } race.him = [race.mate.pose, race.mate.pose];
}
function restart(snap = true) {
  tally(); pace.length = ridden = 0; view.far = null;
  view.anew(); const d = race.def, spec = bikeById(d.bike || store.bike), came = race.sim?.far || 0, gave = d.cup?.now && race.begun; if (gave) { tried(d.cup); save(); } race.next = race.retry = null; if (d.cup) race.begun = false; if (d.show) { stand(d.track, spec); return; } const sim = new Sim(d.track, spec), rec = [];
  for (let i = 0; i < 40; i++) sim.step({ gas: 0, brake: 0, lean: 0 });
  const mine = bestOf(spec.id, d.id); if (!d.track.endless && !d.map && !d.piece) d.par = goalsOf(spec.id, d.id);
  Object.assign(race, { sim, spec, look: look(spec.id), left: 0, rec, over: 0, back: false, halt: false, scene: null, best: mine?.t, prev: null });
  race.now = grab(sim); race.prev = race.now; race.snap = snap; view.warm(race.look); if (d.track.endless) race.trail.begin(); company(d, spec, came); race.at = d.track.here; meet(d.cup ? null : ghostFor(d)); race.field = null; if (d.cup) { field(d); if (!race.field[0].ride) fetchRival(spec.id).then(() => { if (race.sim === sim && sim.state === 'ready') field(d); }); } else if (!race.ghost && !d.track.endless && !d.piece) fetchRival(spec.id).then(() => { if (race.sim === sim && sim.state === 'ready') meet(ghostFor(d)); }); /* just chosen, its rides are still on the way */ view.bits = []; input.lean = 0;
  if (d.track.endless) { say('time', metres(race.far)); lives(); $('hint').textContent = !store.seen.includes('gas') ? hintText() : !store.seen.includes(lifeNews(spec)) ? spec.ghost ? 'Drei Leben. Als Geist bekommst du nur durch Herzen eins dazu.' : 'Drei Leben. Nach jedem Kilometer kommt eins zurück.' : special(spec) ? spec.note : ''; snd.startEngine(spec.id); return; }
  if (d.piece) { heard(); $('aim').textContent = `von ${lasted(LENGTH[d.piece])}`; $('hint').textContent = !store.seen.includes('gas') ? hintText() : race.falls || race.begun ? '' : 'Die Musik beginnt mit dem Gas'; snd.startEngine(spec.id); return; }
  if (d.cup) { const { used, t } = d.cup.now; delete told.aim; say('time', '0,00'); say('aim', `Versuch ${used + 1} von ${TRIES}${t ? `   Beste ${secs(t)}` : ''}`); $('again').hidden = used >= TRIES - 1; $('hint').textContent = !store.seen.includes('gas') ? hintText() : !used && special(spec) ? spec.note : ''; if (used) pop(used < TRIES - 1 ? `Versuch ${used + 1}` : 'Letzter Versuch'); snd.startEngine(spec.id); return; }
  delete told.aim; say('time', '0,00'); $('aim').textContent = [d.par && ((mine?.s || 0) < 3 ? `Ziel ${short(d.par[0])}` : d.par[2] && !golden(mine, d.par) && `Meister ${short(d.par[2])}`), race.best && `Beste ${secs(race.best)}`].filter(Boolean).join('   ');
  $('hint').textContent = !store.seen.includes('gas') ? hintText() : special(spec) ? spec.note : ''; // what a vehicle can do, once
  snd.startEngine(spec.id);
}
const lives = () => { $('aim').innerHTML = Array.from({ length: Math.max(3, race.lives) }, (_, i) => `<i class="life${i < race.lives ? '' : ' off'}"></i>`).join('') + (race.lead != null ? `  ${Math.abs(race.lead) < 0.05 ? 'gleichauf' : `${Math.abs(race.lead).toFixed(1).replace('.', ',')} s ${race.lead < 0 ? 'zurück' : 'vorn'}`}` : race.gap != null ? `  ${race.gap ? `${metres(Math.abs(race.gap))} ${race.gap < 0 ? 'hinter' : 'vor'}` : 'Gleichauf mit'} ${TO[race.mate.who]}` : race.before ? `  Beste ${metres(race.before)}` : ''); };
const lifeNews = s => s.ghost ? 'endlos-geist' : 'endlos-km'; // a ghost can only fall, so it gets no life back
const special = s => (s.hop || s.glide || s.thrust || s.magnet || s.cage || s.light || s.bounce || s.salto || s.wing || s.shot) && !store.seen.includes(s.id);
const body = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; };
const grab = s => ({ bike: body(s.bike), rear: body(s.rear), front: body(s.front), blocks: s.blocks.map(b => body(b.body)), saws: s.seesaws.map(b => body(b.body)), debris: (s.debris || []).map(d => body(d.body)) });
const mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, a: p.a + (q.a - p.a) * k });
const many = (p, q, k) => q.map((b, i) => p[i] ? mix(p[i], b, k) : b);

const crashing = s => s.state === 'crashed';
function ride(dt) {
  if (race.def.piece) listenTo(dt);
  if (race.halt) { // paused, or counting down after it
    if (race.halt !== true) { const n = Math.ceil(race.halt / 0.6); race.halt = Math.max(0, race.halt - dt); $('hint').textContent = race.halt ? n : ''; if (!race.halt) { race.back = false; if (!race.def.show) snd.startEngine(race.spec.id); } }
    if (race.scene && view.blank) view.draw(race.scene, 0); return; // nothing moves, so nothing is drawn: the menu has the phone to itself
  }
  if (race.def.show) { glide(dt); return; }
  const { sim, spec } = race, cmd = read(dt, spec), going = sim.state === 'run';
  if (sim.state === 'ready' && (cmd.gas || cmd.brake)) { sim.state = 'run'; view.hurry(); if (race.def.piece && !race.begun) { race.begun = true; snd.soloGo(0); } $('hint').textContent = ''; const news = !store.seen.includes('gas') ? 'gas' : race.def.track.endless && !store.seen.includes(lifeNews(spec)) ? lifeNews(spec) : special(spec) ? spec.id : ''; if (news) { store.seen.push(news); save(); } if (race.def.cup) race.begun = true; }
  race.left = Math.min(race.left + dt, 0.1);
  while (race.left >= STEP) {
    race.left -= STEP; race.prev = race.now; sim.step(cmd); race.now = grab(sim); if (sim.turns !== race.turns) { race.turns = sim.turns; race.prev.blocks = race.now.blocks; race.prev.saws = race.now.saws; } /* blocks came or went */
    if (sim.state === 'run') { const { x, y, a } = race.now.bike; if (race.def.track.endless) stretch([x, y, a]); else if (!race.def.piece && race.rec.length / RATE <= sim.time) race.rec.push([x, y, a]); }
    for (const e of sim.events) happen(e);
    if (race.mate) { const m = race.mate, left = m.step(race.now.bike.x, sim.far, sim.speed); race.him = [race.him[1], m.pose]; if (left && !crashing(sim)) pop(`${RIVALS[m.who]} abgehängt`); }
  }
  const k = race.left / STEP, p = race.prev, n = race.now, pose = { ...mix(p.bike, n.bike, k), rear: mix(p.rear, n.rear, k), front: mix(p.front, n.front, k), sunk: sim.sunk }, v = sim.bike.getLinearVelocity();
  const crashed = sim.state === 'crashed', bikes = [];
  if (race.ghost && !crashed && sim.state !== 'done') { const g = race.ghost, t = g === race.rival ? race.trail.time(sim.time) : sim.time * g.k; if (t * RATE < g.run.length) bikes.push({ pose: poseOf(at(g.run, t), g.spec), look: g.look, alpha: race.mate?.here ? 0.35 : 0.7, ghost: true }); } // beside a rival the own last try is paler, so that nobody mixes them up
  if (race.field && !crashed && sim.state !== 'done') bikes.push(...others(sim.time));
  if (race.mate?.here) { const [a, b] = race.him, near = Math.hypot(a.bike.x - b.bike.x, a.bike.y - b.bike.y) < 1; bikes.push({ pose: near ? { ...mix(a.bike, b.bike, k), rear: mix(a.rear, b.rear, k), front: mix(a.front, b.front, k) } : b, look: race.paper, alpha: 0.7, ghost: true }); }
  bikes.push({ pose, look: race.look, rider: !crashed, bow: spec.salto && !crashed && (sim.air > 0.1 || sim.glow > 0) ? Math.max(sim.spun, sim.glow > 0 ? 1 : 0) : null });
  const eye = crashed && n.debris.length ? n.debris[0] : pose;
  view.follow(eye.x, eye.y, crashed ? 0 : v.x * PACE, crashed ? 0 : v.y, dt, race.snap); race.snap = false;
  view.draw(race.scene = { bikes, blocks: many(p.blocks, n.blocks, k).map((b, i) => ({ ...b, s: sim.blocks[i].s, k: sim.blocks[i].k, round: sim.blocks[i].round })), seesaws: many(p.saws, n.saws, k).map((b, i) => ({ ...b, len: sim.seesaws[i].len })), debris: many(p.debris, n.debris, k).map((b, i) => ({ ...b, k: sim.debris[i].k, look: race.look })), flag: race.def.track.endless && race.before ? race.before + 3 : null }, dt);
  if (going && (sim.state !== 'run' || (race.shown = (race.shown || 0) + dt) > 0.045)) { race.shown = 0; if (race.def.track.endless) { further(); if (race.mate && (race.told = (race.told || 0) + 1) % 8 === 0) { const g = race.mate.here ? Math.round(sim.far - race.mate.far) : null; if (g !== race.gap) { race.gap = g; lives(); } } } else if (race.def.piece) heard(); else if (race.field) { say('time', secs(sim.time)); if ((race.told = (race.told || 0) + 1) % 6 === 0) order(); } else say('time', secs(sim.time)); }
  if (going) { ease(dt); if (race.def.track.endless) { turnBack(pose); if (race.halt === false) hearOut(pose.x, dt); } }
  snd.rev(Math.min(1, Math.abs(sim.rear.getAngularVelocity()) * spec.r / Math.max(18, spec.top * 1.12)), going ? cmd.gas : 0);
  watchTilt(); $('pad').classList.toggle('away', sim.state === 'run'); for (const i of $('pad').children) i.classList.toggle('down', pressed(i.dataset.z));
  if (crashed && screenNow === 'play') { race.over += dt; const tap = pressed('gas') || pressed('brake'); if (!tap) race.free = true; if (race.over > 1.4 || (race.over > 0.35 && race.free && tap)) { race.free = false; if (race.def.track.endless) again(); else if (race.def.cup && !race.begun) { race.def.cup.now?.t === 0 ? restart(true) : legSheet(0); } else { if (race.def.piece) { race.falls = (race.falls || 0) + 1; race.def.track.again(); } restart(true); } } }
  if (sim.state === 'done') { view.ready = true; race.over += dt; if (race.over > 0.75 && screenNow === 'play') race.def.piece ? applause() : finish(); }
  if ((race.glance = (race.glance || 0) + dt) > 0.4) { race.glance = 0; label(); }
}
// the ride over golden bars: one touch, then it goes by itself, every bar on its note
function stand(t, spec) {
  t.clock = -t.wait; Object.assign(race, { sim: { state: 'ready', time: 0, flips: 0, counted: true, speed: t.v0 }, spec, look: look(), over: 0, begun: false, held: false, halt: false, back: false, scene: null, now: { bike: t.pose(t.clock) } }); meet(null); view.warm(race.look); view.bits = [];
  heard(); $('aim').textContent = `von ${lasted(LENGTH[t.name])}`; $('hint').textContent = 'Einmal tippen, dann fährt es von selbst';
}
function glide(dt) {
  const { sim, def: { track: t } } = race, cmd = read(dt, race.spec), going = sim.state === 'run';
  if (sim.state === 'ready' && (cmd.gas || cmd.brake || pressed('back') || pressed('front'))) { sim.state = 'run'; $('hint').textContent = ''; } // wherever one touches it
  if (going) { sim.time += dt; t.clock += dt; if (!race.begun && t.clock >= 0) { race.begun = true; snd.soloGo(t.clock); } if (t.clock >= t.stop) { sim.state = 'done'; happen({ type: 'done' }); } }
  const pose = t.pose(t.clock); race.now = { bike: pose }; Object.assign(view.cam, t.camera(t.clock)); view.draw(race.scene = { bikes: [{ pose, look: race.look }], t: t.clock }, dt);
  if (going) { ease(dt); if ((race.shown = (race.shown || 0) + dt) > 0.045) { race.shown = 0; heard(); } }
  if (sim.state === 'done' && (race.over += dt) > 0.75 && screenNow === 'play') applause(); if ((race.glance = (race.glance || 0) + dt) > 0.4) { race.glance = 0; label(); }
}
// the ride to music: its clock is the piece as it is heard, and it goes on while one lies on the ground
function listenTo(dt) {
  const t = race.def.track; if (!race.begun) return; if (race.halt) { if (!race.held) { race.held = true; snd.soloHold(); } return; } if (race.held) { race.held = false; snd.soloGo(t.clock); }
  const now = snd.soloAt(), still = race.sim.state !== 'run'; if (now != null) t.hear(now, still); else if (still) t.clock += dt; if (still && race.sim.state !== 'done') heard(); // without sound it counts by itself
}
function heard() { const t = race.def.track, long = LENGTH[t.name], now = Math.max(0, Math.min(long, t.clock)); say('time', lasted(now).slice(0, -5)); const k = Math.round(now / long * 200) / 2 + '%'; if (k !== told.way) $('way').style.setProperty('--k', told.way = k); }
// The label beside the painting, as in a museum: what hangs here, and what is being played
function label() {
  const g = GALLERY[race.def.world], q = TITLE[race.def.piece || snd.nowPlaying()], text = [g.title, g.artist, q?.name, q?.by].join('|'); if (told.label === text) return; told.label = text;
  $('label').innerHTML = `<b>${g.title}</b><span>${g.artist}</span>${q ? `${NOTE}<b>${q.name}</b><span>${q.by}</span>` : ''}`;
}
function happen(e) {
  if (e.type === 'land') { snd.play.land(e.force); if (e.force > 2) buzz(12); }
  else if (e.type === 'knock') snd.play.knock();
  else if (e.type === 'shot') { view.smoke(e); snd.play.shot(); buzz(20); }
  else if (e.type === 'flip') { pop(race.sim.flips > 1 ? `Salto ${race.sim.flips}` : 'Salto'); snd.play.flip(race.sim.flips); }
  else if (e.type === 'crash') { snd.play.crash(); buzz(60); snd.stopEngine(); race.free = false; tally(); if (race.def.cup) { race.begun = false; if (!race.def.cup.now) return; tried(race.def.cup); settled(race.def.cup); save(); if (race.def.cup.now?.t !== 0) snapshot(); } if (race.def.track.endless) { further(); race.lives--; if (race.lives) race.trail.fall(); else race.trail.keep(); lives(); keepFar(); if (race.lives) pop(race.lives > 1 ? `Noch ${race.lives} Leben` : 'Letztes Leben'); else snapshot(); } }
  else if (e.type === 'gate') { view.enter(e.world, e.x); if (e.world !== race.def.world) race.worlds++; if (e.mode === 'riss') discover(RIFT, 'Der Riss'); else pop(e.mode === 'leicht' ? 'Weniger Schwerkraft' : e.same ? 'Volle Schwerkraft' : WORLDS[e.world].name); snd.play.star(1); snd.playSong(WORLDS[e.world].id); snd.nextSong(WORLDS[race.def.track.ahead(e.x)]?.id); buzz(25); race.def.world = e.world; keepFar(); }
  else if (e.type === 'heart') { const more = race.lives < MOST; if (more) race.lives++; race.took = race.sim.far + 2; lives(); keepFar(); pop(more ? 'Extraleben' : `Schon ${MOST} Leben`); snd.play.star(2); buzz(20); }
  else if (e.type === 'find') { discover(e.id, FINDS.find(f => f.id === e.id).name); snd.play.star(2); buzz(20); }
  else if (e.type === 'done') { race.kmh = Math.round(race.sim.speed * PACE * 3.6); view.confetti(race.def.track.end.x, race.def.track.end.y + 3); buzz(25); }
}
// the endless ride: three lives, metres instead of seconds
function turnBack(p) { // the first time the way forward leads backward it is said how
  if (store.seen.includes('rueckwaerts')) return; const on = race.def.track.ways.some(w => w.back !== undefined && p.x > w.x0 && p.x < w.x1 && p.y < w.top && p.y > w.back); if (on === !!race.back) return;
  race.back = on; $('hint').textContent = on ? 'Weiter geht es rückwärts: Bremse halten' : ''; if (!on) { store.seen.push('rueckwaerts'); save(); }
}
const MOST = 5; // lives, with the hearts from the hard roads
function stretch(q) { // the way behind grows stretch by stretch
  const t = race.def.track, w = race.trail; w.add(q, race.sim.time); if (race.at === t.here) return;
  const part = t.here.stage > race.at.stage, km = q => Math.floor(q.start.x / 1000), more = km(t.here) > km(race.at) && !race.spec.ghost && race.lives < 3; race.at = t.here; w.keep(); if (race.rival && store.ghost !== 'aus') { race.lead = lead(race.rival.run, q[0], w.time(race.sim.time)); lives(); }
  if (more) { race.lives++; lives(); if (!t.here.gate) { pop('Ein Leben zurück'); snd.play.star(1); } } if ((part || more) && !t.here.gate) keepFar(); // every kilometre brings one back. In front of a new painting its name is told instead, and it is saved there
}
function hearOut(x, dt) { // in Endlos a painting ends together with its piece of music
  race.quick = race.quick == null ? race.spec.top * 0.7 : race.quick + (Math.max(0, x - race.was) / dt - race.quick) * Math.min(1, dt / 12); race.was = x; if ((race.ear = (race.ear || 0) + dt) < 0.5) return; race.ear = 0;
  const t = race.def.track; t.hear(snd.songLeft(), race.quick); snd.playOut(t.wish || t.gates.some(q => q.x > x && q.world !== race.def.world));
}
function discover(id, name) { pop(store.found[id] ? name : `Entdeckt: ${name}`); store.found[id] = (store.found[id] || 0) + 1; save(); }
function further() {
  race.far = Math.max(race.far, race.sim.far - 3); const m = Math.floor(race.far); if (m !== told.m || told.far !== race.sim) { told.m = m; told.far = race.sim; say('time', metres(m)); }
  const from = race.goal <= 250 ? 0 : race.goal <= 1000 ? race.goal / 2 : race.goal - 1000; const k = Math.round(Math.min(1, Math.max(0, (race.far - from) / (race.goal - from))) * 200) / 2 + '%'; if (k !== told.way) $('way').style.setProperty('--k', told.way = k);
  if (race.far >= race.goal && performance.now() - race.popped > 900) { pop(race.goal < 1000 ? `${race.goal} m` : `${race.goal / 1000} km`); snd.play.star(2); buzz(25); race.goal = goalAfter(race.far); }
  if (race.before && !race.beaten && race.far > race.before) { race.beaten = true; pop('Neue Bestweite'); snd.play.record(); }
}
function keepFar() { // the best distance, and the ride itself: closing the game never loses it, only the last life ends it
  if (race.mate) store.form = race.mate.form;
  const t = race.def.track, { lives, far, flips, worlds, before, time, jump, took } = race; bike = race.spec.id, m = Math.floor(far); store.far = Math.max(store.far, m); if (m > (store.fars[bike] || 0)) store.fars[bike] = m; for (const k in store.waits) store.waits[k].run = ''; delete store.waits[bike]; if (lives && far > 1) store.waits[bike] = { seed: t.seed, ghost: t.ghost, pace: t.pace, head: t.head, turns: t.turns, x: t.here.start.x, lives, far, flips, worlds, before, time, jump, took, run: race.trail.text, ed: EDITION }; return save(); // the way behind, for the ghost, is kept for one ride only: it is long
}
function again() { if (!race.lives) return farthest(); race.def.track.again(); restart(true); }
const NAMES = [['time', 'Zeit', lasted], ['worlds', 'Welten', v => v], ['flips', 'Saltos', v => v], ['jump', 'Weitester Sprung', v => metres(v)]];
function keepTrip() { // the ride is over: it is the one to beat on this track, unless an earlier one came further
  const t = race.def.track, far = Math.floor(race.far), old = store.trip; if (far < 100 || !race.trail.text || race.rival && old.far >= far) return;
  store.trip = { seed: t.seed, ghost: t.ghost, pace: t.pace, head: t.head, turns: t.turns, bike: race.spec.id, far, run: race.trail.text, ed: EDITION };
}
function book() { const old = { ...store.top }; for (const [k] of NAMES) store.top[k] = Math.max(old[k], race[k]); return old; } // the ride is over: its records
function farthest() { // the result, in the same place as after a track
  const m = Math.floor(race.far), old = race.before, was = book(), rival = race.rival; keepTrip(); cameTo(race.spec.id, m); const kept = keepFar(), more = old && m > old;
  caption('Endlos'); $('won').innerHTML = ''; countUp($('final'), m); if (more) snd.play.record();
  $('mark').textContent = more ? `Bestweite, ${metres(m - old)} weiter` : rival && m > rival.far ? `${metres(m - rival.far)} weiter als dein Gegner` : race.mate?.beaten ? race.mate.beaten > 1 ? `${race.mate.beaten} Gegner abgehängt` : 'Einen Gegner abgehängt' : ''; $('next-aim').textContent = kept ? '' : 'Speichern geht in diesem Browser nicht.';
  $('reach').innerHTML = old && m < old ? line100(m / old, true) + `<span>Noch ${metres(old - m)} bis zur Bestweite</span>` : '';
  $('facts').innerHTML = NAMES.map(([k, name, text]) => { const best = old && race[k] > was[k] && text(race[k]) !== text(was[k]); return `<div class="${best ? 'new' : ''}"><dt>${name}${best ? ', Rekord' : ''}</dt><dd>${text(race[k])}</dd></div>`; }).join('');
  onward('Neue Strecke'); $('retry').textContent = 'Gleiche Strecke'; $('retry').hidden = $('leave').hidden = false; $('leave').textContent = 'Fertig'; stepAway();
}
function applause() { // the end of a ride to music: nothing is counted but the falls
  snapshot(); tally(); const { def, falls = 0 } = race, { show: byItself, track } = def, flips = byItself ? track.flips : race.flips, q = TITLE[def.piece]; save(); caption(q.name); $('won').innerHTML = ''; $('mark').textContent = ''; $('final').textContent = byItself ? `${track.beats} Töne` : falls ? falls > 1 ? `${falls} Stürze` : '1 Sturz' : 'Ohne Sturz'; if (!falls && !byItself) snd.play.record();
  $('next-aim').textContent = ''; $('reach').innerHTML = ''; $('facts').innerHTML = [['Länge', lasted(LENGTH[def.piece])], ['Strecke', metres(def.track.end.x - 3)], ...flips ? [['Saltos', flips]] : []].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  onward('Nochmal'); $('retry').hidden = !byItself; $('retry').textContent = 'Selbst fahren'; $('leave').hidden = false; $('leave').textContent = 'Strecken'; stepAway();
}
function countUp(e, m) { // the metres run up once
  if (calm()) { e.textContent = metres(m); return; } const r = race, t0 = performance.now();
  const go = () => { if (race !== r) return; const k = Math.min(1, (performance.now() - t0) / 900); e.textContent = metres(m * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); else e.textContent = metres(m); }; go();
}
const buzz = ms => { try { navigator.vibrate?.(ms); } catch { /* no motor */ } };
const restartAnim = e => { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };
const pop = text => { $('pop').textContent = text; restartAnim($('pop')); if (race) race.popped = performance.now(); };

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function snapshot() { // what is on the screen right now, for the frame on the wall: as large as the frame allows, so that stepping back from it is one movement
  const pc = $('photo').firstElementChild, S = canvas.height / view.cam.h, sill = race.def.track.grows ? 0 : Math.max(0, (view.cam.h / 2 - view.cam.y) * S), high = canvas.height - sill, sw = Math.min(canvas.width, high * 1.5), sh = sw / 1.5, x = (canvas.width - sw) / 2, y = (high - sh) / 2; // without what lies below the picture
  pc.getContext('2d').drawImage(canvas, x, y, sw, sh, 0, 0, pc.width, pc.height); race.cut = [x + sw / 2, y + sh / 2, sw].map(v => v / view.dpr); race.kmh ??= Math.round(race.sim.speed * PACE * 3.6);
}
function stepAway() { // from inside the picture back to the wall it hangs on
  show('result'); const f = $('photo'), { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = f, [a, b, c] = race.cut || [W / 2, H / 2, W]; if (calm()) return;
  f.animate([{ transform: `translate(${a - x - w / 2}px,${b - y - h / 2}px) scale(${c / w})` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,0,.15,1)' });
}
const onward = text => { $('next').textContent = text; };
const caption = (name, note = `${race.kmh} km/h`) => { const q = el('b'); q.textContent = name; $('strip').replaceChildren(q, `${new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}${note && `, ${note}`}`); };

// after a try in a race: the place it brings on this track, and what everybody has then. While there are tries left one may go on or try again
const points = p => p === 1 ? '1 Punkt' : `${p} Punkte`;
function settled(cup) { if (!over(cup) || race.booked) return; race.booked = true; const all = table(cup); store.cups.n++; if (placeIn(all) === 1) { store.cups.won++; const id = finaleOf(cup); race.plate = !store.cups.plates.includes(id); if (race.plate) store.cups.plates.push(id); } if (!cup.was) store.cups.form = [...store.cups.form, all.find(q => q.who === null).p / FULL].slice(-5); } // the race is over, however one got there
const goFurther = cup => { if (cup.now) { count(cup); settled(cup); save(); } over(cup) ? raceOver() : openPick(); };
function legDone() { // arrived
  snapshot(); tally(); const { def } = race, { cup } = def, t = Math.floor(race.sim.time * 100) / 100, had = sum(), old = enter(def.bike, def.id, t, starsFor(t, def.par), race.rec, LEVELS[def.index].rev); // a ride like any other, and counts as one
  race.begun = false; tried(cup, t, tight(race.rec)); settled(cup); race.got = BIKES.filter(b => b.stars > had && b.stars <= sum() && !store.open.includes(b.id)).map(b => b.name).join(' und '); legSheet(t, !old?.t || t < old.t);
}
function legSheet(t, record) { // t: the time of this try, 0 after a fall
  const { def, leg: n, got } = race, { cup } = def, c = soFar(cup), mine = c.mine[n], all = orderOf(c, n), k = all.findIndex(q => q.who === null), kept = save(), next = all[k ? k - 1 : 1], before = cup.was?.mine[n], left = cup.now ? TRIES - cup.now.used : 0; race.got = '';
  caption(def.name, t ? undefined : ''); $('won').innerHTML = ''; $('final').textContent = `Platz ${k + 1}`; $('mark').textContent = got ? `Neu in der Garage: ${got}` : `${points(worth(n, k))}${record ? ', neue Bestzeit' : ''}`;
  $('next-aim').textContent = !kept ? 'Speichern geht in diesem Browser nicht.' : !mine ? 'Dreimal gestürzt, keine Zeit' : !t ? `Gestürzt, es bleibt bei ${secs(mine)} s` : t > mine ? `${secs(t)} s, es bleibt bei ${secs(mine)} s` : before ? `${secs(t)} s, ${secs(Math.abs(t - before))} s ${t <= before ? 'schneller' : 'langsamer'} als zuvor` : next.t ? `${secs(t)} s, ${secs(Math.abs(t - next.t))} s ${k ? 'hinter' : 'vor'} ${TO[next.who]}` : `${secs(t)} s, die anderen sind gestürzt`;
  standings(table(c)); onward(n === LEGS - 1 ? 'Siegerehrung' : 'Weiter'); $('retry').hidden = !left; $('retry').textContent = left > 1 ? 'Versuch 2' : `Versuch ${TRIES}`; $('leave').hidden = false; $('leave').textContent = 'Strecken';
  race.next = () => goFurther(cup); race.retry = () => { show('play'); restart(true); }; stepAway(); $('result').classList.add('table'); if (n < LEGS - 1) { const after = LEVELS.find(l => l.id === cup.legs[n + 1].id).world; view.prepare(after); snd.nextSong(WORLDS[after].id); }
}
const standings = all => { $('reach').innerHTML = ''; $('facts').innerHTML = all.map((q, i) => `<div class="${q.who === null ? 'new' : ''}"><dt>${i + 1}. ${q.who === null ? 'Du' : RIVALS[q.who]}</dt><dd>${q.p}</dd></div>`).join(''); };
function raceOver() { // the first three stand on the podium
  const { def } = race, { cup } = def, total = table(cup), place = placeIn(total), mine = total[place - 1].p, was = cup.was?.mine.length === LEGS ? table({ ...cup, ...cup.was }).find(q => q.who === null).p : null;
  caption('Rennen', ''); $('won').innerHTML = ''; $('final').textContent = place === 1 ? 'Sieg' : `Platz ${place}`; $('mark').textContent = `${points(mine)}${was !== null ? `, zuvor ${was}` : ''}`; $('next-aim').textContent = race.plate ? `Neue Plakette: ${WORLDS[def.world].name}` : total.some(q => q.who !== null && q.p === mine) ? 'Bei gleichen Punkten zählt das Finale' : '';
  standings(total); podium(total, def); const r = race; if (place < 4) setTimeout(() => { if (screenNow === 'result' && race === r) place === 1 ? snd.play.record() : snd.play.star(3 - place); }, 450);
  onward('Neues Rennen'); $('retry').hidden = $('leave').hidden = false; $('retry').textContent = 'Gleiches Rennen'; $('leave').textContent = 'Strecken'; race.next = newRace; race.retry = oldRace; show('result'); $('result').classList.add('table'); $('photo').classList.toggle('won', place === 1);
}
function podium(total, def) { // instead of the photo: the painting, and before it three steps of gold with whoever came in on them
  const pc = $('photo').firstElementChild, c = pc.getContext('2d'), w = pc.width, h = pc.height, img = new Image(), r = race;
  const paint = () => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#16201c'; c.fillRect(0, 0, w, h);
    if (img.naturalWidth) { const k = Math.max(w / img.naturalWidth, h / img.naturalHeight); c.drawImage(img, (w - img.naturalWidth * k) / 2, (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); }
    const wide = w * 0.3, b = bikeById(def.bike);
    [[1, 0.17, 120], [0, 0.5, 185], [2, 0.83, 78]].forEach(([i, x, high]) => { // second, first, third, as everywhere
      const left = x * w - wide / 2, top = h - high; c.fillStyle = '#0f1613'; c.fillRect(left, top, wide, high); c.fillStyle = '#e0b564'; c.fillRect(left, top, wide, 5); c.fillStyle = '#7d5620'; c.fillRect(left, top + 5, wide, 2);
      c.fillStyle = '#e0b564'; c.font = '400 46px "Source Serif 4",serif'; c.textAlign = 'center'; c.fillText(i + 1, x * w, top + 55); const k = small(b, 92, Math.min(230, top - 12)); c.save(); c.translate(x * w, top); c.scale(k, -k); drawBike(c, restPose(b.id), { ...total[i].who === null ? look(b.id) : pale(b.id), res: k }); c.restore();
    });
  };
  img.onload = () => { if (screenNow === 'result' && race === r) paint(); }; img.src = smallOf(def.world); paint();
}
function finish() {
  if (race.def.cup) return legDone();
  snapshot(); tally(); const { sim, def } = race, t = Math.floor(sim.time * 100) / 100, s = starsFor(t, def.par), before = sum(), old = enter(race.spec.id, def.id, t, s, race.rec, LEVELS[def.index]?.rev);
  const record = !old?.t || t < old.t, better = !!old?.t && record, master = s > 2 && golden({ t }, def.par), first = master && !golden(old, def.par);
  const kept = save(), got = BIKES.filter(b => b.stars > before && b.stars <= sum() && !store.open.includes(b.id)).map(b => b.name).join(' und ');
  $('final').textContent = secs(t) + ' s';
  caption(def.name);
  $('won').innerHTML = Array.from({ length: 3 }, (_, i) => `<i class="star ${i < s ? 'hit' : 'off'}${master ? ' gold' : ''}" style="animation-delay:${0.35 + i * 0.28}s"></i>`).join('');
  for (let i = 0; i < s; i++) setTimeout(() => { if (screenNow === 'result') snd.play.star(i); }, 370 + i * 280);
  $('mark').textContent = got ? `Neu in der Garage: ${got}` : first ? 'Meisterzeit, goldene Sterne' : better ? `Bestzeit, ${secs(old.t - t)} s schneller` : '';
  if (better) setTimeout(() => screenNow === 'result' && snd.play.record(), 500 + s * 280);
  $('next-aim').textContent = !kept ? 'Speichern geht in diesem Browser nicht.' : s < 3 && def.par ? `${s + 1} Sterne bis ${short(def.par[2 - s])} s` : s > 2 && def.par?.[2] && !master && !golden(old, def.par) ? `Meisterzeit ${short(def.par[2])} s` : !record ? `Beste ${secs(old.t)} s` : '';
  const soon = !got && sum() > before && BIKES.find(b => !has(b)); $('facts').innerHTML = ''; // how near the next vehicle is, whenever new stars came in
  $('reach').innerHTML = soon ? line100(sum() / soon.stars, true) + `<span>Noch ${starsOf(soon.stars - sum())} bis ${soon.name}</span>` : '';
  onward(def.map ? (def.from === 'editor' ? 'Zum Editor' : 'Eigene Strecken') : def.index + 1 < LEVELS.length ? 'Weiter' : 'Strecken'); $('retry').hidden = false; $('retry').textContent = 'Nochmal'; $('leave').textContent = 'Strecken'; $('leave').hidden = !!def.map;
  stepAway(); const after = LEVELS[race.def.index + 1]; if (after) { view.prepare(after.world); snd.nextSong(WORLDS[after.world].id); }
}
const toMenu = () => { if (screenNow === 'play') { race.halt = false; leave(); } if (screenNow !== 'home') show('home'); };
function leave() { const d = race?.def; snd.stopEngine(); if (d?.track.endless) { if (screenNow === 'play') { further(); tally(); keepFar(); } show('home'); return; } tally(); save(); if (d?.from === 'editor') openEditor(d.map); else openTracks(d?.map ? OWN : d?.cup ? CUP : d ? d.world : undefined); }

// ---------- track list ----------
let world = 0;
// The times and stars on this page are those of one class, 100 or 300 PS: it stands at the top with the vehicle, a tap leads to the others
const classed = id => `${powerOf(bikeById(leadOf(id)))} PS`;
function rider() {
  const b = $('with'), q = bikeById(store.bike), c = b.querySelector('canvas').getContext('2d'), k = small(q, 40, 72); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 104, 76); c.setTransform(k, 0, 0, -k, 52, 73); drawBike(c, restPose(q.id), { ...look(), res: k });
  b.querySelector('span').textContent = `${q.name}, ${classed(q.id)}`; b.setAttribute('aria-label', `${q.name}, mit ${classed(q.id)} ${starsOf(starsWith(q.id))}. Anderes Fahrzeug wählen`);
}
let cardsReady = false, resting = 0;
function openTracks(w = lastWorld()) {
  world = w; show('tracks'); snd.playSong('halle'); fetchRival(store.bike); rider();
  const box = $('cards');
  if (!cardsReady) {
    cardsReady = true; $('races').onclick = () => { snd.play.tap(); world = world === CUP ? nearest() : CUP; fillTracks(); };
    [...WORLDS, { name: 'Eigene' }].forEach((q, i) => {
      const b = el('button', 'card', i < OWN ? `<span class="hang"><img src="${smallOf(i)}" alt="" loading="lazy" decoding="async"><i class="night"></i></span>` : '<span class="hang own"><svg viewBox="0 0 100 48"><path d="M4 36h30c26 0 26-28 10-28s-16 28 10 28h42"/></svg></span>'); b.setAttribute('aria-label', q.name);
      b.style.order = ROW.indexOf(i); b.onclick = () => { snd.play.tap(); pickWorld(i); middle(i, true); }; box.append(b);
    });
    box.addEventListener('scroll', () => { if (screenNow !== 'tracks') return; const i = nearest(); if (i !== world && box.aim == null && world !== CUP) light(i); clearTimeout(resting); resting = setTimeout(() => { box.aim = null; const i = nearest(); if (world !== CUP) { pickWorld(i); if (input.turned) middle(i, true); } }, 110); }); // whatever comes to rest in the middle is lit, and its tracks stand below
  }
  fillTracks(); middle(world === CUP ? lastWorld() : world);
}
const middle = (i, glide) => { const b = $('cards'), c = b.children[i], x = c.offsetLeft - (b.clientWidth - c.offsetWidth) / 2; if (Math.abs(b.scrollLeft - x) < 2) return; if (glide) b.aim = i; const step = b.children[ROW[1]].offsetLeft - b.children[ROW[0]].offsetLeft; if (glide && Math.abs(b.scrollLeft - x) > step * 3) b.scrollTo({ left: x - Math.sign(x - b.scrollLeft) * step * 2, behavior: 'instant' }); b.scrollTo({ left: x, behavior: glide && !calm() ? 'smooth' : 'instant' }); };
const ROW = [...HANGING, OWN]; // one's own tracks at the end
const nearest = () => { const b = $('cards'), c = b.children, step = c[ROW[1]].offsetLeft - c[ROW[0]].offsetLeft; return ROW[Math.max(0, Math.min(OWN, Math.round(b.scrollLeft / step)))]; }; // the one in the middle, by its number
const light = i => [...$('cards').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
const pickWorld = i => { if (i === world) return; world = i; fillTracks(); snd.nextSong(WORLDS[i]?.id); };
const ways = {}, wayOf = i => ways[i] ||= (() => { // the whole track, as small as a signature
  const all = [...trackOf(i).strips, ...trackOf(i).stars]; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of all.flat()) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const k = Math.min(96 / (x1 - x0), 26 / Math.max(1, y1 - y0)), up = Math.min(2.4 * k, 26 / Math.max(1, y1 - y0)), X = x => (50 + (x - (x0 + x1) / 2) * k).toFixed(1), Y = y => (15 - (y - (y0 + y1) / 2) * up).toFixed(1); /* long flat ones a little steeper, or one could not tell them apart */ let d = '';
  for (const l of all) { let last = null; l.forEach((p, n) => { if (last && n < l.length - 1 && Math.hypot(p.x - last.x, p.y - last.y) * k < 0.9) return; d += `${last ? 'L' : 'M'}${X(p.x)} ${Y(p.y)}`; last = p; }); } return `<svg class="way" viewBox="0 0 100 30" aria-hidden="true"><path d="${d}"/></svg>`;
})();
const won = id => { const b = bestOf(store.bike, id); return b?.s > 2 && golden(b, goalsOf(store.bike, id)); }; // the master time as well
function fillTracks() {
  if (world >= 0 && world < OWN) view.prepare(world); // so that a track opens at once
  const cup = world === CUP, plates = store.cups.plates, done = i => LEVELS.filter(l => l.world === i && store.best[l.id]).length, which = $('which').children; $('with').hidden = cup; $('races').setAttribute('aria-pressed', cup); $('tracks').classList.toggle('races', cup); light(cup ? -1 : world);
  [...$('cards').children].forEach((b, i) => { if (i === OWN) return; const n = done(i), dark = b.querySelector('.night'); b.classList.toggle('won', plates.includes(WORLDS[i].id)); dark.className = `night${n ? n > 4 ? ' none' : '' : ' all'}`; dark.style.setProperty('--k', `${n * 20 - 8}%`); }); // as much of it is painted as has been ridden
  const g = GALLERY[world], n = g ? starsWith(store.bike, LEVELS.filter(l => l.world === world)) : 0; which[0].textContent = cup ? 'Rennen' : g ? WORLDS[world].name : 'Eigene'; which[1].textContent = cup ? '' : g ? `${g.artist}, ${g.year.replace(' ', '\u00a0')}` : 'Selbst gezeichnet';
  which[2].innerHTML = cup ? plates.length ? `<i class="plaque"></i>${plates.length} von ${OWN} Plaketten` : '' : n ? `${STAR}${n} von 15` : '';
  const list = $('list'); list.replaceChildren(); list.scrollLeft = 0;
  const tile = (name, best, go, now, way = '') => { // the line, name and stars only: goal and best time stand above the ride, where one needs them
    const b = el('button', 'track', `${way}<span class="n"></span><span class="row">${stars(best?.s || 0, best?.gold)}</span>`); b.querySelector('.n').textContent = name; if (now) b.dataset.now = '';
    b.onclick = () => { snd.wake(); snd.play.tap(); go(); }; list.append(b); return b;
  };
  if (world === CUP) { // the vehicles are given there
    const c = store.cup, card = (name, note, go, now) => { const b = tile(name, null, go, now); b.classList.add('big'); b.lastElementChild.textContent = note; }, waits = c && !over(c), mine = c && c.mine.length && table(c).find(q => q.who === null).p;
    if (waits) card('Weiterfahren', `Strecke ${c.mine.length + 1} von ${LEGS}`, () => rideOn(), true); card('Neues Rennen', waits ? 'Beendet das angefangene' : 'Fünf Strecken, drei Gegner', newRace, !waits); if (c && !waits) card('Gleiches Rennen', `Zuletzt ${points(mine)}`, oldRace); return;
  }
  if (world < OWN) { const nx = nextTrack(); LEVELS.forEach((l, i) => { if (l.world !== world) return; const ok = open(i), b = tile(l.name, { s: bestOf(store.bike, l.id)?.s, gold: won(l.id) }, ok ? () => start(trackDef(i)) : () => toast(`Fahre zuerst ${LEVELS[i - 1].name}`), i === nx, wayOf(i)); if (!ok) b.classList.add('shut'); }); const m = tile(TITLE[SCORE[WORLDS[world].id]].name, null, () => start(showDef(world)), false, `<span class="way">${NOTE}</span>`); m.classList.add('song'); m.lastElementChild.textContent = 'Zur Musik'; return; }
  const plus = el('button', 'plate plus', 'Neue Strecke'); plus.onclick = () => { snd.play.tap(); openEditor(); }; list.append(plus);
  for (const m of store.maps) tile(m.name, bestOf(store.bike, 'map-' + m.id), () => ownMenu(m));
  const code = el('button', 'plate plus', 'Code einfügen'); code.onclick = pasteCode; list.append(code);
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
const shapes = {}, shapeOf = id => shapes[id] ||= (() => { // a vehicle as its outline only, so that the row below stays quiet
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), q = bikeById(id), k = small(q, 58, 118); cv.width = 200; cv.height = 126; c.setTransform(k, 0, 0, -k, 100, 121); drawBike(c, restPose(id), { bike: id, design: LOOKS[id][0].id, res: k });
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#f5eddd'; c.fillRect(0, 0, 200, 126); return cv;
})();
function openGarage(from) { show('garage'); room = { pick: store.bike, from, off: 0, v: 0 }; view.load(flat, WALL); fillGarage(); const s = $('shelf').querySelector('[aria-pressed=true]'); s?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function fillGarage() {
  const b = bikeById(room.pick), have = has(b), bar = n => `<span class="bar">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  $('bike-name').textContent = b.name; $('bike-note').textContent = have ? b.note : `${b.note}. Noch ${starsOf(b.stars - sum())}`;
  $('traits').innerHTML = `Motor<span>${powerOf(b)} PS</span>Drehung${bar(b.spin > 9 ? 4 : b.spin > 7 ? 3 : 2)}${have ? `Sterne mit ${classed(b.id)}<span>${starsWith(b.id)} von ${LEVELS.length * 3}</span>Endlos mit ${classed(b.id)}<span>${farOf(b.id) ? metres(farOf(b.id)) : 'noch nie'}</span>` : `Geist<span>${b.ghost ? 'ja' : 'nein'}</span>`}`;
  const box = $('designs'), now = lookOf(b.id, store.design[b.id]).id; box.hidden = !have; box.replaceChildren();
  LOOKS[b.id].forEach((d, i) => {
    const t = el('button', 'swatch', `<i style="--a:${d.a};--b:${d.b}"></i>`); t.setAttribute('aria-label', `Design ${i + 1}`); t.setAttribute('aria-pressed', d.id === now);
    t.onclick = () => { store.design[b.id] = d.id; save(); snd.play.put(); fillGarage(); }; box.append(t);
  });
  const shelf = $('shelf'); if (!shelf.children.length) for (const q of BIKES) { const t = el('button', 'spot'); t.setAttribute('aria-label', q.name); t.append(shapeOf(q.id), el('em'), el('i', 'at')); t.onclick = () => { if (room.pick === q.id) return; const way = BIKES.indexOf(q) > BIKES.indexOf(bikeById(room.pick)) ? 1 : -1; room.pick = q.id; room.off = way * 1.1; room.v = 0; if (has(q)) { store.bike = q.id; save(); fetchRival(q.id); } snd.play.tap(); fillGarage(); }; shelf.append(t); }
  BIKES.forEach((q, i) => { const t = shelf.children[i], ok = has(q); t.setAttribute('aria-pressed', q.id === room.pick); t.classList.toggle('locked', !ok); t.children[1].innerHTML = ok ? '' : `${STAR}${q.stars}`; });
}
function garageFrame(dt) { // the chosen one rolls onto the stand, from the side it stood on in the row, and stops there
  const s = bikeById(room.pick), w = 11; if (calm()) room.off = room.v = 0; else { const e = Math.exp(-w * dt), q = room.v + w * room.off; room.v = (room.v - w * q * dt) * e; room.off = (room.off + q * dt) * e; }
  view.stand({ pose: restPose(s.id, room.off, 0, -room.off / s.r), look: look(s.id), alpha: Math.max(0, 1 - Math.abs(room.off) / 0.8), tall: s.r - s.ay + (s.high || s.head[1] + 0.24) + (s.hz ? 0.16 : 0) + (s.glide ? 0.2 : 0) });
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
press(stage, '.cards,.list,.shelf,.pieces,.credits'); for (const id of ['cards', 'list', 'shelf', 'pieces', 'dialog']) slide($(id), () => input.turned);
$('dialog').addEventListener('cancel', e => { e.preventDefault(); goBack(); });
$('dialog').addEventListener('close', () => { if (race?.halt === true) race.halt = race.sim.state === 'run' ? 1.8 : false; }); // three, two, one
$('dialog').addEventListener('click', e => { const d = e.currentTarget; if (e.target === d && d.className !== 'pause') { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) goBack(); } }); // beside the pause menu nothing happens: nobody wants to be thrown back into the ride
const foot = (d, ...items) => { const f = el('div', 'foot'); for (const [name, fn, main] of items) { const b = el('button', main ? 'main' : 'plate'); b.textContent = name; b.onclick = () => { snd.play.tap(); if (!fn) return goBack(); d.close(); fn(); }; f.append(b); } d.append(f); };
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
    add('Weiter', () => d.close(), 'main');
    const from = def => out(() => { tally(); race.trail.keep(); book(); keepTrip(); begin(def()); }); // this ride is over, the next one begins
    if (long) { add('Neue Strecke', from(() => endlessDef())); add('Gleiche Strecke', from(() => rematch(r.def.track))); } else { const q = r.def.cup?.now, last = q?.used >= TRIES - 1; if (!last) add(q && r.begun ? `Versuch ${q.used + 2}` : 'Neu starten', out(afresh)); if (q?.t) add(`${secs(q.t)} s werten`, out(() => { tally(); goFurther(r.def.cup); })); if (r.def.show) add('Selbst fahren', out(() => begin(songDef(r.def.world)))); } add('Einstellungen', () => settings(pause));
    if (!long) add(own ? 'Editor' : 'Strecken', out(leave)); add('Hauptmenü', out(toMenu));
    d.append(m); if (long || r.def.cup) { const n = el('p', 'note'); n.textContent = long ? 'Im Hauptmenü wartet diese Fahrt, bis du weiterfährst.' : 'Das Rennen wartet, dieser Versuch beginnt dann neu.'; n.style.cssText = 'margin-top:9px;text-align:center'; d.append(n); }
  }, null, false);
}
function progress() { // behind the star counter on the start screen: how far one is, and what one has met
  ask('Fortschritt', d => { d.classList.add('wide');
    const top3 = el('div', 'goals'), goal = (name, n, of, note) => { const q = el('div', 'goal', `<span>${name}</span><b>${n} von ${of}</b>${line100(n / of, true)}${note ? `<small>${note}</small>` : ''}`); top3.append(q); }, soon = BIKES.find(b => !has(b));
    const gold = goldenOn(); goal('Sterne', sum(), LEVELS.length * 3, gold ? gold > 1 ? `Auf ${gold} Strecken golden` : 'Auf einer Strecke golden' : ''); goal('Strecken', LEVELS.filter(l => store.best[l.id]).length, LEVELS.length); goal('Fahrzeuge', BIKES.filter(has).length, BIKES.length, soon && `Noch ${starsOf(soon.stars - sum())} bis ${soon.name}`);
    const all = [...FINDS, { id: RIFT, name: 'Der Riss' }], sky = el('div', 'found'), head = el('p', 'met', `<span>Entdeckungen in Endlos</span><b>${all.filter(f => store.found[f.id]).length} von ${all.length}</b>`);
    for (const f of all) { const have = store.found[f.id], q = el('div', have ? '' : 'no'); q.append(pictureOf(f.id, 20), have ? f.name : ''); q.setAttribute('aria-label', have ? f.name : 'Noch nicht entdeckt'); sky.append(q); }
    d.append(top3, head, sky); foot(d, ['Rekorde', records]);
  });
}
function records() {
  const { top, total } = store;
  ask('Rekorde', d => { d.classList.add('wide'); const box = el('div', 'told'), list = (title, rows) => box.append(el('div', '', `<h3>${title}</h3>` + rows.map(([a, b]) => `<p><span>${a}</span><b>${b}</b></p>`).join('')));
    list('Endlos', [['Bestweite', metres(store.far)], ['Längste Zeit', lasted(top.time)], ['Meiste Welten', top.worlds], ['Meiste Saltos', top.flips], ['Weitester Sprung', metres(top.jump)]]);
    list('Insgesamt', [['Gefahren', kilometres(total.m)], ['Fahrzeit', lasted(total.s)], ['Saltos', total.flips.toLocaleString('de-DE')], ...store.cups.n ? [['Rennen gewonnen', `${store.cups.won} von ${store.cups.n}`], ...store.cups.plates.length ? [['Plaketten', `${store.cups.plates.length} von ${WORLDS.length}`]] : []] : []]); d.append(box);
  }, progress);
}
function settings(back, more) { // four one may want to change often, everything else behind "Mehr"
  const again = () => settings(back, more || true);
  ask(more ? 'Mehr Einstellungen' : 'Einstellungen', d => {
    let box = d; const row = (name, key, opts, after) => { const r = el('div', 'set', '<span></span><div></div>'); r.firstChild.textContent = name; for (const [v, t] of opts) { const b = el('button', 'plate'); b.textContent = t; b.setAttribute('aria-pressed', store[key] === v); b.onclick = () => { store[key] = v; save(); for (const q of r.lastChild.children) q.setAttribute('aria-pressed', q === b); after?.(); snd.play.tap(); }; r.lastChild.append(b); } box.append(r); };
    d.classList.add('wide'); d.append(box = el('div', 'pair'));
    if (!more) {
      row('Steuerung', 'control', [['neigen', 'Neigen'], ['knoepfe', 'Knöpfe']], askForMotion); row('Geräusche', 'sound', [[true, 'An'], [false, 'Aus']]);
      row('Neigung', 'tilt', [['sanft', 'Sanft'], ['normal', 'Normal'], ['stark', 'Stark']]); row('Musik', 'music', [['klassik', 'Klassik'], ['modern', 'Modern'], ['aus', 'Aus']], () => snd.playSong());
      return foot(d, ['Mehr', again]);
    }
    row('Gegner', 'ghost', [['beste', 'Beste'], ['sterne', 'Ziel'], ['aus', 'Aus']]); row('Motor', 'motor', [[true, 'An'], [false, 'Aus']]);
    if (screenNow === 'home') { const n = el('p', 'note'); n.textContent = cloudLine(cloudNow()); n.style.marginTop = '8px'; d.append(n); foot(d, ['Bilder und Musik', () => credits(again)], ['Spielstand kopieren', copyGame], ['Spielstand einfügen', pasteGame]); }
  }, more === 'only' ? back : more ? () => settings(back) : back); // only: opened by the cloud, so back leads to where it is
}
function credits(back) { // who made what hangs and plays here
  ask('Bilder und Musik', d => { d.classList.add('wide');
    const box = el('div', 'credits'); GALLERY.forEach((g, i) => { const a = el('a', '', `<img src="${smallOf(i)}" alt="" loading="lazy"><b></b><span></span>`); a.href = g.link; a.target = '_blank'; a.rel = 'noopener'; a.children[1].textContent = `${g.title}, ${g.year}`; a.children[2].textContent = `${g.artist}. ${g.from}`; box.append(a); });
    const n = el('p', 'note'); n.style.marginBottom = '8px'; n.textContent = 'Alles hier ist gemeinfrei. Klassik: „Bilder einer Ausstellung“ von Modest Mussorgski (Skidmore College Orchestra), dazu die Ouvertüre zu „Figaros Hochzeit“ und die Sinfonie Nr. 40 von Wolfgang Amadeus Mozart (Czech National Symphony Orchestra), das Air von Johann Sebastian Bach (USAF Strings), aus der Wassermusik von Georg Friedrich Händel, ein Konzert für Trompeten von Johann Ernst Altenburg und eins für fünf Flöten von Joseph Bodin de Boismortier (US Army Old Guard Fife and Drum Corps), die Mondscheinsonate von Ludwig van Beethoven (Paul Pitman), „In der Halle des Bergkönigs“ von Edvard Grieg und das Vorspiel zu „Carmen“ von Georges Bizet (alle drei Musopen). Modern: Alexander Nakarada, statusq, MintoDog, vitalezzz. Motor: Ziph.'; d.append(n, box);
  }, back);
}
const copyOut = async (text, title, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { ask(title, d => { const i = el('input'); i.value = text; i.readOnly = true; i.id = 'copy-text'; d.append(i); i.select(); foot(d, ['Fertig', null, true]); }); } };
// best times, stars, vehicles and own tracks; recorded rides would make the text far too long
const copyGame = () => copyOut('LOOPING1' + JSON.stringify({ ...store, trip: null, cup: null, waits: Object.fromEntries(Object.entries(store.waits).map(([k, r]) => [k, { ...r, run: '' }])), best: Object.fromEntries(Object.entries(store.best).map(([k, b]) => [k, { t: b.t, s: b.s, bike: b.bike, v: b.v }])) }), 'Spielstand', 'Spielstand kopiert, ohne aufgezeichnete Fahrten');
// adds to what is there: better times win, own tracks stay
function takeGame(text) {
  let g; try { g = today(JSON.parse(text.trim().replace(/^LOOPING1/, ''))); if (!g.best || !Array.isArray(g.maps)) throw 0; } catch { toast('Das ist kein Spielstand'); return; }
  const lines = Object.entries(g.best).map(([k, b]) => [b?.bike, k, b, true]); for (const [bike, own] of Object.entries(g.rides || {})) for (const [k, b] of Object.entries(own || {})) lines.push([bike, k, b]);
  for (const [bike, k, b, all] of lines) { // times ridden on a track that has changed since count no more, stars do
    if (!(b?.t >= 0) || !BIKES.some(q => q.id === bike)) continue; const l = LEVELS.find(q => q.id === k), t = b.t > 0 && b.v === l?.rev ? b.t : 0, s = Math.min(3, Math.max(0, b.s | 0)), o = store.best[k], mine = bestOf(bike, k);
    store.best[k] = t && (!o?.t || t < o.t) ? { t, s: Math.max(s, o?.s || 0), bike, v: l?.rev } : o ? { ...o, s: Math.max(s, o.s) } : { t, s, bike, v: l?.rev };
    if (all && (!s || g.rides?.[bike]?.[k])) continue; const now = all ? starsOnce(bike, k, t, s) : s, own = t && renew(bike, b).t; (store.rides[bike] ||= {})[k] = { t: own && (!mine?.t || own < mine.t) ? own : mine?.t || 0, s: Math.max(now, mine?.s || 0), v: l?.rev, k: bikeById(bike).slower, o: mine?.o, m: b.m || mine?.m ? 1 : undefined };
  }
  for (const m of g.maps) if (goodMap(m) && !store.maps.some(q => q.id === m.id)) store.maps.push({ id: String(m.id), name: String(m.name).slice(0, 18), world: m.world, pieces: m.pieces, par: m.par, auto: m.auto === true });
  for (const [k, q] of Object.entries(g.design || {})) if (!store.design[k] && goodDesign(q, k)) store.design[k] = q;
  store.open = [...new Set([...store.open, ...opened(g)])];
  for (const [k, n] of Object.entries(g.found || {})) if (goodFind(n, k)) store.found[k] = Math.max(store.found[k] || 0, Math.floor(n));
  if (g.far > store.far && g.far < 1e6) store.far = Math.floor(g.far);
  for (const [k, m] of Object.entries(g.fars || (g.far > 0 && BIKES.some(b => b.id === g.bike) ? { [g.bike]: g.far } : {}))) if (BIKES.some(b => b.id === k) && m > (store.fars[k] || 0) && m < 1e6) store.fars[k] = Math.floor(m);
  for (const k of ['top', 'total']) for (const n in store[k]) if (g[k]?.[n] > store[k][n] && g[k][n] < 1e9) store[k][n] = +g[k][n];
  if (g.cups?.n > store.cups.n && g.cups.n < 1e6 && g.cups.won >= 0 && g.cups.won <= g.cups.n) store.cups = { ...store.cups, n: Math.floor(g.cups.n), won: Math.floor(g.cups.won) };
  store.cups.plates = hung([...store.cups.plates, ...hung(g.cups?.plates)]);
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
for (const b of document.querySelectorAll('.gear')) b.onclick = () => { snd.play.tap(); settings(); };
$('cloud').onclick = () => { snd.play.tap(); settings(undefined, 'only'); }; // to the line that says when the game was saved
for (const b of document.querySelectorAll('.back')) b.onclick = () => { snd.play.tap(); stepBack(); };
quick($('pause'), () => { snd.play.tap(); pause(); }); $('leave').onclick = leave; quick($('again'), afresh);
$('retry').onclick = () => { snd.play.tap(); if (race.retry) race.retry(); else if (race.def.track.endless) begin(rematch(race.def.track)); else if (race.def.show) begin(songDef(race.def.world)); else { show('play'); restart(true); } };
$('next').onclick = () => { const d = race.def; snd.play.tap(); if (race.next) race.next(); else if (d.track.endless) begin(endlessDef()); else if (d.piece) afresh(); else if (d.map) leave(); else if (d.index + 1 < LEVELS.length) begin(trackDef(d.index + 1)); else leave(); };
// a phone allows sound only once the finger is lifted, a mouse at once
for (const t of ['pointerdown', 'pointerup', 'click']) addEventListener(t, () => { snd.wake(); if (screenNow === 'home') snd.playSong(); }, { capture: true });
addEventListener('keydown', e => { snd.wake(); if ($('dialog').open && !input.turned) return; if (e.code === 'Escape') { e.preventDefault(); stepBack(); return; } if ($('dialog').open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (screenNow === 'play') { if (e.code === 'KeyR' && !race.def.track.endless) afresh(); if (e.code === 'KeyP') { e.preventDefault(); pause(); } } else if (screenNow === 'result' && e.code === 'Enter') { e.preventDefault(); $('next').click(); } });
const stepBack = () => { if ($('dialog').open) goBack(); else if (screenNow === 'play') pause(); else if (screenNow === 'result') leave(); else if (screenNow === 'pick') openTracks(CUP); else if (screenNow === 'garage' && room.from) openTracks(room.from.world); else if (screenNow === 'editor') { keep(); openTracks(OWN); } else if (screenNow !== 'home') show('home'); };
if (!window.claude) { history.replaceState(0, ''); history.pushState(1, ''); addEventListener('popstate', () => { if (screenNow === 'home' && !$('dialog').open) { history.back(); return; } stepBack(); history.pushState(1, ''); }); }
navigator.storage?.persist?.().catch(() => {});
listen(canvas, shareX); if (anew) toast('Alles beginnt neu, auch Endlos'); else if (later) toast('Blitz, Ninja, Super und Rakete kommen jetzt ganz zum Schluss');
document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); if (screenNow === 'play' && race?.sim.state === 'run' && !$('dialog').open) pause(); } });

let last = performance.now(), wasTilt = false, still = 0; // still: how long the picture behind the choice has been standing; then nothing is drawn any more
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  if (screenNow === 'play') { if (race) ride(dt); } else if (screenNow === 'result' || screenNow === 'tracks') view.keepUp(); // the canvas is hidden there, but what comes next is made ready
  else if (screenNow === 'home' && $('dialog').open) { if (view.blank) demo.frame(0); }
  else if (screenNow === 'pick') { if ((still += dt) < 4 || view.blank || !view.kit?.full) view.draw({ bikes: [] }, dt); } else if (screenNow === 'garage') garageFrame(dt); else if (screenNow === 'editor') editorFrame(dt); else if (screenNow === 'home') demo.frame(dt);
  if (usesTilt() !== wasTilt) { wasTilt = usesTilt(); drawPad(); if (!wasTilt && input.silent && store.control === 'neigen') toast(input.silent); if (screenNow === 'play' && race?.sim.state === 'ready' && !race.def.show) $('hint').textContent = hintText(); }
}
layout(); show('home'); requestAnimationFrame(frame);
document.fonts?.ready.then(() => { forget(); view.blank = true; });
if (!navigator.connection?.saveData) setTimeout(() => fetchRest(LEADS.slice(1).map(id => `geister/${id}.json`)), 8000); // so that everything is there without a network, too
setTimeout(() => snd.early(), 400);
if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
// the backup to the own Nextcloud, once the first picture is there
if (document.querySelector('link[rel=manifest]')) setTimeout(() => startCloud($('cloud')), 1500);
window.__looping = { get race() { return race; }, begin: i => begin(trackDef(i)), endless: (seed, x) => begin(endlessDef(seed, x)), song: world => begin(songDef(world)), bars: world => begin(showDef(world)), cup: newRace, heard: snd.soloAt, input, store, view };
