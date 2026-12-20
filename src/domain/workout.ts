// Workout totals (PRD 6.4, 11.6; docs/phase-2-plan.md decisions C and #8). Pure functions.

export type SetLike = {
  weightKg: number | null
  reps: number | null
  done: boolean
  isWarmup: boolean
  /** Lighter follow-up without rest (schema v8). Missing on older test data = false. */
  isDrop?: boolean
  /** Timed and cardio sets (schema v6). Missing on older test data = null. */
  durationSeconds?: number | null
  distanceM?: number | null
}

/**
 * A set counts toward totals when it is done, not a warm-up, and has at least one rep
 * or, for timed and cardio, a duration above 0 (docs/exercise-types-plan.md, 2.1).
 */
export function isWorkingSet(set: SetLike): boolean {
  if (!set.done || set.isWarmup) return false
  return (set.reps ?? 0) > 0 || (set.durationSeconds ?? 0) > 0
}

/**
 * Volume = weight × reps. For bodyweight exercises the weight is the extra load only.
 * Timed and cardio sets have no reps, so they add nothing (plan decision D4).
 */
export function setVolumeKg(set: SetLike): number {
  return isWorkingSet(set) ? (set.weightKg ?? 0) * (set.reps ?? 0) : 0
}

export type WorkoutTotals = { sets: number; reps: number; volumeKg: number }

/** Drops add reps and volume, but a set with its drops is one set (plan, section 3). */
export function workoutTotals(exercises: readonly { sets: readonly SetLike[] }[]): WorkoutTotals {
  let sets = 0
  let reps = 0
  let volumeKg = 0
  for (const exercise of exercises) {
    for (const set of exercise.sets) {
      if (!isWorkingSet(set)) continue
      if (!set.isDrop) sets += 1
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

/** Set labels as shown to the user: warm-ups are "W", drops "D", working sets are numbered 1, 2, 3… */
export function setLabels(sets: readonly { isWarmup: boolean; isDrop?: boolean }[]): string[] {
  let working = 0
  return sets.map((set) => {
    if (set.isWarmup) return 'W'
    if (set.isDrop) return 'D'
    working += 1
    return String(working)
  })
}
