import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { Field, inputClass } from '../../../components/ui/Field.tsx'
import { IconButton } from '../../../components/ui/IconButton.tsx'
import { LiveNumberInput, LiveTextInput } from '../../../components/ui/LiveInput.tsx'
import { MotionList } from '../../../components/ui/MotionList.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import { db } from '../../../db/db.ts'
import { deleteRoutine, setActiveRoutine, updateRoutine } from '../../../db/routines.ts'
import { getDefaultRestSeconds } from '../../../db/settings.ts'
import type { Exercise, Routine, RoutineDay, RoutineExercise } from '../../../db/types.ts'
import {
  DEFAULT_CARDIO_SECONDS,
  DEFAULT_REST_SECONDS,
  DEFAULT_TARGET_REPS,
  DEFAULT_TARGET_SECONDS,
  DEFAULT_TARGET_SETS,
  addDay,
  addExerciseRow,
  joinExerciseRow,
  moveDay,
  moveExerciseRow,
  newExerciseRow,
  releaseExerciseRow,
  removeDay,
  removeExerciseRow,
  renameDay,
  renameRoutine,
  setNextDay,
  setScheduleMode,
  setWeekday,
  updateExerciseRow,
} from '../../../domain/routineEdit.ts'
import type { ExerciseType } from '../../../domain/exercises.ts'
import type { RoutineExercisePatch } from '../../../domain/routineEdit.ts'
import { supersetLabels } from '../../../domain/superset.ts'
import { normalizeIndex } from '../../../domain/schedule.ts'
import type { ScheduleMode } from '../../../domain/schedule.ts'
import { t } from '../../../i18n/index.ts'
import type { NumberRule } from '../../../lib/number.ts'
import { displayWeight, kgToLb, toKg } from '../../../lib/units.ts'
import type { WeightUnit } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { ExercisePicker } from '../exercises/ExercisePicker.tsx'
import { SupersetBadge, SupersetButtons } from '../superset.tsx'
import { supersetCardClass } from '../supersetCard.ts'
import { WEEKDAY_KEYS } from './weekdays.ts'

const ROUTINES = '/training/routines'

type Save = (update: (routine: Routine) => Routine) => void

const MODE_OPTIONS = (): { value: ScheduleMode; label: string }[] => [
  { value: 'weekly', label: t('routines.mode.weekly') },
  { value: 'rotation', label: t('routines.mode.rotation') },
]

export function RoutineEditorPage() {
  const { routineId } = useParams()
  const data = useLiveQuery(async () => {
    if (!routineId) return null
    const routine = await db.routines.get(routineId)
    if (!routine || routine.deletedAt !== null) return null
    const ids = [...new Set(routine.days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))]
    const found = await db.exercises.bulkGet(ids)
    const exercises = new Map(found.filter((e): e is Exercise => e !== undefined).map((e) => [e.id, e]))
    return { routine, exercises }
  }, [routineId])

  if (data === undefined) return null
  if (data === null) return <Navigate to={ROUTINES} replace />
  return <RoutineEditor key={data.routine.id} routine={data.routine} exercises={data.exercises} />
}

