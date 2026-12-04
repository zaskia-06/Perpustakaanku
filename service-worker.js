const CACHE = 'pustaka-v5';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/storage.js', 'js/audio.js',
  'data/library.json', 'data/stories/hutan-ajaib.json', 'data/stories/si-kancil.json', 'data/stories/misi-bumi.json', 'assets/icon.svg'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.status === 200 && e.request.destination !== 'video') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
