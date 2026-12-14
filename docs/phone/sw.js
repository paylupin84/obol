// 오볼 폰 서비스 워커: 화면 껍데기는 먼저 캐시, 데이터(json)는 처음 쓸 때 캐시. 버전을 올리면 옛 캐시는 지운다.
const V = "obolphone-v28";
const SHELL = ["./", "index.html", "styles.css", "app.js", "pobview.js", "manifest.webmanifest", "icons/icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: "no-cache" }).then(res => {                       // 온라인이면 최신, 실패하면 캐시
    if (res && res.status === 200) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(h => h || caches.match("index.html"))));
});
