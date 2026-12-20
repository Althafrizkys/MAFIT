import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { LinkList } from '../../components/ui/LinkList.tsx'
import { MotionList } from '../../components/ui/MotionList.tsx'
import { db } from '../../db/db.ts'
import { getActiveRoutine, markRestDayDone } from '../../db/routines.ts'
import { getActiveSession, startSession } from '../../db/sessions.ts'
import type { Exercise, Routine, RoutineDay } from '../../db/types.ts'
import { plannedDay, weekdayIndex } from '../../domain/schedule.ts'
import { supersetLabels } from '../../domain/superset.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { formatExerciseTarget, formatStarted } from './format.ts'
import { SupersetBadge } from './superset.tsx'
import { WEEKDAY_KEYS } from './routines/weekdays.ts'

const primaryLinkClass =
  'inline-flex min-h-12 items-center justify-center rounded-control bg-accent px-4 font-semibold text-accent-fg'

export function TrainingPage() {
  const navigate = useNavigate()
  const today = todayString()
  const data = useLiveQuery(async () => {
    const [session, routine] = await Promise.all([getActiveSession(), getActiveRoutine()])
    const ids = routine ? [...new Set(routine.days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))] : []
    const found = await db.exercises.bulkGet(ids)
    const names = new Map(found.filter((e): e is Exercise => e !== undefined).map((e) => [e.id, e]))
    return { session: session ?? null, routine: routine ?? null, names }
  })
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [showOtherDays, setShowOtherDays] = useState(false)

  if (data === undefined) return null
  const { session, routine, names } = data

  async function start(input: { title: string; routine?: Routine; day?: RoutineDay }) {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      await startSession(input)
      navigate('/training/session')
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  const links = [
    { to: '/training/routines', title: t('training.routines'), description: t('training.routinesDescription') },
    { to: '/training/exercises', title: t('training.exercises'), description: t('training.exercisesDescription') },
    { to: '/training/history', title: t('training.history'), description: t('training.historyDescription') },
    { to: '/training/muscles', title: t('muscleWeek.title'), description: t('muscleWeek.description') },
    { to: '/training/plates', title: t('plates.title'), description: t('plates.description') },
  ]

  return (
    <Page title={t('training.title')}>
      {session ? (
        <Card className="flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold text-secondary">{t('training.inProgress')}</p>
            <p className="text-xl font-bold">{session.title}</p>
            <p className="text-sm text-secondary">
              {formatStarted(session, today)}
            </p>
          </div>
          <Link to="/training/session" className={primaryLinkClass}>
            {t('training.resume')}
          </Link>
        </Card>
      ) : routine ? (
        <RoutineCard
          routine={routine}
          today={today}
          names={names}
          busy={busy}
          showOtherDays={showOtherDays}
          onToggleOtherDays={() => setShowOtherDays((v) => !v)}
          onStart={(day) => void start({ title: day.name, routine, day })}
          onRestDone={() => {
            setFailed(false)
            markRestDayDone(routine.id).catch(() => setFailed(true))
          }}
        />
      ) : (
        <>
          <EmptyState title={t('training.noRoutineTitle')} description={t('training.noRoutineDescription')} />
          <Link to="/training/routines" className={primaryLinkClass}>
            {t('training.createRoutine')}
          </Link>
        </>
      )}

      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('training.failed')}
        </p>
      )}

      {!session && (
        <Button
          variant="secondary"
          disabled={busy}
          className="min-h-12 disabled:opacity-60"
          onClick={() => void start({ title: t('session.emptyWorkoutTitle') })}
        >
          {t('training.startEmpty')}
        </Button>
      )}

      <LinkList items={links} />
    </Page>
  )
}

function RoutineCard({
  routine,
  today,
  names,
  busy,
  showOtherDays,
  onToggleOtherDays,
  onStart,
  onRestDone,
}: {
  routine: Routine
  today: string
  names: Map<string, Exercise>
  busy: boolean
  showOtherDays: boolean
  onToggleOtherDays: () => void
  onStart: (day: RoutineDay) => void
  onRestDone: () => void
}) {
  const unit = useUnits().weight
  const planned = plannedDay(routine, today)
  const isRotation = routine.scheduleMode === 'rotation'
  const workoutDays = routine.days.filter((d) => !d.isRest)
  const when = isRotation
    ? t('training.next')
    : `${t('training.today')}, ${t(`weekday.${WEEKDAY_KEYS[weekdayIndex(today)]!}`)}`

  return (
    <Card className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-secondary">
        {t('training.activeRoutine')}: {routine.name}
      </p>

      {planned.kind === 'empty' && (
        <>
          <p>{t('training.noDays')}</p>
          <Link to={`/training/routines/${routine.id}`} className={primaryLinkClass}>
            {t('training.editRoutine')}
          </Link>
        </>
      )}

      {planned.kind === 'workout' && (
        <>
          <p className="text-xl font-bold">
            {when}: {planned.day.name}
          </p>
          {planned.day.exercises.length === 0 ? (
            <p className="text-sm text-secondary">{t('training.dayNoExercises')}</p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {planned.day.exercises.map((row) => (
                <li key={row.id} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">
                    <SupersetBadge label={supersetLabels(planned.day.exercises).get(row.id)} />
                    {names.get(row.exerciseId)?.name ?? t('routines.unknownExercise')}
                  </span>
                  <span className="shrink-0 text-secondary">
                    {formatExerciseTarget(names.get(row.exerciseId)?.type ?? 'weighted', row, unit)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button disabled={busy} className="min-h-12 disabled:opacity-60" onClick={() => onStart(planned.day)}>
            {t('training.start')}
          </Button>
        </>
      )}

      {planned.kind === 'rest' && (
        <>
          <p className="text-xl font-bold">
            {when}: {t('training.restDay')}
          </p>
          <p className="text-sm text-secondary">
            {isRotation ? t('training.restNoteRotation') : t('training.restNoteWeekly')}
          </p>
          {isRotation && (
            <Button variant="secondary" className="min-h-12" onClick={onRestDone}>
              {t('training.restDone')}
            </Button>
          )}
        </>
      )}

      {workoutDays.length > 0 && planned.kind !== 'empty' && (
        <div>
          <button
            type="button"
            aria-expanded={showOtherDays}
            onClick={onToggleOtherDays}
            className="min-h-11 self-start font-semibold text-accent-ink"
          >
            {showOtherDays ? t('training.hideOtherDays') : t('training.otherDay')}
          </button>
          <MotionList clip>
            {showOtherDays && (
              <div className="flex flex-col gap-2 pt-3">
                {workoutDays.map((day) => (
                  <Button key={day.id} variant="secondary" disabled={busy} onClick={() => onStart(day)}>
                    {day.name}
                  </Button>
                ))}
              </div>
            )}
          </MotionList>
        </div>
      )}
    </Card>
  )
}
