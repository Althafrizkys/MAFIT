// Automatic app updates. The service worker (vite-plugin-pwa, `autoUpdate`) already
// downloads a new version in the background and takes over at once, but the page that is
// open keeps showing the old version until it is opened again. On an iPhone Home Screen
// app that can mean two launches after every release. This reloads the page once when
// the new version takes over, and looks for a new version whenever the app comes back to
// the foreground (a resumed iPhone app does not check by itself).

type Registration = { update: () => Promise<unknown> }

/** Only the browser pieces used here, so the logic can be tested without a browser. */
export type AutoUpdateDeps = {
  worker: {
    controller: unknown
    ready: Promise<Registration>
    addEventListener: (type: 'controllerchange', listener: () => void) => void
  }
  doc: {
    visibilityState: string
    addEventListener: (type: 'visibilitychange', listener: () => void) => void
  }
  reload: () => void
}

export function startAutoUpdate({ worker, doc, reload }: AutoUpdateDeps): void {
  // First ever install: nothing controlled this page, and the new worker claiming it is
  // not an update, so there is nothing to reload for.
  const hadController = worker.controller != null
  let reloading = false

  worker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return
    reloading = true
    reload()
  })

  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState !== 'visible') return
    // Offline, or the server is unreachable: the check fails quietly and the next
    // foreground tries again.
    worker.ready.then((registration) => registration.update()).catch(() => {})
  })
}
