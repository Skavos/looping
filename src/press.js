// What the finger touches gives way at once. :active alone is not enough: Firefox on a phone first waits whether one scrolls, and by then a short tap is over.
// In a row that can be scrolled it waits a moment and stays still if the row moves instead.
const HOLD = 90, WAIT = 50; // ms
export function press(root, rows) {
  let down = null, wait = 0; const show = e => { clearTimeout(wait); wait = 0; e.dataset.down = ''; };
  const let_go = tapped => { const e = down; down = null; if (!e) return; if (wait && tapped) show(e); clearTimeout(wait); wait = 0; setTimeout(() => e !== down && delete e.dataset.down, HOLD); };
  root.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; let_go(false); const b = e.target.closest('button,a'); if (!b || b.disabled) return; down = b; if (b.closest(rows)) wait = setTimeout(() => show(b), WAIT); else show(b); });
  addEventListener('pointermove', e => { if (!down || !e.isPrimary) return; const at = document.elementFromPoint(e.clientX, e.clientY); if (!down.contains(at)) let_go(false); }, { passive: true }); // the finger has left it: nothing will happen
  addEventListener('pointerup', () => let_go(true)); addEventListener('pointercancel', () => let_go(false));
}
