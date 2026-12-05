/* WENA service worker — app shell cache + offline fallback.
   Bump VERSION whenever you deploy changes to cached files. */
const VERSION = "wena-v1";
const CORE = [
  "./", "index.html", "offline.html", "manifest.webmanifest",
  "css/style.css", "css/responsive.css", "css/motion.css", "css/content.css", "css/about.css",
  "js/main.js", "js/motion.js", "js/pwa.js",
  "assets/fonts/abnes.otf", "assets/fonts/abnes.ttf",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;   // Firebase, fonts, X widget, analytics: never intercepted
  if (req.mode === "navigate") {                                          // pages: network first, cache, then offline page
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match("offline.html"))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {                         // assets: stale-while-revalidate
    const net = fetch(req).then((r) => { if (r && r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
