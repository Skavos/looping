// Hires the painter: a worker that paints and prints the next world of the endless track beside the ride. The page only takes over finished strips.
let man = null, off = typeof PAINTER === 'undefined' || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined', turn = 0, now = null;
const fail = () => { off = true; man = null; if (now) now.failed = true; }; // forbidden here: the page paints itself
export function hire(job) {
  if (off) return null;
  try {
    if (!man) {
      const url = URL.createObjectURL(new Blob([PAINTER], { type: 'text/javascript' })); man = new Worker(url); man.onerror = fail;
      man.onmessage = ({ data: m }) => { if (m.failed) fail(); else if (now && m.turn === now.turn) { if (m.done) now.done = true; else now.inbox.push(m); } else m.strip?.close(); };
      man.postMessage({ font: document.querySelector('style')?.textContent.match(/"Bowlby One"[^}]*?url\((data:[^)]+)\)/)?.[1] });
    }
    now = { turn: ++turn, inbox: [], done: false, failed: false, stop() { for (const m of this.inbox) m.strip?.close(); this.inbox = []; if (now === this) now = null; } };
    man.postMessage({ ...job, turn }); return now;
  } catch { fail(); return null; }
}
