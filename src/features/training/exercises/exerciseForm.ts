import type { ExerciseInput } from '../../../db/exercises.ts'
import type { Exercise } from '../../../db/types.ts'
import { isEquipment, isMuscleGroup } from '../../../domain/exercises.ts'
import { cleanSecondary } from '../../../domain/muscles.ts'
import type { Equipment, ExerciseType, MuscleGroup } from '../../../domain/exercises.ts'
import { t } from '../../../i18n/index.ts'
import type { MessageKey } from '../../../i18n/index.ts'

export const EXERCISE_NAME_MAX = 60

export type ExerciseForm = {
  name: string
  muscleGroup: MuscleGroup | ''
  equipment: Equipment | ''
  type: ExerciseType
  /** Optional (PRD 13.33). May still hold the main group while editing; cleaned on save. */
  secondaryMuscles: MuscleGroup[]
}

export type ExerciseField = keyof ExerciseForm

export const EMPTY_EXERCISE_FORM: ExerciseForm = {
  name: '',
  muscleGroup: '',
  equipment: '',
  type: 'weighted',
  secondaryMuscles: [],
}

export function exerciseToForm(exercise: ExerciseInput): ExerciseForm {
  return {
    name: exercise.name,
    muscleGroup: exercise.muscleGroup,
    equipment: exercise.equipment,
    type: exercise.type,
    secondaryMuscles: [...exercise.secondaryMuscles],
  }
}

export type ExerciseValidation =
  | { ok: true; value: ExerciseInput }
  | { ok: false; errors: Partial<Record<ExerciseField, MessageKey>> }

export function validateExercise(form: ExerciseForm): ExerciseValidation {
  const errors: Partial<Record<ExerciseField, MessageKey>> = {}
  const name = form.name.trim()
  if (name === '' || name.length > EXERCISE_NAME_MAX) errors.name = 'exercises.error.name'
  if (!isMuscleGroup(form.muscleGroup)) errors.muscleGroup = 'exercises.error.muscleGroup'
  if (!isEquipment(form.equipment)) errors.equipment = 'exercises.error.equipment'
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  const muscleGroup = form.muscleGroup as MuscleGroup
  return {
    ok: true,
    value: {
      name,
      muscleGroup,
      equipment: form.equipment as Equipment,
      type: form.type,
      secondaryMuscles: cleanSecondary(muscleGroup, form.secondaryMuscles),
    },
  }
}

/** Only in-app Training paths are accepted as a place to return to after saving. */
export function safeReturnTo(value: string | null, fallback: string): string {
  return value && value.startsWith('/training') && !value.startsWith('//') ? value : fallback
}

/** "Chest · Barbell" */
export function exerciseSubtitle(exercise: Pick<Exercise, 'muscleGroup' | 'equipment'>): string {
  return `${t(`muscle.${exercise.muscleGroup}`)} · ${t(`equipment.${exercise.equipment}`)}`
}
