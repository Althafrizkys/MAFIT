import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { completeRestTimer, getActiveSession } from '../../../db/sessions.ts'
import { SETTING_WORKOUT_WAKE_LOCK, getSetting } from '../../../db/settings.ts'
import { t } from '../../../i18n/index.ts'
import { beep } from '../../../lib/beep.ts'
import { useWakeLock } from '../../../lib/wakeLock.ts'

/** Only beep if the app noticed the end on time, not minutes later after being reopened. */
const BEEP_WINDOW_MS = 5_000
/** Also the length of the `toast` animation in index.css. */
const NOTICE_MS = 5_000

/**
 * Runs on every screen while a workout is active: keeps the screen on (if enabled) and
 * signals "rest over" once, wherever the user is in the app.
 */
export function WorkoutBackground() {
  const state = useLiveQuery(async () => {
    const session = await getActiveSession()
    const wakeLock = (await getSetting(SETTING_WORKOUT_WAKE_LOCK)) !== 'off'
    return { sessionId: session?.id ?? null, timer: session?.restTimer ?? null, wakeLock }
  })
  const sessionId = state?.sessionId ?? null
  const endsAt = state?.timer?.status === 'running' ? state.timer.endsAt : null
  const [noticeAt, setNoticeAt] = useState<number | null>(null)

  useWakeLock(sessionId !== null && state?.wakeLock === true)

  useEffect(() => {
    if (sessionId === null || endsAt === null) return
    const id = sessionId
    const target = endsAt
    let attempted = false

    async function check() {
      if (attempted || Date.now() < target) return
      attempted = true
      const at = Date.now()
      // Only the caller that actually clears the stored timer signals, so it happens once.
      try {
        if (!(await completeRestTimer(id, target, at))) return
      } catch {
        attempted = false // try again on the next tick
        return
      }
      if (at - target < BEEP_WINDOW_MS) beep()
      setNoticeAt(at)
    }

    void check()
    const interval = window.setInterval(() => void check(), 250)
    const onVisibilityChange = () => void check()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [sessionId, endsAt])

  useEffect(() => {
    if (noticeAt === null) return
    const handle = window.setTimeout(() => setNoticeAt(null), NOTICE_MS)
    return () => window.clearTimeout(handle)
  }, [noticeAt])

  if (noticeAt === null) return null
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-50 flex justify-center px-5"
    >
      <p key={noticeAt} className="toast rounded-full bg-accent px-5 py-3 font-semibold text-accent-fg shadow-lg">
        {t('rest.over')}
      </p>
    </div>
  )
}
