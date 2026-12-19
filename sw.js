const V = 'studio-v5';
const META = 'studio-meta';
const CORE = ['./', './index.html', './studio-base.html', './studio-style.css', './studio-features.js', './studio-vinyl.js', './assets/bg/IMG_7433.jpeg', './assets/bg/IMG_7434.jpeg', './assets/bg/IMG_7435.jpeg', './assets/bg/IMG_7436.jpeg', './resized-418782E9-EC32-45FE-852D-98AE65F46D33%202.jpg'];

const isStrict = async () => {
  const r = await (await caches.open(META)).match('strict');
  return r ? (await r.text()) === '1' : false;
};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== META).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SET_STRICT_OFFLINE') {
    e.waitUntil(caches.open(META).then(c => c.put('strict', new Response(e.data.enabled ? '1' : '0'))));
  }
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit && await isStrict()) return hit;
    try {
      const res = await fetch(r);
      if (res.status === 200) c.put(r, res.clone()).catch(() => {});
      return res;
    } catch (_) {
      return hit || (r.mode === 'navigate' ? await c.match('./index.html') : Response.error());
    }
  })());
});
