// Service worker de l'appli installable : le site marche hors ligne.
// Changer CACHE à chaque mise en ligne pour vider l'ancienne copie.
const CACHE = 'chambre-v49';
const SHELL = ['./', 'index.html', 'style.css', 'favicon.svg', 'fonts/nunito.woff2', 'legal.html',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/donnees.js', 'js/sauvegarde.js', 'js/dessins/animaux.js', 'js/amitie.js', 'js/dessins/deco.js',
  'js/dessins/personnages.js', 'js/dessins/animations.js', 'js/boutique.js', 'js/succes.js', 'js/dessins/chambres.js',
  'js/dessins/vues.js', 'js/dessins/scene.js', 'js/son.js', 'js/minuteur.js', 'js/affichage.js',
  'js/fiches.js', 'js/ecrans.js', 'js/actions.js', 'js/salles.js', 'js/demarrage.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord (les mises à jour arrivent dès qu'on est en ligne), copie en cache sinon.
// Autres sites (Supabase) et sons/ (≈ 32 Mo, requêtes Range) : pas touchés, réseau seul.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.includes('/sons/')) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true })
    .then(hit => hit || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
