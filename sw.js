// ============================================================
//  SERVICE WORKER - CRUX działa bez internetu
//  Pliki aplikacji: najpierw sieć (zawsze świeża wersja), a gdy jej nie ma
//  lub odpowiada zbyt wolno - ostatnia zapisana kopia.
//  Nowy plik aplikacji trzeba dopisać do FILES (pilnuje tego tests/offline.test.js).
// ============================================================
const CACHE = 'crux-app';
const MEDIA = 'crux-media'; // fonty i grafiki potworów
const SLOW_MS = 4000;

const FILES = [
  'index.html',
  'gracze.html',
  'manifest.webmanifest',
  'css/01-variables.css',
  'css/02-base.css',
  'css/03-layout.css',
  'css/04-components.css',
  'css/05-bestiary.css',
  'css/06-combat.css',
  'css/07-players.css',
  'css/08-spells.css',
  'css/09-utilities.css',
  'css/10-responsive.css',
  'css/13-grimoire.css',
  'css/14-info.css',
  'css/15-battlemap.css',
  'css/16-player-view.css',
  'css/main.css',
  'data/monsters/cr-6.json',
  'data/monsters/cr-7.json',
  'data/monsters/cr-8.json',
  'data/monsters/index.json',
  'data/monsters/names-pl.json',
  'data/players/default-players.json',
  'data/spells/level-0.json',
  'data/spells/level-1.json',
  'data/spells/level-2.json',
  'data/spells/level-3.json',
  'data/spells/level-4.json',
  'data/spells/level-5.json',
  'data/spells/level-6.json',
  'data/spells/level-7.json',
  'data/spells/level-8.json',
  'data/spells/level-9.json',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/app.js',
  'js/config/data.js',
  'js/core/audio.js',
  'js/core/dice-3d.js',
  'js/core/dice.js',
  'js/core/install.js',
  'js/core/navigation.js',
  'js/core/popups.js',
  'js/core/storage.js',
  'js/core/timers.js',
  'js/modules/battlemap.js',
  'js/modules/combat.js',
  'js/modules/converter.js',
  'js/modules/distance.js',
  'js/modules/encounters.js',
  'js/modules/generators.js',
  'js/modules/grimoire.js',
  'js/modules/info.js',
  'js/modules/monsters.js',
  'js/modules/player-view.js',
  'js/modules/players.js',
  'js/modules/size.js',
  'js/modules/spell-data.js',
  'js/modules/spells.js',
  'js/modules/srd-pl.js',
  'js/modules/undo.js',
  'js/ui/a11y.js',
  'js/ui/canvas.js',
  'js/ui/player-screen.js',
  'js/ui/render.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('crux-') && k !== CACHE && k !== MEDIA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function appFile(event) {
  const request = event.request;
  const cache = await caches.open(CACHE);
  const saved = async () => (await cache.match(request, { ignoreSearch: true })) ||
    (request.mode === 'navigate' ? cache.match('index.html') : undefined);

  // no-cache: pytamy serwer, czy plik się zmienił, zamiast ufać pamięci przeglądarki
  const network = fetch(request.mode === 'navigate' ? request.url : request, { cache: 'no-cache' }).then(async (response) => {
    if (response.ok && !response.redirected) {
      const url = new URL(request.url);
      url.search = '';
      await cache.put(url.href, response.clone());
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));

  const slow = new Promise((resolve) => setTimeout(resolve, SLOW_MS)).then(saved);
  try {
    return (await Promise.race([network, slow])) || (await network);
  } catch (error) {
    const copy = await saved();
    if (copy) return copy;
    throw error;
  }
}

async function mediaFile(request) {
  const cache = await caches.open(MEDIA);
  const copy = await cache.match(request.url);
  if (copy) return copy;
  const response = await fetch(request.url, { mode: 'cors', credentials: 'omit' });
  if (response.ok) await cache.put(request.url, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(appFile(event));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) ||
      (url.hostname === 'www.dnd5eapi.co' && request.destination === 'image')) {
    event.respondWith(mediaFile(request));
  }
});
