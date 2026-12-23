// Draws the app icons with the game's own bike: node tools/icon.mjs (needs Playwright, which is not a dependency)
import { createRequire } from 'node:module';
import { buildSync } from 'esbuild';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const js = buildSync({ stdin: { contents: "import { drawBike, restPose } from './src/bikeart.js'; window.art = { drawBike, restPose };", resolveDir: '.' }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas></canvas>'); await p.addScriptTag({ content: js });
fs.mkdirSync('public', { recursive: true });
for (const [name, size, zoom] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-512', 512, 0.8]]) {
  const url = await p.evaluate(([size, zoom]) => {
    const c = document.querySelector('canvas'), g = c.getContext('2d'); c.width = c.height = size; g.scale(size / 100, size / 100);
    const sky = g.createLinearGradient(0, 0, 0, 100); sky.addColorStop(0, '#f28a2e'); sky.addColorStop(1, '#ffd27a'); g.fillStyle = sky; g.fillRect(0, 0, 100, 100);
    g.translate(50, 50); g.scale(zoom, zoom); g.translate(-50, -50); g.lineCap = g.lineJoin = 'round';
    const road = () => { g.beginPath(); g.moveTo(-20, 84); g.lineTo(50, 84); g.arc(50, 49, 35, Math.PI / 2, -Math.PI * 1.5, true); g.lineTo(120, 84); g.stroke(); };
    g.strokeStyle = '#1d1b26'; g.lineWidth = 9; road(); g.strokeStyle = '#fdc51b'; g.lineWidth = 2.6; road();
    g.save(); g.translate(50, 77.6); g.scale(19.5, -19.5); art.drawBike(g, art.restPose('flitzer'), { bike: 'flitzer', paint: ['#e6302b', '#f4f1ea', 'streifen', '#f4f1ea'], number: 7 }); g.restore();
    return c.toDataURL('image/png');
  }, [size, zoom]);
  fs.writeFileSync(`public/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close();
