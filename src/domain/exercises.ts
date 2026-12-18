// Exercise vocabulary (PRD 7, docs/phase-2-plan.md). Pure data, no UI.

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'core',
  'fullBody',
  'cardio',
] as const
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

export const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
  'other',
] as const
export type Equipment = (typeof EQUIPMENT)[number]

/**
 * weighted: weight × reps.
 * bodyweight: reps; the weight field is an optional EXTRA load (vest, belt), not body weight.
 * timed: seconds per set; the weight field is an optional extra load (docs/exercise-types-plan.md).
 * cardio: duration (minutes on screen, stored in seconds) and an optional distance.
 */
export const EXERCISE_TYPES = ['weighted', 'bodyweight', 'timed', 'cardio'] as const
export type ExerciseType = (typeof EXERCISE_TYPES)[number]

/** Types measured by time instead of reps. */
export function isDurationType(type: ExerciseType): type is 'timed' | 'cardio' {
  return type === 'timed' || type === 'cardio'
}

export function isMuscleGroup(value: string): value is MuscleGroup {
  return (MUSCLE_GROUPS as readonly string[]).includes(value)
}
export function isEquipment(value: string): value is Equipment {
  return (EQUIPMENT as readonly string[]).includes(value)
}
