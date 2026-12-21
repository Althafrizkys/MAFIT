import { useLiveRecord } from '../../../lib/useLiveRecord.ts'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { Field, inputClass } from '../../../components/ui/Field.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import { db } from '../../../db/db.ts'
import { createExercise, deleteExercise, setExerciseHidden, updateExercise } from '../../../db/exercises.ts'
import type { Exercise } from '../../../db/types.ts'
import { EQUIPMENT, MUSCLE_GROUPS } from '../../../domain/exercises.ts'
import { BODY_PARTS } from '../../../domain/muscles.ts'
import type { Equipment, ExerciseType, MuscleGroup } from '../../../domain/exercises.ts'
import { t } from '../../../i18n/index.ts'
import type { MessageKey } from '../../../i18n/index.ts'
import {
  EMPTY_EXERCISE_FORM,
  EXERCISE_NAME_MAX,
  exerciseToForm,
  safeReturnTo,
  validateExercise,
} from './exerciseForm.ts'
import type { ExerciseField, ExerciseForm } from './exerciseForm.ts'

const LIBRARY = '/training/exercises'

const TYPE_OPTIONS = (): { value: ExerciseType; label: string }[] => [
  { value: 'weighted', label: t('exerciseType.weighted') },
  { value: 'bodyweight', label: t('exerciseType.bodyweight') },
  { value: 'timed', label: t('exerciseType.timed') },
  { value: 'cardio', label: t('exerciseType.cardio') },
]

/** New or own exercise: a form. Built-in exercise: read-only details with hide / show. */
export function ExerciseFormPage() {
  const { exerciseId } = useParams()
  const [params] = useSearchParams()
  // Editing an existing exercise returns to its detail page (Phase 4, decision E).
  const returnTo = safeReturnTo(params.get('returnTo'), exerciseId ? `${LIBRARY}/${exerciseId}` : LIBRARY)
  const exercise = useLiveRecord(exerciseId, (id) => db.exercises.get(id))

  if (exercise === undefined) return null
  if (exerciseId && (exercise === null || (exercise.builtInKey === null && exercise.deletedAt !== null))) {
    return <Navigate to={LIBRARY} replace />
  }
  if (exercise && exercise.builtInKey !== null) return <BuiltInExercise exercise={exercise} />
  return <OwnExerciseForm key={exerciseId ?? 'new'} exercise={exercise} returnTo={returnTo} />
}

function BuiltInExercise({ exercise }: { exercise: Exercise }) {
  const hidden = exercise.deletedAt !== null
  const [failed, setFailed] = useState(false)
  const rows: { label: MessageKey; value: string }[] = [
    { label: 'exercises.muscleGroup', value: t(`muscle.${exercise.muscleGroup}`) },
    { label: 'exercises.equipment', value: t(`equipment.${exercise.equipment}`) },
    { label: 'exercises.type', value: t(`exerciseType.${exercise.type}`) },
  ]
  return (
    <Page title={exercise.name} backTo={`${LIBRARY}/${exercise.id}`}>
      <Card>
        <dl className="divide-y divide-border">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4 py-1.5">
              <dt className="text-secondary">{t(row.label)}</dt>
              <dd className="text-right font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <p className="text-sm text-secondary">
        {hidden ? t('exercises.hiddenNote') : t('exercises.builtInNote')}
      </p>
      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('exercises.saveFailed')}
        </p>
      )}
      <Button
        variant="secondary"
        className="min-h-12"
        onClick={() => {
          setFailed(false)
          setExerciseHidden(exercise.id, !hidden).catch(() => setFailed(true))
        }}
      >
        {hidden ? t('exercises.show') : t('exercises.hide')}
      </Button>
    </Page>
  )
}

