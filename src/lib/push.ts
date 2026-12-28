// Notifications on this device (docs/notifications-plan.md). Turning them on asks the phone
// for permission, and stores the address its push service gives out in this account on
// Supabase. The receiving side is public/push-sw.js, the sender supabase/functions.
import { getLocale } from '../i18n/index.ts'
import { base64ToBytes } from './base64.ts'
import { getSupabase } from './supabaseClient.ts'

/** install: iPhone Safari, where notifications only work from the Home Screen. */
export type PushSupport = 'ready' | 'install' | 'unsupported'
/** setup: the server has no key yet. gone: the phone's address no longer works. */
export type PushProblem = 'denied' | 'offline' | 'setup' | 'gone' | 'failed'
export type PushResult = { ok: true } | { ok: false; problem: PushProblem }

export function pushSupport(device: { hasPush: boolean; userAgent: string; touchPoints: number }): PushSupport {
  if (device.hasPush) return 'ready'
  // An iPad says it is a Mac, but a Mac has no touch screen.
  const apple = /iPhone|iPad|iPod/.test(device.userAgent) || (/Macintosh/.test(device.userAgent) && device.touchPoints > 1)
  return apple ? 'install' : 'unsupported'
}

export function pushSupportHere(): PushSupport {
  return pushSupport({
    hasPush: 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
    userAgent: navigator.userAgent,
    touchPoints: navigator.maxTouchPoints,
  })
}

/** The server's key as the browser wants it: base64url text to bytes. */
export function keyBytes(key: string): Uint8Array<ArrayBuffer> {
  const base64 = key.replaceAll('-', '+').replaceAll('_', '/')
  return new Uint8Array(base64ToBytes(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')))
}

export function sameBytes(a: ArrayBuffer | null | undefined, b: Uint8Array): boolean {
  if (!a || a.byteLength !== b.length) return false
  return new Uint8Array(a).every((byte, i) => byte === b[i])
}

class Problem extends Error {
  readonly problem: PushProblem
  constructor(problem: PushProblem) {
    super(problem)
    this.problem = problem
  }
}

function failure(error: unknown): PushResult {
  if (error instanceof Problem) return { ok: false, problem: error.problem }
  return { ok: false, problem: navigator.onLine === false ? 'offline' : 'failed' }
}

async function callServer(body: Record<string, string>): Promise<{ key?: string; sent?: boolean }> {
  const { data, error } = await (await getSupabase()).functions.invoke('notifications', { body })
  if (error) throw error
  if (data.problem === 'setup' || data.problem === 'gone') throw new Problem(data.problem)
  if (data.problem) throw new Problem('failed')
  return data
}

async function currentSubscription(): Promise<PushSubscription | null> {
  if (pushSupportHere() !== 'ready') return null
  // Not `ready`: that waits forever where no service worker is installed.
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

/** Whether this device is signed up, both in the browser and in the signed-in account. */
export async function isPushOn(): Promise<boolean> {
  const subscription = await currentSubscription()
  if (!subscription || Notification.permission !== 'granted') return false
  const { data, error } = await (await getSupabase())
    .from('push_devices')
    .select('endpoint')
    .eq('endpoint', subscription.endpoint)
    .maybeSingle()
  // Offline: trust the browser rather than showing it as off.
  return error ? true : data !== null
}

/** Call straight from a tap: iOS only asks for permission then. */
export async function turnOnPush(): Promise<PushResult> {
  try {
    if ((await Notification.requestPermission()) !== 'granted') throw new Problem('denied')
    const key = keyBytes((await callServer({ action: 'key' })).key ?? '')
    const registration = await navigator.serviceWorker.getRegistration()
    if (!registration) throw new Problem('failed')

    let subscription = await registration.pushManager.getSubscription()
    // Signed up with an older key: the server can no longer send to it.
    if (subscription && !sameBytes(subscription.options.applicationServerKey, key)) {
      await subscription.unsubscribe()
      subscription = null
    }
    subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })

    const { endpoint, keys } = subscription.toJSON()
    const { error } = await (await getSupabase()).from('push_devices').upsert({
      endpoint,
      p256dh: keys?.p256dh,
      auth: keys?.auth,
      language: getLocale(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
    if (error) throw error
    return { ok: true }
  } catch (error) {
    return failure(error)
  }
}

export async function sendTestPush(): Promise<PushResult> {
  try {
    const subscription = await currentSubscription()
    if (!subscription) throw new Problem('gone')
    await callServer({ action: 'test', endpoint: subscription.endpoint })
    return { ok: true }
  } catch (error) {
    return failure(error)
  }
}

/**
 * Stops notifications on this device, also before signing out. When the server cannot be
 * reached the address stops working anyway, and the sender deletes it at the next try.
 */
export async function turnOffPush(): Promise<void> {
  const subscription = await currentSubscription()
  if (!subscription) return
  await Promise.allSettled([
    getSupabase().then((supabase) => supabase.from('push_devices').delete().eq('endpoint', subscription.endpoint)),
    subscription.unsubscribe(),
  ])
}
