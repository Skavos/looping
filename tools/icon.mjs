// Draws the app icons: a tin toy rides on the frame of a painting. node tools/icon.mjs (needs Playwright, which is not a dependency)
import { createRequire } from 'node:module';
import { buildSync } from 'esbuild';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), url = f => `data:image/webp;base64,${fs.readFileSync(`public/art/${f}.webp`).toString('base64')}`;
const js = buildSync({ stdin: { contents: "import { drawBike, restPose, stamp } from './src/bikeart.js'; window.art = { drawBike, restPose, stamp };", resolveDir: '.' }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas></canvas>'); await p.addScriptTag({ content: js });
for (const [name, size, zoom] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-512', 512, 0.78]]) {
  const png = await p.evaluate(async ([size, zoom, wave, frame]) => {
    const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; }, W = await load(wave), F = await load(frame);
    const c = document.querySelector('canvas'), g = c.getContext('2d'); c.width = c.height = size; g.imageSmoothingQuality = 'high'; g.scale(size / 100, size / 100);
    g.fillStyle = '#5a2422'; g.fillRect(0, 0, 100, 100); g.fillStyle = '#64302b'; for (let x = 0; x < 100; x += 20) g.fillRect(x, 0, 10, 100);
    g.translate(50, 50); g.scale(zoom, zoom); g.translate(-50, -50);
    const a = 2, w = 96, t = 14, [L, T, R, B] = [109, 108, 107, 110], fw = F.width, fh = F.height;
    g.drawImage(W, W.width * 0.03, 0, W.height * 0.98, W.height * 0.98, a + t - 0.5, a + t - 0.5, w - 2 * t + 1, w - 2 * t + 1);
    const nine = (sx, sy, sw, sh, x, y, q, h) => g.drawImage(F, sx, sy, sw, sh, x, y, q, h), inner = w - 2 * t, len = 300;
    nine(L, 0, len, T, a + t, a, inner, t); nine(L, fh - B, len, B, a + t, a + w - t, inner, t); nine(0, T, L, len, a, a + t, t, inner); nine(fw - R, T, R, len, a + w - t, a + t, t, inner);
    nine(0, 0, L, T, a, a, t, t); nine(fw - R, 0, R, T, a + w - t, a, t, t); nine(0, fh - B, L, B, a, a + w - t, t, t); nine(fw - R, fh - B, R, B, a + w - t, a + w - t, t, t);
    g.save(); g.translate(50, a + w - t + 1); g.scale(33, -33); g.rotate(0.13); art.drawBike(g, art.restPose('flitzer', 0.06, 0), { bike: 'flitzer', design: 'klassik', res: 33 * size / 100 * zoom * 1.5, edge: '#fdf6e4' }); g.restore();
    return c.toDataURL('image/png');
  }, [size, zoom, url('klein/wasser'), url('rahmen')]);
  fs.writeFileSync(`public/${name}.png`, Buffer.from(png.split(',')[1], 'base64'));
}
await b.close();
