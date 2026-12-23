// Tilt, touch and keys end up in one place: gas, brake and lean (-1 back, 1 forward).
import { store } from './store.js';

const RANGE = { sanft: 62, normal: 50, stark: 36 }; // degrees for full lean
export const input = { gas: 0, brake: 0, lean: 0, hop: false, tiltSeen: false, silent: '', turned: false };
const touch = () => matchMedia('(pointer: coarse)').matches;
const keys = new Set(), touches = new Map();
let seen = 0, angle = 0, rate = 0;

addEventListener('deviceorientation', e => {
  if (e.beta == null || e.gamma == null) return;
  input.tiltSeen = true;
  const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
  const upX = -Math.cos(b) * Math.sin(g), upY = Math.sin(b); // which way is up, seen from the phone
  const turn = ((screen.orientation?.angle ?? window.orientation ?? 0) + (input.turned ? 90 : 0)) * Math.PI / 180;
  const side = upX * Math.cos(turn) - upY * Math.sin(turn), top = upX * Math.sin(turn) + upY * Math.cos(turn);
  // turning the phone like a wheel counts the same whether it stands upright or leans back; lying flat, its slope counts
  const now = -Math.asin(Math.max(-1, Math.min(1, side / Math.max(0.5, Math.hypot(side, top))))) * 180 / Math.PI;
  const dt = (e.timeStamp - seen) / 1000; seen = e.timeStamp;
  rate = dt > 0 && dt < 0.2 ? rate + ((now - angle) / dt - rate) * 0.5 : 0; angle = now;
});

// tilting is the way to play; the lean buttons only stand in when the sensor stays silent or the player chose them
export const usesTilt = () => store.control === 'neigen' && touch() && (input.tiltSeen || !input.silent);
let asked = 0;
export function watchTilt() { // called while riding: one second without a sign from the sensor is an answer
  if (input.tiltSeen || input.silent || store.control !== 'neigen' || !touch()) return;
  asked ||= performance.now(); if (performance.now() - asked > 1000) input.silent = window.claude ? 'Neigen ist hier gesperrt, in Chrome geht es.' : 'Der Neigungssensor antwortet nicht.';
}

// a little ahead of the sensor, which makes up for its way to the screen; a phone held still sends nothing, then the angle alone counts
const tiltNow = () => angle + Math.max(-5, Math.min(5, rate * 0.035)) * Math.max(0, Math.min(1, (60 - (performance.now() - seen)) / 30));

export async function askForMotion() {
  if (input.tiltSeen || store.control === 'knoepfe') return;
  try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch { /* buttons stay */ }
  try {
    const p = window.claude?.use && touch() ? await window.claude.use('permissions') : null;
    const s = p?.state ? await p.state('motion') : null;
    if (p && !['granted', 'denied', 'unavailable'].includes(s)) await p.request(['motion']);
  } catch { /* buttons stay */ }
}

// zones as shares of the width; the whole height counts, so nobody has to look for a button
const zone = x => usesTilt() ? (x > 0.5 ? 'gas' : 'brake') : x < 0.16 ? 'back' : x < 0.36 ? 'front' : x > 0.8 ? 'gas' : x > 0.6 ? 'brake' : '';
export function listen(el, shareX) {
  const put = e => { touches.set(e.pointerId, zone(shareX(e))); };
  el.addEventListener('pointerdown', e => { put(e); try { el.setPointerCapture(e.pointerId); } catch { /* fine */ } e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (touches.has(e.pointerId)) put(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, e => touches.delete(e.pointerId));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
const MAP = { ArrowUp: 'gas', KeyW: 'gas', Space: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'back', KeyA: 'back', ArrowRight: 'front', KeyD: 'front' };
addEventListener('keydown', e => { if (MAP[e.code] && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { keys.add(MAP[e.code]); if (document.body.dataset.screen === 'play') e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(MAP[e.code]));
addEventListener('blur', () => { keys.clear(); touches.clear(); });

export const pressed = z => keys.has(z) || [...touches.values()].includes(z);
export const release = () => { touches.clear(); keys.clear(); input.lean = 0; };
export function read(dt, spec) {
  input.hop = !!spec?.hop && pressed('gas') && pressed('brake'); // both thumbs
  input.brake = pressed('brake') && !input.hop ? 1 : 0; input.gas = pressed('gas') && !input.brake ? 1 : 0;
  const side = (pressed('front') ? 1 : 0) - (pressed('back') ? 1 : 0);
  if (side || !usesTilt()) input.lean += Math.max(-dt * 9, Math.min(dt * 9, side - input.lean));
  else { const tilt = tiltNow(), d = Math.abs(tilt) < 0.8 ? 0 : tilt - Math.sign(tilt) * 0.8; input.lean = Math.max(-1, Math.min(1, d / RANGE[store.tilt])); }
  return input;
}
