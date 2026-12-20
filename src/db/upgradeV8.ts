// Schema v8 (docs/drop-set-superset-plan.md, section 5; PRD 13.29): drop sets, supersets and
// the profile photo. Older records get "none" in the new fields; nothing else changes.
// Pure functions, shared by the Dexie upgrade and the backup import.

type Loose = Record<string, unknown>

const withSuperset = (row: Loose): Loose => ({ ...row, supersetId: row.supersetId ?? null })

export function routineToV8<T extends Loose>(routine: T): T {
  if (!Array.isArray(routine.days)) return routine
  return {
    ...routine,
    days: routine.days.map((day: Loose) =>
      Array.isArray(day.exercises) ? { ...day, exercises: day.exercises.map(withSuperset) } : day,
    ),
  }
}

export function sessionToV8<T extends Loose>(session: T): T {
  if (!Array.isArray(session.exercises)) return session
  return {
    ...session,
    exercises: session.exercises.map((exercise: Loose) => ({
      ...withSuperset(exercise),
      sets: Array.isArray(exercise.sets)
        ? exercise.sets.map((set: Loose) => ({ ...set, isDrop: set.isDrop ?? false }))
        : exercise.sets,
    })),
  }
}

export function profileToV8<T extends Loose>(profile: T): T {
  return { ...profile, photo: profile.photo ?? null }
}
