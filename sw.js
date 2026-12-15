/* HK CHAT service worker: bildirimler + hızlı açılış */
const CACHE = 'hk-v11';
const SHELL = ['./', 'index.html', 'style.css?v=11', 'app.js?v=11', 'calls.js?v=11', 'extras.js?v=11', 'social.js?v=11', 'media.js?v=11', 'reels.js?v=11', 'supabase.js', 'logo.svg', 'maskable.svg', 'icon-192.png', 'badge-72.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // ağ önce, çevrimdışıysa önbellek
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (er) { d = { title: 'HK CHAT', body: e.data?.text() || '' }; }
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cl.some(c => c.visibilityState === 'visible') && !d.call) return; // uygulama açıkken uygulama kendisi gösterir
    return self.registration.showNotification(d.title || 'HK CHAT', {
      body: d.body || '', icon: 'icon-192.png', badge: 'badge-72.png', tag: d.tag || d.chat, renotify: true,
      data: { chat: d.chat }, vibrate: d.call ? [400, 200, 400, 200, 400] : [120, 60, 120], requireInteraction: !!d.call
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const chat = e.notification.data?.chat;
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of cl) { if ('focus' in c) { await c.focus(); if (chat) c.postMessage({ chat }); return; } }
    return self.clients.openWindow(chat ? './?chat=' + encodeURIComponent(chat) : './');
  })());
});