function RoutineEditor({ routine, exercises }: { routine: Routine; exercises: Map<string, Exercise> }) {
  const navigate = useNavigate()
  const id = useId()
  const [pickerDayId, setPickerDayId] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  // Every change is saved immediately; edits are applied one after another on fresh data.
  const save: Save = (update) => {
    setFailed(false)
    updateRoutine(routine.id, update).catch(() => setFailed(true))
  }

  const isRotation = routine.scheduleMode === 'rotation'

  function addWorkoutDay() {
    const dayId = crypto.randomUUID()
    save((r) =>
      addDay(r, {
        id: dayId,
        name: `${t('routines.dayPrefix')} ${r.days.filter((d) => !d.isRest).length + 1}`,
        isRest: false,
        exercises: [],
      }),
    )
  }

  function addRestDay() {
    const dayId = crypto.randomUUID()
    save((r) => addDay(r, { id: dayId, name: t('routines.restDayName'), isRest: true, exercises: [] }))
  }

  return (
    <Page title={t('routines.editTitle')} backTo={ROUTINES}>
      <Field label={t('routines.name')} htmlFor={`${id}-name`}>
        <LiveTextInput
          id={`${id}-name`}
          value={routine.name}
          required
          maxLength={60}
          onCommit={(name) => save((r) => renameRoutine(r, name))}
        />
      </Field>

      <Field label={t('routines.scheduleMode')}>
        <Segmented
          label={t('routines.scheduleMode')}
          options={MODE_OPTIONS()}
          value={routine.scheduleMode}
          onChange={(mode) => save((r) => setScheduleMode(r, mode))}
        />
      </Field>
      <p key={routine.scheduleMode} className="appear -mt-2 text-sm text-secondary">
        {isRotation ? t('routines.rotationNote') : t('routines.weeklyNote')}
      </p>

      {routine.isActive ? (
        <p className="appear font-semibold">✓ {t('routines.isActive')}</p>
      ) : (
        <Button
          variant="secondary"
          className="min-h-12"
          onClick={() => {
            setFailed(false)
            setActiveRoutine(routine.id).catch(() => setFailed(true))
          }}
        >
          {t('routines.setActive')}
        </Button>
      )}

      <h2 className="mt-2 text-lg font-bold">{t('routines.days')}</h2>
      <MotionList className="flex flex-col gap-4">
        {routine.days.length === 0 && <p className="text-secondary">{t('routines.noDays')}</p>}
        {routine.days.map((day, index) => (
          <DayCard
            key={day.id}
            routine={routine}
            day={day}
            index={index}
            exercises={exercises}
            save={save}
            onAddExercise={() => setPickerDayId(day.id)}
          />
        ))}
      </MotionList>
      <div className={`grid gap-3 ${isRotation ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Button variant="secondary" className="min-h-12" onClick={addWorkoutDay}>
          + {t('routines.addDay')}
        </Button>
        {isRotation && (
          <Button variant="secondary" className="appear min-h-12" onClick={addRestDay}>
            + {t('routines.addRestDay')}
          </Button>
        )}
      </div>

      {isRotation ? (
        routine.days.length > 0 && (
          <Field label={t('routines.nextDay')} htmlFor={`${id}-next`}>
            <select
              id={`${id}-next`}
              className={inputClass}
              value={routine.days[normalizeIndex(routine.nextDayIndex, routine.days.length)]?.id}
              onChange={(e) => {
                const dayId = e.target.value
                save((r) => setNextDay(r, dayId))
              }}
            >
              {routine.days.map((day, index) => (
                <option key={day.id} value={day.id}>
                  {index + 1}. {day.name}
                </option>
              ))}
            </select>
          </Field>
        )
      ) : (
        <WeeklySchedule routine={routine} save={save} />
      )}

      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('routines.saveFailed')}
        </p>
      )}

      <ConfirmButton
        label={t('routines.delete')}
        confirmLabel={t('routines.confirmDelete')}
        note={t('routines.deleteNote')}
        onConfirm={() => {
          deleteRoutine(routine.id)
            .then(() => navigate(ROUTINES, { replace: true }))
            .catch(() => setFailed(true))
        }}
        className="mt-4 min-h-12"
      />

      {pickerDayId !== null && (
        <ExercisePicker
          title={t('routines.addExercise')}
          returnTo={`${ROUTINES}/${routine.id}`}
          onClose={() => setPickerDayId(null)}
          onPick={(exercise) => {
            const dayId = pickerDayId
            const rowId = crypto.randomUUID()
            setPickerDayId(null)
            void getDefaultRestSeconds().then((rest) =>
              save((r) => addExerciseRow(r, dayId, newExerciseRow(rowId, exercise.id, exercise.type, rest))),
            )
          }}
        />
      )}
    </Page>
  )
}

function DayCard({
  routine,
  day,
  index,
  exercises,
  save,
  onAddExercise,
}: {
  routine: Routine
  day: RoutineDay
  index: number
  exercises: Map<string, Exercise>
  save: Save
  onAddExercise: () => void
}) {
  const isNext =
    routine.scheduleMode === 'rotation' &&
    normalizeIndex(routine.nextDayIndex, routine.days.length) === index
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-sm font-semibold text-secondary">{index + 1}.</span>
        {day.isRest ? (
          <span className="flex-1 font-semibold">{t('routines.restDayName')}</span>
        ) : (
          <LiveTextInput
            aria-label={t('routines.dayName')}
            value={day.name}
            required
            maxLength={40}
            onCommit={(name) => save((r) => renameDay(r, day.id, name))}
          />
        )}
      </div>
      {isNext && <p className="appear text-sm font-semibold">→ {t('routines.nextTag')}</p>}

      {!day.isRest && (
        <>
          <MotionList className="flex flex-col gap-3">
            {day.exercises.length === 0 && (
              <p className="text-sm text-secondary">{t('routines.noExercises')}</p>
            )}
            {day.exercises.map((row, rowIndex) => (
              <ExerciseRowEditor
                key={row.id}
                day={day}
                row={row}
                index={rowIndex}
                exercise={exercises.get(row.exerciseId)}
                save={save}
              />
            ))}
          </MotionList>
          <Button variant="secondary" onClick={onAddExercise}>
            + {t('routines.addExercise')}
          </Button>
        </>
      )}

      <div className="flex flex-wrap items-center gap-1 border-t border-border pt-3">
        <IconButton
          label={`${t('routines.moveUp')}: ${day.name}`}
          disabled={index === 0}
          onClick={() => save((r) => moveDay(r, day.id, -1))}
        >
          ↑
        </IconButton>
        <IconButton
          label={`${t('routines.moveDown')}: ${day.name}`}
          disabled={index === routine.days.length - 1}
          onClick={() => save((r) => moveDay(r, day.id, 1))}
        >
          ↓
        </IconButton>
        <div className="flex-1" />
        <ConfirmButton
          label={t('routines.deleteDay')}
          confirmLabel={t('routines.confirmDeleteDay')}
          onConfirm={() => save((r) => removeDay(r, day.id))}
        />
      </div>
    </Card>
  )
}

type TargetField = {
  key: string
  label: string
  rule: NumberRule
  value: number | null
  toPatch: (value: number | null) => RoutineExercisePatch
}

/** The target fields between sets and rest, by exercise type (docs/exercise-types-plan.md, 2.3). */
function typeFields(type: ExerciseType, row: RoutineExercise, unit: WeightUnit): TargetField[] {
  const reps: TargetField = {
    key: 'reps',
    label: t('routines.reps'),
    rule: { min: 1, max: 100, integer: true },
    value: row.targetReps,
    toPatch: (v) => ({ targetReps: v ?? DEFAULT_TARGET_REPS }),
  }
  const weight: TargetField = {
    key: 'weight',
    label: type === 'weighted' ? unit : `+${unit}`,
    rule: { min: 0, max: unit === 'kg' ? 1000 : Math.floor(kgToLb(1000)), optional: true },
    value: row.targetWeightKg === null ? null : displayWeight(row.targetWeightKg, unit),
    toPatch: (v) => ({ targetWeightKg: v === null ? null : toKg(v, unit) }),
  }
  if (type === 'timed') {
    const seconds: TargetField = {
      key: 'seconds',
      label: t('routines.seconds'),
      rule: { min: 1, max: 3600, integer: true },
      value: row.targetDurationSeconds,
      toPatch: (v) => ({ targetDurationSeconds: v ?? DEFAULT_TARGET_SECONDS }),
    }
    return [seconds, weight]
  }
  if (type === 'cardio') {
    const minutes: TargetField = {
      key: 'minutes',
      label: t('routines.minutes'),
      rule: { min: 0.5, max: 600 },
      value: row.targetDurationSeconds === null ? null : row.targetDurationSeconds / 60,
      toPatch: (v) => ({ targetDurationSeconds: v === null ? DEFAULT_CARDIO_SECONDS : Math.round(v * 60) }),
    }
    const km: TargetField = {
      key: 'km',
      label: 'km',
      rule: { min: 0, max: 1000, optional: true },
      value: row.targetDistanceM === null ? null : row.targetDistanceM / 1000,
      toPatch: (v) => ({ targetDistanceM: v === null || v === 0 ? null : Math.round(v * 1000) }),
    }
    return [minutes, km]
  }
  return [reps, weight]
}

function ExerciseRowEditor({
  day,
  row,
  index,
  exercise,
  save,
}: {
  day: RoutineDay
  row: RoutineExercise
  index: number
  exercise: Exercise | undefined
  save: Save
}) {
  const name = exercise?.name ?? t('routines.unknownExercise')
  const unit = useUnits().weight
  const fields: TargetField[] = [
    {
      key: 'sets',
      label: t('routines.sets'),
      rule: { min: 1, max: 20, integer: true },
      value: row.targetSets,
      toPatch: (v) => ({ targetSets: v ?? DEFAULT_TARGET_SETS }),
    },
    ...typeFields(exercise?.type ?? 'weighted', row, unit),
    {
      key: 'rest',
      label: t('routines.restSeconds'),
      rule: { min: 0, max: 600, integer: true },
      value: row.restSeconds,
      toPatch: (v) => ({ restSeconds: v ?? DEFAULT_REST_SECONDS }),
    },
  ]
  return (
    <div className={`flex flex-col gap-2 rounded-control border border-border p-3 ${supersetCardClass(day.exercises, index)}`}>
      <div className="flex items-center gap-1">
        <span className="min-w-0 flex-1 truncate font-semibold">
          <SupersetBadge label={supersetLabels(day.exercises).get(row.id)} />
          {name}
          {exercise?.deletedAt != null && (
            <span className="ml-1 text-sm font-normal text-secondary">({t('routines.hiddenExercise')})</span>
          )}
        </span>
        <IconButton
          label={`${t('routines.moveUp')}: ${name}`}
          disabled={index === 0}
          onClick={() => save((r) => moveExerciseRow(r, day.id, row.id, -1))}
        >
          ↑
        </IconButton>
        <IconButton
          label={`${t('routines.moveDown')}: ${name}`}
          disabled={index === day.exercises.length - 1}
          onClick={() => save((r) => moveExerciseRow(r, day.id, row.id, 1))}
        >
          ↓
        </IconButton>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {fields.map((field) => (
          <label key={field.key} className="flex min-w-0 flex-col gap-1 text-xs text-secondary">
            {field.label}
            <LiveNumberInput
              value={field.value}
              rule={field.rule}
              onCommit={(value) => save((r) => updateExerciseRow(r, day.id, row.id, field.toPatch(value)))}
              className="text-center text-base"
            />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <SupersetButtons
          items={day.exercises}
          index={index}
          name={name}
          onJoin={() => {
            const supersetId = crypto.randomUUID()
            save((r) => joinExerciseRow(r, day.id, row.id, supersetId))
          }}
          onRelease={() => save((r) => releaseExerciseRow(r, day.id, row.id))}
        />
        <ConfirmButton
          label={t('routines.removeExercise')}
          confirmLabel={t('routines.confirmRemoveExercise')}
          onConfirm={() => save((r) => removeExerciseRow(r, day.id, row.id))}
        />
      </div>
    </div>
  )
}

function WeeklySchedule({ routine, save }: { routine: Routine; save: Save }) {
  const id = useId()
  const workoutDays = routine.days.filter((d) => !d.isRest)
  return (
    <section className="appear flex flex-col gap-2">
      <h2 className="mt-2 text-lg font-bold">{t('routines.weekSchedule')}</h2>
      <Card className="p-0!">
        <ul className="divide-y divide-border">
          {WEEKDAY_KEYS.map((key, weekday) => {
            const dayId = routine.weekdays[weekday] ?? null
            const value = dayId !== null && workoutDays.some((d) => d.id === dayId) ? dayId : ''
            return (
              <li key={key} className="flex items-center justify-between gap-3 px-4 py-2">
                <label htmlFor={`${id}-${key}`} className="font-semibold">
                  {t(`weekday.${key}`)}
                </label>
                <div className="w-44 shrink-0">
                  <select
                    id={`${id}-${key}`}
                    className={inputClass}
                    value={value}
                    onChange={(e) => {
                      const next = e.target.value === '' ? null : e.target.value
                      save((r) => setWeekday(r, weekday, next))
                    }}
                  >
                    <option value="">{t('routines.rest')}</option>
                    {workoutDays.map((day) => (
                      <option key={day.id} value={day.id}>
                        {day.name}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
    </section>
  )
}
