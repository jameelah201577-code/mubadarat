// يحفظ صفحات الموقع بعد فتحها لتعمل عند ضعف الاتصال، ويجلب الأحدث دائمًا عند توفر الإنترنت
const C = 'mubadarat-v19';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './moe.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range') || /\.(mp4|mp3)$/.test(new URL(r.url).pathname)) return;
  const net = (r.mode === 'navigate' || /\.html?$|\/$/.test(new URL(r.url).pathname)) ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r);
  e.respondWith(
    net.then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('./index.html')))
  );
});
