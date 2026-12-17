import type { LastPerformance } from '../../db/sessions.ts'
import type { SessionSet, WorkoutSession } from '../../db/types.ts'
import type { ExerciseType } from '../../domain/exercises.ts'
import { t } from '../../i18n/index.ts'
import { formatClockTime, formatDateTime } from '../../lib/time.ts'
import { formatWeightValue } from '../../lib/units.ts'
import type { WeightUnit } from '../../lib/units.ts'

/** "60 kg × 8", "+10 kg × 8" (bodyweight with extra load), "12 reps" (bodyweight). */
export function formatSet(
  type: ExerciseType,
  set: Pick<SessionSet, 'weightKg' | 'reps'>,
  unit: WeightUnit = 'kg',
): string {
  const reps = set.reps === null ? '–' : String(set.reps)
  if (type === 'bodyweight') {
    return set.weightKg !== null && set.weightKg > 0
      ? `+${formatWeightValue(set.weightKg, unit)} ${unit} × ${reps}`
      : `${reps} ${t('exerciseDetail.reps')}`
  }
  return `${set.weightKg === null ? '–' : formatWeightValue(set.weightKg, unit)} ${unit} × ${reps}`
}

/** Compact "last time" line: "60 × 8 · 60 × 8 · 55 × 10" (bodyweight: "12 · +10 × 8"). */
export function formatLastPerformance(type: ExerciseType, last: LastPerformance, unit: WeightUnit = 'kg'): string {
  return last.sets
    .map((set) => {
      const hasLoad = set.weightKg !== null && set.weightKg > 0
      if (type === 'bodyweight') return hasLoad ? `+${formatWeightValue(set.weightKg!, unit)} × ${set.reps}` : String(set.reps)
      return `${formatWeightValue(set.weightKg ?? 0, unit)} × ${set.reps}`
    })
    .join(' · ')
}

/** "3 × 8 @ 60 kg", or "3 × 8" without a weight. */
export function formatTarget(sets: number, reps: number, weightKg: number | null, unit: WeightUnit = 'kg'): string {
  return weightKg === null ? `${sets} × ${reps}` : `${sets} × ${reps} @ ${formatWeightValue(weightKg, unit)} ${unit}`
}

/** A workout still open from an earlier day, e.g. Finish was forgotten (batch 4, finding 15). */
export function isFromEarlierDay(session: Pick<WorkoutSession, 'date'>, today: string): boolean {
  return session.date < today
}

/** "Started 18:05", or "Started Wed, 16 Dec 2026, 18:05" when the workout began on an earlier day. */
export function formatStarted(session: Pick<WorkoutSession, 'date' | 'startedAt'>, today: string): string {
  const when = isFromEarlierDay(session, today) ? formatDateTime(session.startedAt) : formatClockTime(session.startedAt)
  return `${t('session.started')} ${when}`
}
