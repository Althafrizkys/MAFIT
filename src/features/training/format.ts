import type { LastPerformance } from '../../db/sessions.ts'
import type { SessionSet } from '../../db/types.ts'
import type { ExerciseType } from '../../domain/exercises.ts'
import { formatAmount } from '../../lib/number.ts'

/** "60 kg × 8", "+10 kg × 8" (bodyweight with extra load), "12 reps" (bodyweight). */
export function formatSet(type: ExerciseType, set: Pick<SessionSet, 'weightKg' | 'reps'>): string {
  const reps = set.reps === null ? '–' : String(set.reps)
  if (type === 'bodyweight') {
    return set.weightKg !== null && set.weightKg > 0
      ? `+${formatAmount(set.weightKg)} kg × ${reps}`
      : `${reps} reps`
  }
  return `${set.weightKg === null ? '–' : formatAmount(set.weightKg)} kg × ${reps}`
}

/** Compact "last time" line: "60 × 8 · 60 × 8 · 55 × 10" (bodyweight: "12 · +10 × 8"). */
export function formatLastPerformance(type: ExerciseType, last: LastPerformance): string {
  return last.sets
    .map((set) => {
      const hasLoad = set.weightKg !== null && set.weightKg > 0
      if (type === 'bodyweight') return hasLoad ? `+${formatAmount(set.weightKg!)} × ${set.reps}` : String(set.reps)
      return `${formatAmount(set.weightKg ?? 0)} × ${set.reps}`
    })
    .join(' · ')
}

/** "3 × 8 @ 60 kg", or "3 × 8" without a weight. */
export function formatTarget(sets: number, reps: number, weightKg: number | null): string {
  return weightKg === null ? `${sets} × ${reps}` : `${sets} × ${reps} @ ${formatAmount(weightKg)} kg`
}
