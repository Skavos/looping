// One self-contained page in dist/index.html; --pages adds what an installed app needs
import { buildSync } from 'esbuild';
import fs from 'node:fs';
const bundle = (file, define) => buildSync({ entryPoints: [file], bundle: true, write: false, format: 'iife', minify: !process.argv.includes("--plain"), target: 'es2022', legalComments: 'none', define }).outputFiles[0].text;
const js = bundle('src/main.js', { PAINTER: JSON.stringify(bundle('src/painter.js')) }).replace(/<\/script/gi, '<\\/script'); // the painter runs beside the page, as text inside it
const font = (family, weight, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/' + file).toString('base64')}) format("woff2")}`;
const B = '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-';
const css = [font('Bowlby One', 400, '@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2'), ...[500, 600, 700].map(w => font('Barlow Semi Condensed', w, `${B}${w}-normal.woff2`)), fs.readFileSync('src/style.css', 'utf8')].join('\n');
const pages = process.argv.includes('--pages'), head = pages ? '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">' : '';
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist'); if (pages) fs.cpSync('public', 'dist', { recursive: true });
fs.writeFileSync('dist/index.html', fs.readFileSync('src/index.html', 'utf8').replace('<!--HEAD-->', () => head).replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('dist/index.html', Math.round(fs.statSync('dist/index.html').size / 1024), 'KB');
