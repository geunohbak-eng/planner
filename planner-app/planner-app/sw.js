// 오프라인 캐시. 앱 파일은 캐시에서 바로 열고, 인터넷이 되면 뒤에서 새 버전을 받아 둔다.
const CACHE = 'planner-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const font = url.hostname === 'cdn.jsdelivr.net';
  if (!same && !font) return; // 노션 API 등은 건드리지 않는다
  e.respondWith(caches.open(CACHE).then(async cache => {
    const nav = req.mode === 'navigate';
    const hit = await cache.match(nav ? 'index.html' : req);
    const net = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(nav ? 'index.html' : req, res.clone());
      return res;
    }).catch(() => hit || Response.error());
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
