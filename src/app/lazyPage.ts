import { lazy } from 'react'
import type { ComponentType } from 'react'

const RELOAD_KEY = 'mafit.chunkReload'

/**
 * A page loaded on first visit instead of with the app, so the first screen opens
 * faster. All page files are still precached by the service worker, so this works offline.
 *
 * Right after a new version is deployed, an open app can ask for a page file that no
 * longer exists. Then the app reloads once to pick up the new version; the flag stops a
 * reload loop if the file is missing for another reason.
 */
export function lazyPage<M extends Record<string, unknown>, K extends keyof M>(
  load: () => Promise<M>,
  name: K,
) {
  return lazy(async () => {
    try {
      const module = await load()
      sessionStorage.removeItem(RELOAD_KEY)
      return { default: module[name] as ComponentType }
    } catch (error) {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, '1')
        window.location.reload()
        // Keep Suspense waiting while the page reloads.
        return new Promise<never>(() => {})
      }
      throw error
    }
  })
}
