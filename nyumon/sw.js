// SAMURAI NYUMON の入口のページだけを覚える（アプリの中身は入口が Cache「nyumon-app-v1」に入れる。ここでは触らない）。
// 電波が無いときに入口を開けるようにするため。ほかのアプリ（field など）のキャッシュには触らない（名前は nyumon- で始める）。
const SHELL = 'nyumon-shell-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('nyumon-shell-') === 0 && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.mode !== 'navigate') return;
  const scope = new URL(self.registration.scope).pathname;
  const isShell = u.pathname === scope || u.pathname === scope + 'index.html';
  e.respondWith(
    fetch(e.request).then(r => {
      if (isShell && r.ok && r.status === 200) { const c2 = r.clone(); e.waitUntil(caches.open(SHELL).then(c => c.put('./', c2))); }
      return r;
    }).catch(() => caches.match('./', { ignoreSearch: true, cacheName: SHELL }).then(r => r || Response.error()))
  );
});
