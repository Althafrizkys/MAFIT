// iOS Home Screen apps can start with a viewport that is shorter than the screen
// (about one status-bar height missing at the bottom) until the first resize or
// scroll. CSS units (100%, 100vh, inset-0) inherit that error, so the app height
// is measured here and published as the CSS variable --app-height.
// In standalone mode the height is never smaller than the physical screen.

type StandaloneNavigator = Navigator & { standalone?: boolean }

function isStandalone(): boolean {
  return (
    (navigator as StandaloneNavigator).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches
  )
}

function measureHeight(): number {
  const inner = window.innerHeight
  if (!isStandalone()) return inner
  const portrait = window.innerHeight >= window.innerWidth
  const screenLong = Math.max(window.screen.width, window.screen.height)
  const screenShort = Math.min(window.screen.width, window.screen.height)
  return Math.max(inner, portrait ? screenLong : screenShort)
}

function syncHeight(): void {
  document.documentElement.style.setProperty('--app-height', `${measureHeight()}px`)
}

export function initViewportHeight(): void {
  syncHeight()
  window.addEventListener('resize', syncHeight)
  window.addEventListener('orientationchange', syncHeight)
  window.addEventListener('pageshow', syncHeight)
  document.addEventListener('visibilitychange', syncHeight)
  // The stale value can persist briefly after launch: measure again shortly after.
  window.setTimeout(syncHeight, 100)
  window.setTimeout(syncHeight, 500)
}
