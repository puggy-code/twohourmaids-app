// Staff web app service worker (app.twohourmaids.com; module staff-notify, 2026-12-13). Shows a notification for each web push that
// dispatch-outbox sends (supabase/functions/_shared/webPush.ts webPushMessage) and opens the portal page it points to when tapped.
// Copied into dist-portal/ by scripts/build-portal.cjs. Caches nothing.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (_) { m = { body: e.data ? e.data.text() : '' }; }
  const title = m.title || 'Two Hour Maids';
  const opts = { body: m.body || '', icon: '/icon-192.png', badge: '/icon-192.png', data: { url: m.url || '/' } };
  if (m.tag) opts.tag = m.tag;
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) { await c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  })());
});
