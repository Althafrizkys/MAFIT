// Receives notifications. Loaded into the service worker that vite-plugin-pwa generates
// (vite.config.ts, importScripts); see docs/notifications-plan.md.

self.addEventListener('push', (event) => {
  let message = {}
  try {
    message = event.data.json()
  } catch {
    // Unreadable: still show something. iOS cancels the subscription of an app that
    // receives a push without showing a notification.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || 'MAFIT', {
      body: message.body || '',
      icon: '/pwa-192x192.png',
      // A newer notification of the same kind replaces the older one.
      tag: message.tag,
      data: { path: message.path },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const path = event.notification.data && event.notification.data.path
  // Only screens of this app; the app uses hash routes.
  const url = typeof path === 'string' && path.startsWith('/') ? `/#${path}` : '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
      const open = windows[0]
      if (!open) return self.clients.openWindow(url)
      await open.focus()
      return open.navigate(url).catch(() => undefined)
    }),
  )
})
