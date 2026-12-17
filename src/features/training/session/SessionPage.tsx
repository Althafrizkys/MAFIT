import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { IconButton } from '../../../components/ui/IconButton.tsx'
import { LiveNumberInput, LiveTextInput } from '../../../components/ui/LiveInput.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import {
  discardSession,
  finishSession,
  getActiveSession,
  getLastPerformance,
  toSessionExercise,
  updateSession,
} from '../../../db/sessions.ts'
import type { LastPerformance } from '../../../db/sessions.ts'
import { db } from '../../../db/db.ts'
import { SETTING_WORKOUT_WAKE_LOCK, getSetting, setSetting } from '../../../db/settings.ts'
import type { SessionExercise, SessionSet, WorkoutSession } from '../../../db/types.ts'
import {
  addExercise,
  addSet,
  copyLastSets,
  moveExercise,
  removeExercise,
  removeSet,
  toggleSetDone,
  updateSet,
} from '../../../domain/sessionEdit.ts'
import { countUndoneSets, setLabels, workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import { unlockAudio } from '../../../lib/beep.ts'
import { todayString } from '../../../lib/date.ts'
import { formatClockTime, formatElapsed, formatLongDate } from '../../../lib/time.ts'
import { displayWeight, kgToLb, toKg } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { useNow } from '../../../lib/useNow.ts'
import { isWakeLockSupported } from '../../../lib/wakeLock.ts'
import { ExercisePicker } from '../exercises/ExercisePicker.tsx'
import { formatLastPerformance, formatStarted, formatTarget, isFromEarlierDay } from '../format.ts'
import { RestTimerBar } from './RestTimerBar.tsx'

type Save = (update: (session: WorkoutSession) => WorkoutSession) => void

export function SessionPage() {
  const data = useLiveQuery(async () => {
    const session = await getActiveSession()
    if (!session) return null
    const last = new Map<string, LastPerformance | null>()
    for (const exerciseId of new Set(session.exercises.map((e) => e.exerciseId))) {
      last.set(exerciseId, await getLastPerformance(exerciseId, session.id))
    }
    const wakeLock = (await getSetting(SETTING_WORKOUT_WAKE_LOCK)) !== 'off'
    return { session, last, wakeLock }
  })

  if (data === undefined) return null
  if (data === null) return <Navigate to="/training" replace />
  return <SessionView session={data.session} last={data.last} wakeLock={data.wakeLock} />
}

const NO_LAST = new Map<string, LastPerformance | null>()

/**
 * Corrects a finished workout with the same editor (docs/ux-refinement-plan-batch-3.md, Q2).
 * Date and times stay; records and volume follow because they are computed from history.
 */
export function EditSessionPage() {
  const { sessionId } = useParams()
  const session = useLiveQuery(
    async () => (sessionId ? ((await db.workoutSessions.get(sessionId)) ?? null) : null),
    [sessionId],
  )
  if (session === undefined) return null
  if (session === null) return <Navigate to="/training/history" replace />
  if (session.status === 'active') return <Navigate to="/training/session" replace />
  return <SessionView session={session} last={NO_LAST} wakeLock={false} editing />
}

function SessionView({
  session,
  last,
  wakeLock,
  editing = false,
}: {
  session: WorkoutSession
  last: Map<string, LastPerformance | null>
  wakeLock: boolean
  /** A finished workout: no timers, no Finish or Discard, no "Last time". */
  editing?: boolean
}) {
  const navigate = useNavigate()
  const [picking, setPicking] = useState(false)
  const [failed, setFailed] = useState(false)
  const [finishArmed, setFinishArmed] = useState(false)
  const [busy, setBusy] = useState(false)

  // Every change is saved immediately and applied in order on the stored session.
  const save: Save = (update) => {
    setFailed(false)
    updateSession(session.id, update).catch(() => setFailed(true))
  }

  const undone = countUndoneSets(session.exercises)
  const totals = workoutTotals(session.exercises)
  const needsConfirm = undone > 0 || totals.sets === 0
  const detailPath = `/training/history/${session.id}`
  // Finish was forgotten on an earlier day: say so instead of showing an elapsed time of days.
  const fromEarlierDay = !editing && isFromEarlierDay(session, todayString())
  const finishId = useId()

  async function leave(action: () => Promise<void>, to: string) {
    setBusy(true)
    setFailed(false)
    try {
      await action()
      navigate(to, { replace: true })
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <Page title={session.title} backTo={editing ? detailPath : '/training'}>
      {editing ? (
        <p className="-mt-3 text-sm text-secondary">
          {session.routineName ? `${session.routineName} · ` : ''}
          {formatLongDate(session.date)} · {formatClockTime(session.startedAt)}
          <span className="block">{t('session.editNote')}</span>
        </p>
      ) : (
        <p className="-mt-3 text-sm text-secondary">
          {session.routineName ? `${session.routineName} · ` : ''}
          {formatStarted(session, todayString())}
          {!fromEarlierDay && (
            <>
              {' · '}
              <ElapsedTime startedAt={session.startedAt} />
            </>
          )}
        </p>
      )}

      {fromEarlierDay && (
        <div role="status" className="flex flex-col gap-1 rounded-control border border-border bg-surface p-3 text-sm">
          <p className="font-semibold">⚠ {t('session.earlierDayTitle')}</p>
          <p className="text-secondary">{t('session.earlierDayNote')}</p>
          <button
            type="button"
            onClick={() => document.getElementById(finishId)?.scrollIntoView({ block: 'center' })}
            className="-ml-1 inline-flex min-h-11 items-center self-start px-1 font-semibold text-accent-ink"
          >
            {t('session.earlierDayAction')} ↓
          </button>
        </div>
      )}

      {session.exercises.length === 0 && (
        <EmptyState title={t('session.emptyTitle')} description={t('session.emptyDescription')} />
      )}

      {session.exercises.map((exercise, index) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          index={index}
          count={session.exercises.length}
          last={last.get(exercise.exerciseId) ?? null}
          editing={editing}
          save={save}
        />
      ))}

      <Button variant="secondary" className="min-h-12" onClick={() => setPicking(true)}>
        + {t('session.addExercise')}
      </Button>

      {!editing && isWakeLockSupported() && (
        <button
          type="button"
          role="switch"
          aria-checked={wakeLock}
          onClick={() => void setSetting(SETTING_WORKOUT_WAKE_LOCK, wakeLock ? 'off' : 'on')}
          className="flex min-h-14 items-center justify-between gap-3 rounded-control border border-border bg-surface px-4 py-2 text-left"
        >
          <span>
            <span className="block font-semibold">{t('session.keepScreenOn')}</span>
            <span className="block text-sm text-secondary">{t('session.keepScreenOnNote')}</span>
          </span>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
              wakeLock ? 'bg-accent text-accent-fg' : 'border border-border text-secondary'
            }`}
          >
            {wakeLock ? t('session.on') : t('session.off')}
          </span>
        </button>
      )}

      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('session.saveFailed')}
        </p>
      )}

      {editing ? (
        <Button className="min-h-12" onClick={() => navigate(detailPath)}>
          {t('session.editDone')}
        </Button>
      ) : (
        <>
          <Button
            id={finishId}
            disabled={busy}
            className="min-h-12 disabled:opacity-60"
            onClick={() => {
              if (needsConfirm && !finishArmed) {
                setFinishArmed(true)
                return
              }
              void leave(() => finishSession(session.id), `/training/history/${session.id}`)
            }}
          >
            {finishArmed ? t('session.confirmFinish') : t('session.finish')}
          </Button>
          {finishArmed && (
            <p className="-mt-2 text-sm text-secondary">
              {totals.sets === 0 ? t('session.finishNoSets') : `${t('session.finishUndone')}: ${undone}.`}{' '}
              {t('session.tapAgainToFinish')}
            </p>
          )}

          <ConfirmButton
            label={t('session.discard')}
            confirmLabel={t('session.confirmDiscard')}
            note={t('session.discardNote')}
            disabled={busy}
            onConfirm={() => void leave(() => discardSession(session.id), '/training')}
            className="min-h-12"
          />

          <RestTimerBar session={session} save={save} />
        </>
      )}

      {picking && (
        <ExercisePicker
          title={t('session.addExercise')}
          returnTo={editing ? `${detailPath}/edit` : '/training/session'}
          onClose={() => setPicking(false)}
          onPick={(picked) => {
            const exercise = toSessionExercise(picked)
            setPicking(false)
            save((s) => addExercise(s, exercise))
          }}
        />
      )}
    </Page>
  )
}

function ElapsedTime({ startedAt }: { startedAt: number }) {
  const now = useNow(1000)
  return <span className="tabular-nums">{formatElapsed(now - startedAt)}</span>
}

function ExerciseCard({
  exercise,
  index,
  count,
  last,
  editing,
  save,
}: {
  exercise: SessionExercise
  index: number
  count: number
  last: LastPerformance | null
  editing: boolean
  save: Save
}) {
  const [openSetId, setOpenSetId] = useState<string | null>(null)
  const labels = setLabels(exercise.sets)
  const isBodyweight = exercise.type === 'bodyweight'
  const unit = useUnits().weight
  const weightHeader = isBodyweight ? `+${unit}` : unit

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">{exercise.name}</h2>
          {exercise.targetSets !== null && exercise.targetReps !== null && (
            <p className="text-sm text-secondary">
              {t('session.target')}: {formatTarget(exercise.targetSets, exercise.targetReps, exercise.targetWeightKg, unit)}
            </p>
          )}
          {!editing && (
            <p className="text-sm text-secondary">
              {t('session.last')}: {last ? formatLastPerformance(exercise.type, last, unit) : t('session.noHistory')}
            </p>
          )}
        </div>
        <IconButton
          label={`${t('session.moveUp')}: ${exercise.name}`}
          disabled={index === 0}
          onClick={() => save((s) => moveExercise(s, exercise.id, -1))}
        >
          ↑
        </IconButton>
        <IconButton
          label={`${t('session.moveDown')}: ${exercise.name}`}
          disabled={index === count - 1}
          onClick={() => save((s) => moveExercise(s, exercise.id, 1))}
        >
          ↓
        </IconButton>
      </div>

      {/* Same as last time (batch 3, Q1): only before any set is done, so work is never overwritten. */}
      {!editing && last && last.sets.length > 0 && !exercise.sets.some((set) => set.done) && (
        <Button
          variant="secondary"
          onClick={() => save((s) => copyLastSets(s, exercise.id, last.sets, () => crypto.randomUUID()))}
        >
          {t('session.sameAsLast')}
        </Button>
      )}

      {exercise.sets.length > 0 && (
        <div className="grid grid-cols-[2.75rem_1fr_1fr_2.75rem] gap-2 text-center text-xs font-semibold text-secondary">
          <span>{t('session.set')}</span>
          <span>{weightHeader}</span>
          <span>{t('session.reps')}</span>
          <span>{t('session.done')}</span>
        </div>
      )}

      {exercise.sets.map((set, i) => (
        <SetRow
          key={set.id}
          exercise={exercise}
          set={set}
          label={labels[i] ?? String(i + 1)}
          weightLabel={weightHeader}
          open={openSetId === set.id}
          onToggleOpen={() => setOpenSetId((current) => (current === set.id ? null : set.id))}
          editing={editing}
          save={save}
        />
      ))}

      <Button
        variant="secondary"
        onClick={() => {
          const setId = crypto.randomUUID()
          save((s) => addSet(s, exercise.id, setId))
        }}
      >
        + {t('session.addSet')}
      </Button>
      <ConfirmButton
        label={t('session.removeExercise')}
        confirmLabel={t('session.confirmRemoveExercise')}
        onConfirm={() => save((s) => removeExercise(s, exercise.id))}
        className="self-start"
      />
    </Card>
  )
}

const SET_TYPE_OPTIONS = (): { value: 'working' | 'warmup'; label: string }[] => [
  { value: 'working', label: t('session.working') },
  { value: 'warmup', label: t('session.warmup') },
]

function SetRow({
  exercise,
  set,
  label,
  weightLabel,
  open,
  onToggleOpen,
  editing,
  save,
}: {
  exercise: SessionExercise
  set: SessionSet
  label: string
  weightLabel: string
  open: boolean
  onToggleOpen: () => void
  editing: boolean
  save: Save
}) {
  const unit = useUnits().weight
  const name = `${t('session.set')} ${label}`
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[2.75rem_1fr_1fr_2.75rem] items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${name}: ${t('session.setOptions')}`}
          onClick={onToggleOpen}
          className={`flex size-11 items-center justify-center rounded-control border font-semibold ${
            open ? 'border-fg' : 'border-border'
          } ${set.isWarmup ? 'text-secondary' : ''}`}
        >
          {label}
        </button>
        <LiveNumberInput
          aria-label={`${name}: ${weightLabel}`}
          value={set.weightKg === null ? null : displayWeight(set.weightKg, unit)}
          rule={{ min: 0, max: unit === 'kg' ? 1000 : Math.floor(kgToLb(1000)), optional: true }}
          onCommit={(value) =>
            save((s) => updateSet(s, exercise.id, set.id, { weightKg: value === null ? null : toKg(value, unit) }))
          }
          className="text-center text-base"
        />
        <LiveNumberInput
          aria-label={`${name}: ${t('session.reps')}`}
          value={set.reps}
          rule={{ min: 0, max: 1000, integer: true, optional: true }}
          onCommit={(reps) => save((s) => updateSet(s, exercise.id, set.id, { reps }))}
          className="text-center text-base"
        />
        <button
          type="button"
          aria-pressed={set.done}
          aria-label={`${name}: ${t('session.markDone')}`}
          onClick={() => {
            // Correcting a finished workout never starts a rest timer.
            if (editing) {
              save((s) => updateSet(s, exercise.id, set.id, { done: !set.done }))
              return
            }
            unlockAudio()
            const at = Date.now()
            save((s) => toggleSetDone(s, exercise.id, set.id, at))
          }}
          className={`flex size-11 items-center justify-center rounded-control border text-lg font-bold ${
            set.done ? 'border-transparent bg-accent text-accent-fg' : 'border-border text-secondary'
          }`}
        >
          ✓
        </button>
      </div>

      {open && (
        <div className="flex flex-col gap-3 rounded-control border border-border p-3">
          <Segmented
            label={`${name}: ${t('session.setType')}`}
            options={SET_TYPE_OPTIONS()}
            value={set.isWarmup ? 'warmup' : 'working'}
            onChange={(value) => save((s) => updateSet(s, exercise.id, set.id, { isWarmup: value === 'warmup' }))}
          />
          <p className="-mt-1 text-xs text-secondary">{t('session.warmupNote')}</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm text-secondary">
              {t('session.rir')}
              <LiveNumberInput
                value={set.rir}
                rule={{ min: 0, max: 10, integer: true, optional: true }}
                onCommit={(rir) => save((s) => updateSet(s, exercise.id, set.id, { rir }))}
                className="text-base"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-secondary">
              {t('session.rpe')}
              <LiveNumberInput
                value={set.rpe}
                rule={{ min: 1, max: 10, optional: true }}
                onCommit={(rpe) => save((s) => updateSet(s, exercise.id, set.id, { rpe }))}
                className="text-base"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm text-secondary">
            {t('session.notes')}
            <LiveTextInput
              value={set.notes}
              maxLength={200}
              onCommit={(notes) => save((s) => updateSet(s, exercise.id, set.id, { notes }))}
              className="text-base"
            />
          </label>
          <ConfirmButton
            label={t('session.deleteSet')}
            confirmLabel={t('session.confirmDeleteSet')}
            onConfirm={() => save((s) => removeSet(s, exercise.id, set.id))}
            className="self-start"
          />
        </div>
      )}
    </div>
  )
}
