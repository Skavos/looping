// Moves a long row or a box with the finger. Browsers do not scroll inside a turned picture (phone held upright), so this does.
export function slide(box, active) {
  let from = null, moved = false, speed = 0, last = 0, glide = 0;
  const wide = () => box.scrollWidth - box.clientWidth > 2;
  const move = d => { if (wide()) box.scrollLeft += d; else box.scrollTop += d; };
  const where = e => wide() ? e.clientY : -e.clientX; // the picture is turned a quarter to the right
  box.addEventListener('pointerdown', e => { cancelAnimationFrame(glide); moved = false; if (active() && e.isPrimary) { from = last = where(e); speed = 0; box.at = e.timeStamp; } });
  addEventListener('pointermove', e => {
    if (from === null || !e.isPrimary) return; const p = where(e); if (!moved && Math.abs(p - from) < 8) return;
    if (!moved) { moved = true; last = p; } const d = last - p, dt = Math.max(1, e.timeStamp - box.at); move(d); speed += (d / dt - speed) * 0.4; last = p; box.at = e.timeStamp;
  });
  const end = e => { if (from === null) return; from = null; setTimeout(() => { moved = false; }, 60); if (!moved || e.type !== 'pointerup' || e.timeStamp - box.at > 80) return; let t = performance.now(); const roll = now => { const dt = Math.min(40, now - t); t = now; move(speed * dt); speed *= Math.exp(-dt / 280); if (Math.abs(speed) > 0.03) glide = requestAnimationFrame(roll); }; glide = requestAnimationFrame(roll); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); // a swipe is no tap
  box.addEventListener('wheel', e => { if (wide() && !e.deltaX) { box.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); // mouse
}
