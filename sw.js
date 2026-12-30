/* Makes the app work without the internet. files.js (made by serve.py) lists every file with a
   short code of its content; only files whose code changed are downloaded again.
   A new version is loaded quietly and used the next time the app is opened. */
importScripts('files.js');
const CACHE = 'thai-' + self.VERSION, ROOT = new URL('./', self.location).href;
const store = path => ROOT + path + '?' + self.FILES[path];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), todo = Object.keys(self.FILES);
  const load = async () => {
    for (let path; (path = todo.pop());) {
      const old = await caches.match(store(path));
      if (old) { await cache.put(store(path), old); continue; }
      const r = await fetch(store(path), { cache: 'no-cache' });
      if (!r.ok) throw new Error(path);
      await cache.put(store(path), r);
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(load));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('thai-') && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !url.startsWith(ROOT)) return;
  const path = url.slice(ROOT.length) || 'index.html';
  if (!self.FILES[path]) return;
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(store(path)) || await caches.match(store(path));
    if (!hit) return fetch(e.request);
    const range = /bytes=(\d+)-(\d*)/.exec(e.request.headers.get('Range') || '');
    if (!range) return hit;
    // Safari asks for sound piece by piece
    const all = await hit.arrayBuffer(), from = +range[1], to = Math.min(range[2] ? +range[2] : Infinity, all.byteLength - 1);
    return new Response(all.slice(from, to + 1), { status: 206, headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'audio/wav', 'Content-Length': String(to - from + 1),
      'Content-Range': `bytes ${from}-${to}/${all.byteLength}`, 'Accept-Ranges': 'bytes' } });
  })());
});
