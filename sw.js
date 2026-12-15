const CACHE = "uhlopriecka-v2";
const ASSETS = ["./", "index.html", "style.css", "calc.js", "app.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map((a) =>
    fetch(new Request(a, { cache: "reload" })).then((res) => { if (res.ok) return c.put(a, res); }).catch(() => {})
  ))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate" || req.destination === "document" || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  const store = (res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
  if (isPage) {
    // network-first for HTML, fall back to the cache when offline
    e.respondWith(fetch(req, { cache: "no-cache" }).then(store).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((h) => h || caches.match("index.html"))));
  } else {
    // stale-while-revalidate for the rest
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then(store).catch(() => hit);
      return hit || net;
    }));
  }
});
