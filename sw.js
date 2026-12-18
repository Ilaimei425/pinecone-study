const prefix = 'pinecone-study-web-';
const cacheName = prefix + '5a4d664bd7eb';
const root = self.registration.scope;
const shell = ['', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(p => new URL(p,root).href);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(shell.map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const u = new URL(event.request.url);
  u.search = ''; u.hash = '';
  const key = u.href===root+'index.html'?root:u.href;
  if (!shell.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const local = await cache.match(key);
    return local || fetch(event.request);
  })());
});
