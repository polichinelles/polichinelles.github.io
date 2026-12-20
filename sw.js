// Les Polichinelles - service worker
// Network first (players always get the latest version when online), cache as a fallback (works offline).
const CACHE = 'polichinelles-v111';
const CORE = ['./', 'avatar.html', 'berger.html', 'briques.html', 'course.html', 'elevage.html', 'defis.html', 'envol.html', 'farandole.html', 'index.html', 'jongleur.html', 'kart.html', 'loge.html', 'marche.html', 'oeufs.html', 'panier.html', 'bassecour.html', 'tri.html', 'sons/vache.mp3', 'sons/cochon.mp3', 'sons/mouton.mp3', 'sons/chevre.mp3', 'pass.html', 'potager.html', 'pyramide.html', 'roue.html', 'tape.html', 'tir.html', 'tracteur.html', 'traite.html', 'trampo.html', 'traversee.html', 'pass.js', 'ui.js', 'splash.js', 'three.module.min.js', 'manifest.webmanifest', 'logo-192.png', 'logo-512.png', 'logo-180.png', 'shots/berger.jpg', 'shots/briques.jpg', 'shots/course.jpg', 'shots/elevage.jpg', 'shots/envol.jpg', 'shots/farandole.jpg', 'shots/jongleur.jpg', 'shots/legend1.png', 'shots/legend2.png', 'shots/marche.jpg', 'shots/oeufs.jpg', 'shots/panier.jpg', 'shots/bassecour.jpg', 'shots/tri.jpg', 'shots/potager.jpg', 'shots/pyramide.jpg', 'shots/tape.jpg', 'shots/tir.jpg', 'shots/tracteur.jpg', 'shots/traite.jpg', 'shots/trampo.jpg', 'shots/traversee.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // leaderboard requests go straight to the network
  e.respondWith(
    // a weak signal (train, countryside) must not freeze the game: after 3.5 s the saved copy is used
    new Promise((ok, ko) => {
      const t = setTimeout(() => ko(new Error('slow')), 3500);
      fetch(req, { cache: 'no-store' }).then(res => {
        clearTimeout(t);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname === '/' ? './' : req, copy)) }
        ok(res);
      }, e => { clearTimeout(t); ko(e) });
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./') : fetch(req))))
  );
});
