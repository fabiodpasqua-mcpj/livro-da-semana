/* Entrelinhas: abre sem internet e pega a versao nova sempre que ha rede */
const VERSION = "entrelinhas-4-0-1";
const COVERS = "capas";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/entrelinhas-192.png", "icons/entrelinhas-512.png", "icons/entrelinhas-apple.png",
  "fonts/lexend-latin-400-normal.woff2", "fonts/lexend-latin-500-normal.woff2", "fonts/lexend-latin-600-normal.woff2", "fonts/lexend-latin-700-normal.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== COVERS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r, { cache: "no-cache" }).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put("index.html", copy))); }
      return res;
    }).catch(() => caches.match("index.html")));
    return;
  }
  if (new URL(r.url).origin === location.origin) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(r, copy))); }
      return res;
    })));
    return;
  }
  if (r.destination === "image") {
    e.respondWith(caches.open(COVERS).then(c => c.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok || res.type === "opaque") c.put(r, res.clone());
      return res;
    }))));
  }
});
