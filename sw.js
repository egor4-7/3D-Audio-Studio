const V = 'studio-v1';
const CORE = [
  './', './index.html', './studio-base.html', './studio-vinyl-block.js', './studio-addon.js',
  './resized-418782E9-EC32-45FE-852D-98AE65F46D33%202.jpg',
  './assets/bg/IMG_7433.jpeg', './assets/bg/IMG_7434.jpeg', './assets/bg/IMG_7435.jpeg', './assets/bg/IMG_7436.jpeg'
];
let strict = false;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SET_STRICT_OFFLINE') strict = !!e.data.enabled;
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r, { ignoreSearch: true });
    if (strict && hit) return hit;
    try {
      const res = await fetch(r);
      if (res.status === 200) c.put(r, res.clone()).catch(() => {});
      return res;
    } catch (_) {
      return hit || (r.mode === 'navigate' ? await c.match('./index.html') : Response.error());
    }
  })());
});
