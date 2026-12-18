// Injected at build time. Only the public application shell belongs in Cache Storage.
const files = __SHELL_FILES__;
const cacheName = 'kontrol-shell-' + __SHELL_VERSION__;
const assets = new Set(files);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('kontrol-shell-') && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search) return;
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  if (!assets.has(path)) return;
  event.respondWith((async () => {
    const cached = await (await caches.open(cacheName)).match(path);
    return cached ?? fetch(request);
  })());
});
