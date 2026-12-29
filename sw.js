// Lets the game open with no connection. Online, every file comes fresh from the site, so updates always win.
// The saved copy is only used when the page itself could not be reached, so old and new files are never mixed.
const CACHE = 'cde-1', FILES = ['./', 'style.css', 'manifest.webmanifest', 'icon.png', 'icons/icon-192.png',
  'js/main.js', 'js/engine.js', 'js/story.js', 'js/store.js', 'js/decor.js', 'js/party.js', 'js/cloud.js', 'js/scene.js', 'js/models.js', 'js/cars.js', 'js/lots.js', 'js/people.js',
  'vendor/three.min.js', 'vendor/fredoka-latin-600-normal.woff2', 'vendor/fredoka-latin-700-normal.woff2', 'vendor/nunito-latin-700-normal.woff2', 'vendor/nunito-latin-800-normal.woff2'];
let offline = false;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cde-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const saved = r => caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }));
async function get(req) {
  const page = req.mode === 'navigate', stop = new AbortController();
  if (!page && offline) { const hit = await saved(req); if (hit) return hit; }
  const wait = page ? setTimeout(() => stop.abort(), 8000) : 0; // a very slow connection counts as none
  try {
    const r = await fetch(req, page ? { signal: stop.signal } : undefined);
    if (page) offline = false;
    if (r.ok && r.status === 200 && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => { }); }
    return r;
  } catch (e) { const hit = await saved(req) || page && await saved('./'); if (!hit) throw e; if (page) offline = true; return hit; } finally { clearTimeout(wait); }
}
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/.well-known/')) return; e.respondWith(get(e.request)); });
