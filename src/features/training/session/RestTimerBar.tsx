import { useLiveQuery } from 'dexie-react-hooks'
import { Button } from '../../../components/ui/Button.tsx'
import { ProgressBar } from '../../../components/ui/ProgressRing.tsx'
import { getDefaultRestSeconds } from '../../../db/settings.ts'
import type { WorkoutSession } from '../../../db/types.ts'
import {
  DEFAULT_REST_SECONDS,
  adjustTimer,
  pauseTimer,
  remainingMs,
  resetTimer,
  resumeTimer,
  startTimer,
} from '../../../domain/restTimer.ts'
import type { RestTimer } from '../../../domain/restTimer.ts'
import { setRestTimer } from '../../../domain/sessionEdit.ts'
import { t } from '../../../i18n/index.ts'
import { unlockAudio } from '../../../lib/beep.ts'
import { formatCountdown } from '../../../lib/time.ts'
import { useNow } from '../../../lib/useNow.ts'

const STEP_MS = 15_000

/**
 * Rest timer pinned to the bottom of the workout screen, as a floating glass panel just
 * above the tab bar (docs/glass-ui-design.md, 4.5). "Rest over" is handled by WorkoutBackground.
 */
export function RestTimerBar({
  session,
  save,
}: {
  session: WorkoutSession
  save: (update: (session: WorkoutSession) => WorkoutSession) => void
}) {
  const now = useNow(250)
  const timer = session.restTimer
  // The "Start rest" button uses the default rest from Settings (PRD 13.34).
  const restSeconds = useLiveQuery(getDefaultRestSeconds) ?? DEFAULT_REST_SECONDS

  // Applies a timer change to the STORED timer (fresh data), at the moment of the tap.
  function change(update: (timer: RestTimer, at: number) => RestTimer | null) {
    unlockAudio()
    const at = Date.now()
    save((s) => (s.restTimer ? setRestTimer(s, update(s.restTimer, at)) : s))
  }

  if (!timer) {
    return (
      <div key="idle" className="appear glass-chrome sticky bottom-[calc(var(--tabbar-height)+var(--tabbar-bottom)+0.5rem)] z-10 rounded-[1.5rem] px-4 py-3">
        <Button
          variant="secondary"
          className="min-h-12 w-full"
          onClick={() => {
            unlockAudio()
            const at = Date.now()
            save((s) => setRestTimer(s, startTimer(restSeconds * 1000, at)))
          }}
        >
          {t('rest.start')} · {formatCountdown(restSeconds * 1000)}
        </Button>
      </div>
    )
  }

  const paused = timer.status === 'paused'
  // `now` can lag up to one tick behind the moment the timer started: never show more than the total.
  const remaining = Math.min(remainingMs(timer, now), timer.durationMs)
  const buttonClass = 'min-h-11 rounded-control border border-border px-1 text-sm font-semibold'

  return (
    <section
      key="running"
      aria-label={t('rest.title')}
      className="appear glass-chrome sticky bottom-[calc(var(--tabbar-height)+var(--tabbar-bottom)+0.5rem)] z-10 flex flex-col gap-2 rounded-[1.5rem] px-4 py-3"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{paused ? t('rest.paused') : t('rest.title')}</span>
        <span className="text-3xl font-bold tabular-nums">{formatCountdown(remaining)}</span>
      </div>
      <ProgressBar value={remaining} max={timer.durationMs} />
      <div className="grid grid-cols-5 gap-2">
        <button
          type="button"
          aria-label={t('rest.minus15Label')}
          className={buttonClass}
          onClick={() => change((tm, at) => adjustTimer(tm, -STEP_MS, at))}
        >
          −15s
        </button>
        <button
          type="button"
          aria-label={t('rest.plus15Label')}
          className={buttonClass}
          onClick={() => change((tm, at) => adjustTimer(tm, STEP_MS, at))}
        >
          +15s
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            change((tm, at) => (tm.status === 'paused' ? resumeTimer(tm, at) : pauseTimer(tm, at)))
          }
        >
          {paused ? t('rest.resume') : t('rest.pause')}
        </button>
        <button type="button" className={buttonClass} onClick={() => change((tm, at) => resetTimer(tm, at))}>
          {t('rest.reset')}
        </button>
        <button type="button" className={buttonClass} onClick={() => change(() => null)}>
          {t('rest.skip')}
        </button>
      </div>
    </section>
  )
}
