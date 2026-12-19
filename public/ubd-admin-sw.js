// UBD admin: push reminders only (no caching, no fetch handling).
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'UBD', {
      body: data.body || '',
      icon: 'https://i.imgur.com/ESL8NlL.png',
      badge: 'https://i.imgur.com/ESL8NlL.png',
      tag: data.tag || 'ubd-admin',
      renotify: true,
      data: { url: data.url || '/' },
    }),
  );
});

// Tap: focus an open admin tab if there is one, otherwise open the admin.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const sent = new URL(event.notification?.data?.url || '/', self.location.origin);
  const target = new URL(`${sent.pathname}${sent.search}`, self.location.origin);
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const tab = open.find((c) => new URL(c.url).pathname === target.pathname);
      if (tab) {
        await tab.focus().catch(() => {});
        if ('navigate' in tab) await tab.navigate(target.href).catch(() => {});
        return;
      }
      await self.clients.openWindow(target.href);
    })(),
  );
});