function OwnExerciseForm({ exercise, returnTo }: { exercise: Exercise | null; returnTo: string }) {
  const navigate = useNavigate()
  const id = useId()
  const [form, setForm] = useState<ExerciseForm>(exercise ? exerciseToForm(exercise) : EMPTY_EXERCISE_FORM)
  const [errors, setErrors] = useState<Partial<Record<ExerciseField, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  // Changing a field clears its error message.
  function update<K extends ExerciseField>(field: K, value: ExerciseForm[K]) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function run(action: () => Promise<unknown>, to: string) {
    setSaving(true)
    setFailed(false)
    try {
      await action()
      navigate(to, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateExercise(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    void run(
      () => (exercise ? updateExercise(exercise.id, result.value) : createExercise(result.value)),
      returnTo,
    )
  }

  return (
    <Page title={exercise ? t('exercises.editTitle') : t('exercises.newTitle')} backTo={returnTo}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('exercises.name')} htmlFor={`${id}-name`} error={errors.name}>
          <input
            id={`${id}-name`}
            className={inputClass}
            maxLength={EXERCISE_NAME_MAX}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
        </Field>

        <Field label={t('exercises.muscleGroup')} htmlFor={`${id}-muscle`} error={errors.muscleGroup}>
          <select
            id={`${id}-muscle`}
            className={inputClass}
            value={form.muscleGroup}
            onChange={(e) => update('muscleGroup', e.target.value as MuscleGroup | '')}
          >
            <option value="">{t('exercises.choose')}</option>
            {MUSCLE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {t(`muscle.${group}`)}
              </option>
            ))}
          </select>
        </Field>

        {/* "Full body" already lights up every muscle, so it has no secondary ones. */}
        {form.muscleGroup !== 'fullBody' && (
          <SecondaryMuscles
            main={form.muscleGroup}
            value={form.secondaryMuscles}
            onChange={(groups) => update('secondaryMuscles', groups)}
          />
        )}

        <Field label={t('exercises.equipment')} htmlFor={`${id}-equipment`} error={errors.equipment}>
          <select
            id={`${id}-equipment`}
            className={inputClass}
            value={form.equipment}
            onChange={(e) => update('equipment', e.target.value as Equipment | '')}
          >
            <option value="">{t('exercises.choose')}</option>
            {EQUIPMENT.map((item) => (
              <option key={item} value={item}>
                {t(`equipment.${item}`)}
              </option>
            ))}
          </select>
        </Field>

        <Field label={t('exercises.type')}>
          <Segmented
            label={t('exercises.type')}
            options={TYPE_OPTIONS()}
            columns={2}
            value={form.type}
            onChange={(type) => update('type', type)}
          />
        </Field>
        <p className="-mt-3 text-sm text-secondary">{t(`exerciseType.${form.type}Note`)}</p>

        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('exercises.saveFailed')}
          </p>
        )}

        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('exercises.save')}
        </Button>

        {exercise && (
          <ConfirmButton
            label={t('exercises.delete')}
            confirmLabel={t('exercises.confirmDelete')}
            note={t('exercises.deleteNote')}
            disabled={saving}
            onConfirm={() => void run(() => deleteExercise(exercise.id), LIBRARY)}
            className="min-h-12"
          />
        )}
      </form>
    </Page>
  )
}

/** Optional secondary muscles of an own exercise (PRD 13.33): toggle buttons, any number. */
function SecondaryMuscles({
  main,
  value,
  onChange,
}: {
  main: MuscleGroup | ''
  value: readonly MuscleGroup[]
  onChange: (groups: MuscleGroup[]) => void
}) {
  const id = useId()
  const toggle = (group: MuscleGroup) =>
    onChange(value.includes(group) ? value.filter((g) => g !== group) : [...value, group])
  return (
    <div className="flex flex-col gap-1.5">
      <p id={`${id}-label`} className="text-sm font-semibold text-secondary">
        {t('exercises.secondaryMuscles')}
      </p>
      <div role="group" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2">
        {BODY_PARTS.filter((group) => group !== main).map((group) => {
          const selected = value.includes(group)
          return (
            <button
              key={group}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(group)}
              className={`press min-h-11 rounded-control px-3 text-sm font-semibold transition-colors duration-200 ${
                selected ? 'bg-accent text-accent-fg' : 'glass text-secondary'
              }`}
            >
              {selected ? '✓ ' : ''}
              {t(`muscle.${group}`)}
            </button>
          )
        })}
      </div>
      <p className="text-sm text-secondary">{t('exercises.secondaryNote')}</p>
    </div>
  )
}
