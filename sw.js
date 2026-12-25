// オフラインで あそべるように ファイルを ほぞん
// ページ（html/js/json）は ネットが つながる ときは いつも さいしんを とりにいき、つながらない ときだけ ほぞんした ものを つかう
const CACHE = "fuyuyasumin-v11";
const FILES = ["./", "index.html", "game.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const path = new URL(req.url).pathname;
  const isPage = req.mode === "navigate" || /\.(html|js|json)$/.test(path) || path.endsWith("/");
  if (isPage) {
    const net = fetch(req, { cache: "no-store" }).then(r => {
      if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    });
    const fallback = () => caches.match(req, { ignoreSearch: true }).then(r => r || net);
    const timeout = new Promise((_, rej) => setTimeout(() => rej("slow"), 4000));
    e.respondWith(Promise.race([net, timeout]).catch(fallback));
  } else {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
  }
});
