// Starts from the copy on the phone and fetches a newer one in the background for the next start.
// Songs are kept once they were played, paintings are fetched a little later (studio.js), so they do not hold up the installation.
// All apps under skavos.github.io share one cache storage: only touch the cache named here.
const CACHE = 'looping';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const kept = await c.match(key); if (kept && /\.(ogg|webp)$/.test(e.request.url)) return kept; // songs, engine and paintings never change under the same name
    const fresh = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!kept) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return kept;
  }));
});
