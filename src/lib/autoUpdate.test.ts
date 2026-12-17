import { describe, expect, it, vi } from 'vitest'
import { startAutoUpdate } from './autoUpdate.ts'

/** Fake browser pieces. `controller` is what controls the page when it first loads. */
function setup({ controller, update }: { controller: unknown; update?: () => Promise<unknown> }) {
  const workerListeners: (() => void)[] = []
  const docListeners: (() => void)[] = []
  const doc = {
    visibilityState: 'visible' as string,
    addEventListener: (_type: 'visibilitychange', listener: () => void) => void docListeners.push(listener),
  }
  const updateFn = vi.fn(update ?? (() => Promise.resolve()))
  const reload = vi.fn()
  startAutoUpdate({
    worker: {
      controller,
      ready: Promise.resolve({ update: updateFn }),
      addEventListener: (_type: 'controllerchange', listener: () => void) => void workerListeners.push(listener),
    },
    doc,
    reload,
  })
  return {
    doc,
    reload,
    update: updateFn,
    controllerChanged: () => workerListeners.forEach((listener) => listener()),
    visibilityChanged: () => docListeners.forEach((listener) => listener()),
  }
}

/** Lets the `ready.then(...)` chain run. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('startAutoUpdate', () => {
  it('reloads once when a new version takes over a page that already had one', () => {
    const app = setup({ controller: {} })
    app.controllerChanged()
    app.controllerChanged()
    expect(app.reload).toHaveBeenCalledTimes(1)
  })

  it('does not reload on the very first install (nothing was controlling the page)', () => {
    const app = setup({ controller: null })
    app.controllerChanged()
    expect(app.reload).not.toHaveBeenCalled()
  })

  it('checks for a new version when the app comes back to the foreground', async () => {
    const app = setup({ controller: {} })
    app.visibilityChanged()
    await flush()
    expect(app.update).toHaveBeenCalledTimes(1)
  })

  it('does not check while the app goes to the background', async () => {
    const app = setup({ controller: {} })
    app.doc.visibilityState = 'hidden'
    app.visibilityChanged()
    await flush()
    expect(app.update).not.toHaveBeenCalled()
  })

  it('stays quiet when the check fails, for example while offline', async () => {
    const app = setup({ controller: {}, update: () => Promise.reject(new TypeError('Failed to fetch')) })
    app.visibilityChanged()
    await flush()
    expect(app.update).toHaveBeenCalledTimes(1)
    expect(app.reload).not.toHaveBeenCalled()
  })
})
