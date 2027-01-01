// Hält die App offline verfügbar. Ausgeliefert wird immer aus dem Cache (schnell, auch ohne Empfang).
// VERSION bei jeder Änderung an der App erhöhen: Erst dann lädt das Handy die neuen Dateien,
// und zwar beim Öffnen im Hintergrund. Sichtbar sind sie beim Öffnen danach. Trainingsdaten sind davon nicht betroffen.
const VERSION = 'v34';
const DATEIEN = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'js/app.js', 'js/uebungen.js', 'js/regeln.js', 'js/speicher.js', 'js/fortschritt.js', 'js/mobilitaet.js',
  'js/startwerte.js', 'js/planung.js',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== VERSION) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET') return;
  ev.respondWith(caches.match(ev.request, { ignoreSearch: true }).then((treffer) => treffer ?? fetch(ev.request)));
});
