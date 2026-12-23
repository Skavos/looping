// The backup in the own Nextcloud. The game never talks to a server itself: a hidden page of Klarheit reads
// the best times and own tracks, uploads them and leaves a note in the shared storage. It only goes that way,
// nothing is ever loaded back on its own.
export const CLOUD = 'nextcloud-sicherung';

export function readCloud(raw) {
  let n; try { n = JSON.parse(raw); } catch { /* no usable note */ }
  if (n?.v !== 1) return { on: false };
  const at = n.apps?.looping?.at, trouble = n.tries?.looping?.message;
  return { on: n.on === true, at: typeof at === 'number' ? at : 0, trouble: typeof trouble === 'string' ? trouble : '' };
}
export function cloudWhen(at, now = new Date()) {
  const d = new Date(at), day = q => new Date(q.getFullYear(), q.getMonth(), q.getDate()).getTime(), ago = Math.round((day(now) - day(d)) / 864e5), time = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  return ago <= 0 ? `heute um ${time}` : ago === 1 ? `gestern um ${time}` : `am ${d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}`;
}
// for the settings
export function cloudLine({ on, at, trouble }, now = new Date()) {
  const saved = at ? `Spielstand in Nextcloud gesichert: ${cloudWhen(at, now)}.` : 'Der Spielstand liegt nur auf diesem Handy.';
  return on ? `${saved} ${trouble || (at ? '' : 'Nach der ersten Fahrt kommt er in Nextcloud.')}`.trim() : at ? saved : `${saved} Verbinde Klarheit mit Nextcloud, dann sichert er sich dort von selbst.`;
}
// the symbol beside the settings: arrows while saving, a cloud with a tick, a crossed-out cloud
export function cloudSign({ on, at, trouble }, saving, online, now = new Date()) {
  if (!on) return null;
  const saved = at ? `In Nextcloud gesichert: ${cloudWhen(at, now)}` : 'Noch nicht in Nextcloud gesichert';
  if (saving) return ['sync', 'Sichert in Nextcloud'];
  if (!online) return ['off', `Offline. ${saved}`];
  if (trouble) return ['off', `${saved}. ${trouble}`];
  return at ? ['ok', saved] : null;
}

const SHAPES = {
  sync: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',
  ok: 'm17 15-5.5 5.5L9 18M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327',
  off: 'M10.94 5.274A7 7 0 0 1 15.71 10h1.79a4.5 4.5 0 0 1 4.222 6.057M18.796 18.81A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.79 5.78M2 2l20 20'
};
export const cloudNow = () => { try { return readCloud(localStorage.getItem(CLOUD)); } catch { return { on: false }; } };
// `button` appears once Klarheit is connected
export function startCloud(button) {
  let frame, saving = false;
  const show = () => {
    const n = cloudNow(), s = cloudSign(n, saving, navigator.onLine);
    if (n.on && !frame) { frame = document.createElement('iframe'); frame.src = '/klarheit/sichern.html#looping'; frame.hidden = true; frame.title = 'Sicherung'; document.body.append(frame); }
    button.hidden = !s; if (s) { button.setAttribute('aria-label', s[1]); button.dataset.cloud = s[0]; button.querySelector('path').setAttribute('d', SHAPES[s[0]]); }
  };
  addEventListener('message', e => { if (frame && e.source === frame.contentWindow && e.origin === location.origin && e.data?.type === CLOUD) { saving = e.data.running === true; show(); } });
  addEventListener('storage', e => { if (e.key === CLOUD || e.key === null) show(); });
  addEventListener('online', show); addEventListener('offline', show); show();
}
