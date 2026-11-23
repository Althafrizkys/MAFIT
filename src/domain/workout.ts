// Workout totals (PRD 6.4, 11.6; docs/phase-2-plan.md decisions C and #8). Pure functions.

export type SetLike = {
  weightKg: number | null
  reps: number | null
  done: boolean
  isWarmup: boolean
}

/** A set counts toward totals when it is done, not a warm-up, and has at least one rep. */
export function isWorkingSet(set: SetLike): boolean {
  return set.done && !set.isWarmup && set.reps !== null && set.reps > 0
}

/** Volume = weight × reps. For bodyweight exercises the weight is the extra load only. */
export function setVolumeKg(set: SetLike): number {
  return isWorkingSet(set) ? (set.weightKg ?? 0) * (set.reps ?? 0) : 0
}

export type WorkoutTotals = { sets: number; reps: number; volumeKg: number }

export function workoutTotals(exercises: readonly { sets: readonly SetLike[] }[]): WorkoutTotals {
  let sets = 0
  let reps = 0
  let volumeKg = 0
  for (const exercise of exercises) {
    for (const set of exercise.sets) {
      if (!isWorkingSet(set)) continue
      sets += 1
      reps += set.reps ?? 0
      volumeKg += setVolumeKg(set)
    }
  }
  return { sets, reps, volumeKg }
}

/** Sets not marked done: shown as a warning before finishing. */
export function countUndoneSets(exercises: readonly { sets: readonly SetLike[] }[]): number {
  return exercises.reduce((sum, exercise) => sum + exercise.sets.filter((s) => !s.done).length, 0)
}

/** Set labels as shown to the user: warm-ups are "W", working sets are numbered 1, 2, 3… */
export function setLabels(sets: readonly { isWarmup: boolean }[]): string[] {
  let working = 0
  return sets.map((set) => {
    if (set.isWarmup) return 'W'
    working += 1
    return String(working)
  })
}
