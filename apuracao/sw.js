// Apuração: funciona sem internet depois da primeira abertura.
const CACHE = 'apuracao-2027a-v4';
const BASE = '/Gastos-Casa/apuracao/';
const FILES = [BASE, BASE + 'index.html', BASE + 'manifest.json', BASE + 'icon-180.png', BASE + 'icon-192.png', BASE + 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('apuracao-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isFont && !url.pathname.startsWith(BASE)) return;
  // Rede primeiro (pega versões novas), cache quando estiver sem internet.
  e.respondWith(
    fetch(isFont ? e.request : e.request.url, isFont ? undefined : {cache:'no-store', credentials:'same-origin'})
      .then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match(BASE + 'index.html')))
  );
});
