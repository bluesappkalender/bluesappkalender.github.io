// Service worker: recebe as notificações push e mostra-as no telemóvel, mesmo com a app fechada.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const n = Number(d.unread) || 0;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'BLUES / VFL', {
      body: d.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png'
    }),
    // número vermelho no ícone da app (iPhone e Android)
    (n > 0 && self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge(n).catch(() => {}) : Promise.resolve()
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if ('focus' in c) { c.postMessage({ type: 'open-notifs' }); return c.focus(); }
    }
    return self.clients.openWindow('./?notifs=1');
  }));
});
