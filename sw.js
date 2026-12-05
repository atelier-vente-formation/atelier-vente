// Atelier vente : fonctionnement hors connexion
const CACHE = "atelier-vente-2026-12-05-6";
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "livret-atelier-vente.pdf",
  "verifier-atelier-vente.pdf",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "fonts/fraunces-600.woff2",
  "fonts/fraunces-700.woff2",
  "fonts/nunito-sans-400.woff2",
  "fonts/nunito-sans-600.woff2",
  "fonts/nunito-sans-700.woff2",
  "fonts/nunito-sans-800.woff2"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // Page : la version en ligne d'abord, la copie enregistrée si pas de connexion
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put("index.html", copy));
        return res;
      }).catch(() => caches.match("index.html"))
    );
    return;
  }
  // Fichiers (polices, icônes, livret) : la copie enregistrée d'abord
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }))
  );
});
