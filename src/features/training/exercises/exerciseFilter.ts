import type { Equipment, MuscleGroup } from '../../../domain/exercises.ts'

/** Exercise list filters (PRD 7.4). An empty value means "all". */
export type ExerciseFilter = {
  query: string
  muscleGroup: MuscleGroup | ''
  equipment: Equipment | ''
}

export const NO_FILTER: ExerciseFilter = { query: '', muscleGroup: '', equipment: '' }

type Filterable = { name: string; muscleGroup: MuscleGroup; equipment: Equipment }

/** Exercises matching every filter: name contains the query (any case), muscle group, equipment. */
export function filterExercises<E extends Filterable>(exercises: readonly E[], filter: ExerciseFilter): E[] {
  const needle = filter.query.trim().toLowerCase()
  return exercises.filter(
    (e) =>
      (filter.muscleGroup === '' || e.muscleGroup === filter.muscleGroup) &&
      (filter.equipment === '' || e.equipment === filter.equipment) &&
      (needle === '' || e.name.toLowerCase().includes(needle)),
  )
}
