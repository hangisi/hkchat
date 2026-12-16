/* HK CHAT service worker: bildirimler + hızlı açılış */
const CACHE = 'hk-v19';
const SHELL = ['./', 'index.html', 'style.css?v=19', 'app.js?v=19', 'calls.js?v=19', 'extras.js?v=19', 'social.js?v=19', 'media.js?v=19', 'reels.js?v=19', 'more.js?v=19', 'fx.js?v=19', 'supabase.js', 'logo.svg', 'maskable.svg', 'icon-192.png', 'badge-72.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Parçalı büyük dosyalar: ./big/<yol>?n=&s=&ps=&t= → depodaki <yol>.000, .001… parçalarını birleştirip tek dosya gibi sunar (Range / ileri sarma dahil) */
const STORE = 'https://ehrdaknckyduayrulydf.supabase.co/storage/v1/object/public/media/';
function bigFile(req, u) {
  const base = new URL('big/', self.registration.scope).pathname;
  const path = decodeURIComponent(u.pathname.slice(base.length));
  const n = +u.searchParams.get('n'), size = +u.searchParams.get('s'), ps = +u.searchParams.get('ps'), type = u.searchParams.get('t') || 'application/octet-stream';
  if (!n || !size || !ps || !/^[\w-]+\/[\w.-]+$/.test(path)) return new Response('bad', { status: 400 });
  let a = 0, b = size - 1, partial = false;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (m) {
    partial = true;
    if (m[1] === '') { a = Math.max(0, size - +m[2]); } else { a = +m[1]; if (m[2] !== '') b = Math.min(size - 1, +m[2]); }
    if (a >= size || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  let pos = a, cur = null;
  const stream = new ReadableStream({
    async pull(ctl) {
      try {
        while (true) {
          if (!cur) {
            if (pos > b) return ctl.close();
            const i = Math.floor(pos / ps), off = pos - i * ps, end = Math.min(b, (i + 1) * ps - 1) - i * ps;
            const r = await fetch(STORE + path + '.' + String(i).padStart(3, '0'), { headers: { Range: `bytes=${off}-${end}` } });
            if (!r.ok) throw new Error('part ' + r.status);
            let skip = r.status === 200 ? off : 0, want = end - off + 1;
            const rd = r.body.getReader();
            cur = { rd, skip, want };
          }
          const { done, value } = await cur.rd.read();
          if (done) { cur = null; continue; }
          let v = value;
          if (cur.skip) { const k = Math.min(cur.skip, v.length); v = v.subarray(k); cur.skip -= k; }
          if (v.length > cur.want) v = v.subarray(0, cur.want);
          cur.want -= v.length; pos += v.length;
          if (cur.want <= 0) { try { cur.rd.cancel(); } catch (er) { } cur = null; }
          if (v.length) return ctl.enqueue(v);
        }
      } catch (er) { ctl.error(er); }
    },
    cancel() { try { cur?.rd.cancel(); } catch (er) { } }
  });
  const h = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(b - a + 1), 'Cache-Control': 'no-store' };
  if (partial) h['Content-Range'] = `bytes ${a}-${b}/${size}`;
  return new Response(stream, { status: partial ? 206 : 200, headers: h });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith(new URL('big/', self.registration.scope).pathname)) return e.respondWith(bigFile(e.request, u));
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
