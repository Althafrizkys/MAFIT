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
import { MotionList } from '../../../components/ui/MotionList.tsx'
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
import {
  SETTING_WORKOUT_WAKE_LOCK,
  getBarWeight,
  getDefaultRestSeconds,
  getSetting,
  setSetting,
} from '../../../db/settings.ts'
import type { SessionExercise, SessionSet, WorkoutSession } from '../../../db/types.ts'
import {
  addDrop,
  addExercise,
  addSet,
  canBeDrop,
  copyLastSets,
  joinExercise,
  moveExercise,
  releaseExercise,
  removeExercise,
  removeSet,
  toggleSetDone,
  updateSet,
} from '../../../domain/sessionEdit.ts'
import type { SetPatch } from '../../../domain/sessionEdit.ts'
import { isDurationType } from '../../../domain/exercises.ts'
import type { ExerciseType } from '../../../domain/exercises.ts'
import { PLATES, loadPlates } from '../../../domain/plates.ts'
import { supersetLabels, supersetTurn } from '../../../domain/superset.ts'
import { countUndoneSets, setLabels, workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import { unlockAudio } from '../../../lib/beep.ts'
import { todayString } from '../../../lib/date.ts'
import { formatClockTime, formatElapsed, formatLongDate } from '../../../lib/time.ts'
import type { NumberRule } from '../../../lib/number.ts'
import { displayWeight, kgToLb, toKg } from '../../../lib/units.ts'
import type { WeightUnit } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { useNow } from '../../../lib/useNow.ts'
import { isWakeLockSupported } from '../../../lib/wakeLock.ts'
import { SupersetBadge, SupersetButtons } from '../superset.tsx'
import { supersetCardClass } from '../supersetCard.ts'
import { ExercisePicker } from '../exercises/ExercisePicker.tsx'
import { formatPlates } from '../plates/formatPlates.ts'
import { formatExerciseTarget, formatLastPerformance, formatStarted, isFromEarlierDay } from '../format.ts'
import { RestTimerBar } from './RestTimerBar.tsx'

type Save = (update: (session: WorkoutSession) => WorkoutSession) => void

/** The bar for the plates line under a set (PRD 13.30), and which exercises use one. */
type BarInfo = { weight: number; exerciseIds: Set<string> }

async function loadBar(session: WorkoutSession, unit: WeightUnit): Promise<BarInfo> {
  const found = await db.exercises.bulkGet(session.exercises.map((e) => e.exerciseId))
  const barbells = found.filter((e) => e?.equipment === 'barbell').map((e) => e!.id)
  return { weight: await getBarWeight(unit), exerciseIds: new Set(barbells) }
}

export function SessionPage() {
  const unit = useUnits().weight
  const data = useLiveQuery(async () => {
    const session = await getActiveSession()
    if (!session) return null
    const last = new Map<string, LastPerformance | null>()
    for (const exerciseId of new Set(session.exercises.map((e) => e.exerciseId))) {
      last.set(exerciseId, await getLastPerformance(exerciseId, session.id))
    }
    const wakeLock = (await getSetting(SETTING_WORKOUT_WAKE_LOCK)) !== 'off'
    return { session, last, wakeLock, bar: await loadBar(session, unit) }
  }, [unit])

  if (data === undefined) return null
  if (data === null) return <Navigate to="/training" replace />
  return <SessionView {...data} />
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
  bar,
  editing = false,
}: {
  session: WorkoutSession
  last: Map<string, LastPerformance | null>
  wakeLock: boolean
  /** Only while training: a finished workout needs no plates. */
  bar?: BarInfo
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
  const supersets = supersetLabels(session.exercises)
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
        <div role="status" className="flex flex-col gap-1 glass rounded-control p-3 text-sm">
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

      <MotionList className="flex flex-col gap-4">
        {session.exercises.length === 0 && (
          <EmptyState title={t('session.emptyTitle')} description={t('session.emptyDescription')} />
        )}
        {session.exercises.map((exercise, index) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            index={index}
            exercises={session.exercises}
            supersetLabel={supersets.get(exercise.id)}
            last={last.get(exercise.exerciseId) ?? null}
            barWeight={bar?.exerciseIds.has(exercise.exerciseId) ? bar.weight : null}
            editing={editing}
            save={save}
          />
        ))}
      </MotionList>

      <Button variant="secondary" className="min-h-12" onClick={() => setPicking(true)}>
        + {t('session.addExercise')}
      </Button>

      {!editing && isWakeLockSupported() && (
        <button
          type="button"
          role="switch"
          aria-checked={wakeLock}
          onClick={() => void setSetting(SETTING_WORKOUT_WAKE_LOCK, wakeLock ? 'off' : 'on')}
          className="flex min-h-14 items-center justify-between gap-3 glass rounded-control px-4 py-2 text-left"
        >
          <span>
            <span className="block font-semibold">{t('session.keepScreenOn')}</span>
            <span className="block text-sm text-secondary">{t('session.keepScreenOnNote')}</span>
          </span>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold transition-colors duration-200 ${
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
            <p className="appear -mt-2 text-sm text-secondary">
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
            setPicking(false)
            void getDefaultRestSeconds().then((rest) => {
              const exercise = toSessionExercise(picked, undefined, rest)
              save((s) => addExercise(s, exercise))
            })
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
  exercises,
  supersetLabel,
  last,
  barWeight,
  editing,
  save,
}: {
  exercise: SessionExercise
  index: number
  exercises: SessionExercise[]
  /** "A1" when the exercise is in a superset. */
  supersetLabel: string | undefined
  last: LastPerformance | null
  /** In the user's unit; null when the exercise uses no barbell. */
  barWeight: number | null
  editing: boolean
  save: Save
}) {
  const [openSetId, setOpenSetId] = useState<string | null>(null)
  const labels = setLabels(exercise.sets)
  const unit = useUnits().weight
  const columns = setColumns(exercise.type, unit)
  const myTurn = !editing && supersetTurn(exercises, exercise.supersetId)?.id === exercise.id

  return (
    <Card className={`flex flex-col gap-3 ${supersetCardClass(exercises, index)}`}>
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">
            <SupersetBadge label={supersetLabel} />
            {exercise.name}
          </h2>
          {myTurn && (
            <p role="status" className="text-sm font-semibold text-accent-ink">
              → {t('superset.yourTurn')}
            </p>
          )}
          {exercise.targetSets !== null && exercise.targetReps !== null && (
            <p className="text-sm text-secondary">
              {t('session.target')}:{' '}
              {formatExerciseTarget(
                exercise.type,
                {
                  targetSets: exercise.targetSets,
                  targetReps: exercise.targetReps,
                  targetWeightKg: exercise.targetWeightKg,
                  targetDurationSeconds: exercise.targetDurationSeconds,
                  targetDistanceM: exercise.targetDistanceM,
                },
                unit,
              )}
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
          disabled={index === exercises.length - 1}
          onClick={() => save((s) => moveExercise(s, exercise.id, 1))}
        >
          ↓
        </IconButton>
      </div>

      <MotionList className="flex flex-col gap-3">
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
            <span>{columns[0].header}</span>
            <span>{columns[1].header}</span>
            <span>{t('session.done')}</span>
          </div>
        )}

        {exercise.sets.map((set, i) => (
          <SetRow
            key={set.id}
            exercise={exercise}
            set={set}
            label={labels[i] ?? String(i + 1)}
            columns={columns}
            open={openSetId === set.id}
            onToggleOpen={() => setOpenSetId((current) => (current === set.id ? null : set.id))}
            barWeight={barWeight}
            editing={editing}
            save={save}
          />
        ))}
      </MotionList>

      <Button
        variant="secondary"
        onClick={() => {
          const setId = crypto.randomUUID()
          save((s) => addSet(s, exercise.id, setId))
        }}
      >
        + {t('session.addSet')}
      </Button>
      <div className="flex flex-wrap gap-2">
        <SupersetButtons
          items={exercises}
          index={index}
          name={exercise.name}
          onJoin={() => {
            const supersetId = crypto.randomUUID()
            save((s) => joinExercise(s, exercise.id, supersetId))
          }}
          onRelease={() => save((s) => releaseExercise(s, exercise.id))}
        />
        <ConfirmButton
          label={t('session.removeExercise')}
          confirmLabel={t('session.confirmRemoveExercise')}
          onConfirm={() => save((s) => removeExercise(s, exercise.id))}
        />
      </div>
    </Card>
  )
}

/** One number field of a set row: its header, shown value, rule and how it is saved. */
type SetColumn = {
  key: string
  header: string
  rule: NumberRule
  value: (set: SessionSet) => number | null
  toPatch: (value: number | null) => SetPatch
}

/**
 * The two number fields of a set row by exercise type (docs/exercise-types-plan.md, 2.1):
 * weight × reps, +extra load × reps (bodyweight), +extra load × seconds (timed),
 * minutes × km (cardio; minutes may have a decimal, Q3).
 */
function setColumns(type: ExerciseType, unit: WeightUnit): [SetColumn, SetColumn] {
  const weight: SetColumn = {
    key: 'weight',
    header: type === 'weighted' ? unit : `+${unit}`,
    rule: { min: 0, max: unit === 'kg' ? 1000 : Math.floor(kgToLb(1000)), optional: true },
    value: (set) => (set.weightKg === null ? null : displayWeight(set.weightKg, unit)),
    toPatch: (value) => ({ weightKg: value === null ? null : toKg(value, unit) }),
  }
  const reps: SetColumn = {
    key: 'reps',
    header: t('session.reps'),
    rule: { min: 0, max: 1000, integer: true, optional: true },
    value: (set) => set.reps,
    toPatch: (reps) => ({ reps }),
  }
  if (type === 'timed') {
    const seconds: SetColumn = {
      key: 'seconds',
      header: t('session.seconds'),
      rule: { min: 0, max: 3600, integer: true, optional: true },
      value: (set) => set.durationSeconds,
      toPatch: (durationSeconds) => ({ durationSeconds }),
    }
    return [weight, seconds]
  }
  if (type === 'cardio') {
    const minutes: SetColumn = {
      key: 'minutes',
      header: t('session.minutes'),
      rule: { min: 0, max: 600, optional: true },
      value: (set) => (set.durationSeconds === null ? null : Number((set.durationSeconds / 60).toFixed(2))),
      toPatch: (value) => ({ durationSeconds: value === null ? null : Math.round(value * 60) }),
    }
    const km: SetColumn = {
      key: 'km',
      header: 'km',
      rule: { min: 0, max: 1000, optional: true },
      value: (set) => (set.distanceM === null ? null : set.distanceM / 1000),
      toPatch: (value) => ({ distanceM: value === null || value === 0 ? null : Math.round(value * 1000) }),
    }
    return [minutes, km]
  }
  return [weight, reps]
}

type SetType = 'working' | 'warmup' | 'drop'

const SET_TYPE_PATCH: Record<SetType, SetPatch> = {
  working: { isWarmup: false, isDrop: false },
  warmup: { isWarmup: true, isDrop: false },
  drop: { isWarmup: false, isDrop: true },
}

/** "Drop" only where one is possible: for lifts, below a working set or another drop. */
function setTypeOptions(exercise: SessionExercise, set: SessionSet): { value: SetType; label: string }[] {
  const options: { value: SetType; label: string }[] = [
    { value: 'working', label: t('session.working') },
    { value: 'warmup', label: t('session.warmup') },
  ]
  if (!isDurationType(exercise.type) && (set.isDrop || canBeDrop(exercise.sets, set.id))) {
    options.push({ value: 'drop', label: t('session.drop') })
  }
  return options
}

/** "Per side: 20 + 2.5 kg · bar 20 kg" */
function PlatesLine({ weightKg, bar }: { weightKg: number; bar: number }) {
  const unit = useUnits().weight
  const load = loadPlates(displayWeight(weightKg, unit), bar, PLATES[unit])
  if (!load) return null
  const plates = load.perSide.length === 0 ? t('plates.emptyBar') : `${formatPlates(load.perSide)} ${unit}`
  const exact = Math.abs(load.total - displayWeight(weightKg, unit)) < 0.05
  return (
    <p className="text-sm">
      <span className="text-secondary">{t('plates.perSide')}:</span> <span className="font-semibold">{plates}</span>
      <span className="text-secondary">
        {' '}
        · {t('plates.barShort')} {bar} {unit}
        {!exact && ` · ${t('plates.total')} ${load.total} ${unit}`}
      </span>
    </p>
  )
}

function SetRow({
  exercise,
  set,
  label,
  columns,
  open,
  onToggleOpen,
  barWeight,
  editing,
  save,
}: {
  exercise: SessionExercise
  set: SessionSet
  label: string
  columns: [SetColumn, SetColumn]
  open: boolean
  onToggleOpen: () => void
  barWeight: number | null
  editing: boolean
  save: Save
}) {
  const name = `${t('session.set')} ${label}`
  const hasDrops = !set.isDrop && exercise.sets[exercise.sets.indexOf(set) + 1]?.isDrop === true
  return (
    <div className={set.isDrop ? '-mt-1' : ''}>
      <div className="grid grid-cols-[2.75rem_1fr_1fr_2.75rem] items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${name}: ${t('session.setOptions')}`}
          onClick={onToggleOpen}
          className={`flex size-11 items-center justify-center rounded-control border font-semibold ${
            open ? 'border-fg' : 'border-border'
          } ${set.isWarmup || set.isDrop ? 'text-secondary' : ''}`}
        >
          {/* The key replays the pop when the label changes: "1" becomes "W" for a warm-up. */}
          <span key={label} className="pop">
            {label}
          </span>
        </button>
        {columns.map((column) => (
          <LiveNumberInput
            key={column.key}
            aria-label={`${name}: ${column.header}`}
            value={column.value(set)}
            rule={column.rule}
            onCommit={(value) => save((s) => updateSet(s, exercise.id, set.id, column.toPatch(value)))}
            className="text-center text-base"
          />
        ))}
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
          <span className={set.done ? 'pop' : ''}>✓</span>
        </button>
      </div>

      <MotionList clip>
        {open && (
          <div className="pt-2">
            <div className="flex flex-col gap-3 rounded-control border border-border p-3">
              <Segmented
                label={`${name}: ${t('session.setType')}`}
                options={setTypeOptions(exercise, set)}
                value={set.isDrop ? 'drop' : set.isWarmup ? 'warmup' : 'working'}
                onChange={(value) => save((s) => updateSet(s, exercise.id, set.id, SET_TYPE_PATCH[value]))}
              />
              <p className="-mt-1 text-xs text-secondary">{t(set.isDrop ? 'session.dropNote' : 'session.warmupNote')}</p>
              {barWeight !== null && set.weightKg !== null && <PlatesLine weightKg={set.weightKg} bar={barWeight} />}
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
              <div className="flex flex-wrap items-center gap-2">
                {!set.isWarmup && !isDurationType(exercise.type) && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const dropId = crypto.randomUUID()
                      save((s) => addDrop(s, exercise.id, set.id, dropId))
                    }}
                  >
                    + {t('session.addDrop')}
                  </Button>
                )}
                <ConfirmButton
                  label={t('session.deleteSet')}
                  confirmLabel={t(hasDrops ? 'session.confirmDeleteSetDrops' : 'session.confirmDeleteSet')}
                  onConfirm={() => save((s) => removeSet(s, exercise.id, set.id))}
                />
              </div>
            </div>
          </div>
        )}
      </MotionList>
    </div>
  )
}
