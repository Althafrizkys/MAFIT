// Sets per muscle in a week (PRD 13.30). Pure functions.
import type { ExerciseType, MuscleGroup } from './exercises.ts'
import { muscleRoles } from './muscles.ts'
import { isWorkingSet } from './workout.ts'
import type { SetLike } from './workout.ts'

type SessionLike = {
  exercises: readonly { exerciseId: string; type: ExerciseType; sets: readonly SetLike[] }[]
}

/** The muscles of an exercise: its own group, and the secondary ones from its guide. */
export type ExerciseMuscles = { main: MuscleGroup; secondary: readonly MuscleGroup[] }

/**
 * Working sets per muscle: a main muscle counts 1, a secondary one 0.5. "Full body" spreads
 * over everything, so every part counts 0.5. Cardio is not measured in sets, and a drop is
 * part of the set before it.
 */
export function muscleSets(
  sessions: readonly SessionLike[],
  musclesOf: (exerciseId: string) => ExerciseMuscles | undefined,
): Map<MuscleGroup, number> {
  const totals = new Map<MuscleGroup, number>()
  for (const exercise of sessions.flatMap((session) => session.exercises)) {
    const muscles = musclesOf(exercise.exerciseId)
    if (!muscles || exercise.type === 'cardio') continue
    const sets = exercise.sets.filter((set) => isWorkingSet(set) && !set.isDrop).length
    if (sets === 0) continue
    for (const [group, role] of muscleRoles(muscles.main, muscles.secondary)) {
      const share = role === 'primary' && muscles.main !== 'fullBody' ? 1 : 0.5
      totals.set(group, (totals.get(group) ?? 0) + sets * share)
    }
  }
  return totals
}

/** How strongly a muscle lights up: none, under 5 sets, under 10 sets, 10 sets or more. */
export type MuscleLevel = 0 | 1 | 2 | 3

export function muscleLevel(sets: number): MuscleLevel {
  if (sets <= 0) return 0
  return sets < 5 ? 1 : sets < 10 ? 2 : 3
}
