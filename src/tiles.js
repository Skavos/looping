// Cuts a painting into squares. A large picture handed to the graphics chip in one piece would make the ride stumble.
export const TILE = 512;
export const sheet = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
// In the worker everything is painted by the processor: the graphics chip has the picture of the ride to draw and would have to wait. The browser is told so with willReadFrequently.
export const soft = { willReadFrequently: true };
export function* tilesOf(pic) {
  const W = pic.width, H = pic.height; for (let y = 0; y < H; y += TILE) for (let x = 0; x < W; x += TILE) { const w = Math.min(TILE, W - x), h = Math.min(TILE, H - y), cv = sheet(w, h), c = cv.getContext('2d', { alpha: false, willReadFrequently: typeof document === 'undefined' }); c.drawImage(pic, x, y, w, h, 0, 0, w, h); yield { img: cv, x, y, w, h, W, H }; }
  pic.close?.();
}
