// EXPERIMENT for the iOS Home Screen viewport bug: on launch iOS can report a layout
// viewport one top-safe-area shorter than the screen (873 instead of 932 on an
// iPhone 14 Pro Max) and only corrects it after a scroll or rotation.
// This rewrites the viewport meta tag shortly after launch to make iOS recompute it,
// and logs the measured heights so the result can be read in the debug panel.

declare global {
  interface Window {
    __vhLog?: string[]
  }
}

function log(label: string): void {
  const entries = (window.__vhLog ??= [])
  entries.push(`${label}: ${window.innerHeight}`)
}

function nudge(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
  const original = meta?.getAttribute('content')
  if (!meta || !original) return
  meta.setAttribute('content', `${original}, minimum-scale=1`)
  requestAnimationFrame(() => meta.setAttribute('content', original))
}

export function initViewportNudge(): void {
  log('start')
  for (const delay of [50, 300, 800]) {
    window.setTimeout(() => {
      nudge()
      window.setTimeout(() => log(`+${delay}ms`), 50)
    }, delay)
  }
  window.setTimeout(() => log('+2000ms'), 2000)
}
