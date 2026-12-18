// Schema v6 (docs/exercise-types-plan.md, section 3): timed and cardio exercises.
// Routine rows, session exercises and sets get duration and distance fields. Older records
// (from the database upgrade or an older backup file) get them as null: "not filled in".
// Pure functions, shared by the Dexie upgrade and the backup import.

type Loose = Record<string, unknown>

const orNull = (value: unknown): unknown => (value === undefined ? null : value)

export function routineToV6<T extends Loose>(routine: T): T {
  const days = routine.days
  if (!Array.isArray(days)) return routine
  return {
    ...routine,
    days: days.map((day: Loose) =>
      Array.isArray(day.exercises)
        ? {
            ...day,
            exercises: day.exercises.map((row: Loose) => ({
              ...row,
              targetDurationSeconds: orNull(row.targetDurationSeconds),
              targetDistanceM: orNull(row.targetDistanceM),
            })),
          }
        : day,
    ),
  }
}

export function sessionToV6<T extends Loose>(session: T): T {
  const exercises = session.exercises
  if (!Array.isArray(exercises)) return session
  return {
    ...session,
    exercises: exercises.map((exercise: Loose) => ({
      ...exercise,
      targetDurationSeconds: orNull(exercise.targetDurationSeconds),
      targetDistanceM: orNull(exercise.targetDistanceM),
      sets: Array.isArray(exercise.sets)
        ? exercise.sets.map((set: Loose) => ({
            ...set,
            durationSeconds: orNull(set.durationSeconds),
            distanceM: orNull(set.distanceM),
          }))
        : exercise.sets,
    })),
  }
}
