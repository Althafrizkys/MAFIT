import { useEffect } from 'react'

export function isWakeLockSupported(): boolean {
  return typeof navigator !== 'undefined' && 'wakeLock' in navigator
}

/**
 * Keeps the screen on while `enabled` (docs/phase-2-plan.md, #27). The browser drops the
 * lock whenever the app is hidden, so it is requested again when the app becomes visible.
 * Failures (unsupported, denied, low battery) are ignored: the screen simply may turn off.
 */
export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || !isWakeLockSupported()) return
    let sentinel: WakeLockSentinel | null = null
    let disposed = false

    async function acquire() {
      if (disposed || sentinel || document.visibilityState !== 'visible') return
      try {
        const lock = await navigator.wakeLock.request('screen')
        if (disposed) {
          void lock.release()
          return
        }
        sentinel = lock
        lock.addEventListener('release', () => {
          if (sentinel === lock) sentinel = null
        })
      } catch {
        // Not allowed right now; try again on the next visibility change.
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') void acquire()
    }

    void acquire()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      void sentinel?.release()
      sentinel = null
    }
  }, [enabled])
}
