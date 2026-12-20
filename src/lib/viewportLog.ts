// TEMPORARY (2026-12-20): measurements for the iOS Home Screen viewport bug, where the app
// gets one status bar less height than the screen. Delete this file, ViewportCheck.tsx and
// their two uses (main.tsx, ProfilePage.tsx) once the numbers are in.

const MAX_ENTRIES = 12

const log: string[] = []
let last = ''

function sample(): void {
  const vv = window.visualViewport
  const now = [window.innerHeight, Math.round(vv?.height ?? -1), Math.round(vv?.offsetTop ?? -1), Math.round(window.scrollY)].join(' / ')
  if (now === last) return
  last = now
  log.push(`${(performance.now() / 1000).toFixed(1)}s: ${now}`)
  // Keep the launch value and the latest changes.
  if (log.length > MAX_ENTRIES) log.splice(1, 1)
}

/** Records the heights from launch on, each time one of them changes. */
export function startViewportLog(): void {
  sample()
  window.setInterval(sample, 250)
}

export function viewportLog(): readonly string[] {
  return log
}
