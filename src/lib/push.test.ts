import workerCode from '../../public/push-sw.js?raw'
import { describe, expect, it, vi } from 'vitest'
import { keyBytes, pushSupport, sameBytes } from './push.ts'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'

describe('push', () => {
  it('knows when the app has to be installed first', () => {
    expect(pushSupport({ hasPush: true, userAgent: IPHONE, touchPoints: 5 })).toBe('ready')
    expect(pushSupport({ hasPush: false, userAgent: IPHONE, touchPoints: 5 })).toBe('install')
    expect(pushSupport({ hasPush: false, userAgent: MAC, touchPoints: 5 })).toBe('install')
    expect(pushSupport({ hasPush: false, userAgent: MAC, touchPoints: 0 })).toBe('unsupported')
  })

  it('reads the server key and compares it with the one in use', () => {
    const bytes = keyBytes('-_8A')
    expect([...bytes]).toEqual([251, 255, 0])
    expect([...keyBytes('AQ')]).toEqual([1])
    expect(sameBytes(new Uint8Array([251, 255, 0]).buffer, bytes)).toBe(true)
    expect(sameBytes(new Uint8Array([251, 255, 1]).buffer, bytes)).toBe(false)
    expect(sameBytes(null, bytes)).toBe(false)
  })
})

/** Runs public/push-sw.js with a stand-in for the service worker. */
function openWorker(windows: { focus: () => Promise<void>; navigate: (url: string) => Promise<void> }[] = []) {
  const handlers = new Map<string, (event: unknown) => void>()
  const showNotification = vi.fn(async () => {})
  const openWindow = vi.fn(async () => {})
  const self = {
    addEventListener: (type: string, handler: (event: unknown) => void) => handlers.set(type, handler),
    registration: { showNotification },
    clients: { matchAll: async () => windows, openWindow },
  }
  new Function('self', workerCode)(self)
  async function fire(type: string, event: object) {
    let done: Promise<unknown> | undefined
    handlers.get(type)!({ ...event, waitUntil: (promise: Promise<unknown>) => (done = promise) })
    await done
  }
  return { fire, showNotification, openWindow }
}

describe('push-sw.js', () => {
  it('shows what was sent', async () => {
    const { fire, showNotification } = openWorker()
    await fire('push', { data: { json: () => ({ title: 'Halo', body: 'Isi', tag: 'test', path: '/progress' }) } })
    expect(showNotification).toHaveBeenCalledWith(
      'Halo',
      expect.objectContaining({ body: 'Isi', tag: 'test', data: { path: '/progress' } }),
    )
  })

  it('always shows something, or iOS cancels the subscription', async () => {
    const { fire, showNotification } = openWorker()
    await fire('push', { data: null })
    expect(showNotification).toHaveBeenCalledWith('MAFIT', expect.anything())
  })

  it('opens the screen, and never another website', async () => {
    const click = (path: unknown) => ({ notification: { close: () => {}, data: { path } } })
    const closed = openWorker()
    await closed.fire('notificationclick', click('/progress'))
    await closed.fire('notificationclick', click('https://example.com'))
    expect(closed.openWindow.mock.calls).toEqual([['/#/progress'], ['/']])

    const navigate = vi.fn(async () => {})
    const open = openWorker([{ focus: async () => {}, navigate }])
    await open.fire('notificationclick', click('/progress'))
    expect(navigate).toHaveBeenCalledWith('/#/progress')
    expect(open.openWindow).not.toHaveBeenCalled()
  })
})
