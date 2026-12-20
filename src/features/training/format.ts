import type { LastPerformance } from '../../db/sessions.ts'
import type { RoutineExercise, SessionSet, WorkoutSession } from '../../db/types.ts'
import type { ExerciseType } from '../../domain/exercises.ts'
import type { PrEvent } from '../../domain/records.ts'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'
import { formatClockTime, formatDateTime } from '../../lib/time.ts'
import { formatWeight, formatWeightValue } from '../../lib/units.ts'
import type { WeightUnit } from '../../lib/units.ts'

type SetShown = Pick<SessionSet, 'weightKg' | 'reps'> &
  Partial<Pick<SessionSet, 'durationSeconds' | 'distanceM' | 'isDrop'>>

/** Sets as one line: " · " between sets, " → " before a drop ("60 × 10 → 45 × 8 · 60 × 9"). */
export function joinSets<T extends { isDrop?: boolean }>(sets: readonly T[], format: (set: T) => string): string {
  return sets.map((set, i) => `${i === 0 ? '' : set.isDrop ? ' → ' : ' · '}${format(set)}`).join('')
}

// ---- Timed and cardio (docs/exercise-types-plan.md) ----

/** Timed set: "45 s". */
export function formatSeconds(seconds: number): string {
  return `${Math.round(seconds)} ${t('time.seconds')}`
}

/** Cardio duration in minutes, as typed: "30 min", "32.5 min". */
export function formatMinutes(seconds: number): string {
  return `${formatAmount(seconds / 60)} ${t('time.minutes')}`
}

/** Distance stored in metres, shown in km with at most 2 decimals: "5 km", "5.25 km". */
export function formatKm(meters: number): string {
  return `${Number((meters / 1000).toFixed(2))} km`
}

/** Pace per km: "6:00 /km". Null without a distance or a duration. */
export function formatPace(seconds: number | null | undefined, meters: number | null | undefined): string | null {
  if (!seconds || !meters || seconds <= 0 || meters <= 0) return null
  const perKm = Math.round(seconds / (meters / 1000))
  return `${Math.floor(perKm / 60)}:${String(perKm % 60).padStart(2, '0')} /km`
}

/** "30 min · 5 km · 6:00 /km"; parts that are not filled in are left out. */
function formatCardio(set: SetShown): string {
  if (!set.durationSeconds) return `– ${t('time.minutes')}`
  const parts = [formatMinutes(set.durationSeconds)]
  if (set.distanceM) parts.push(formatKm(set.distanceM))
  const pace = formatPace(set.durationSeconds, set.distanceM)
  if (pace) parts.push(pace)
  return parts.join(' · ')
}

/** "45 s", or "+10 kg × 45 s" with an extra load. */
function formatTimed(set: SetShown, unit: WeightUnit, withUnit: boolean): string {
  const time = set.durationSeconds ? formatSeconds(set.durationSeconds) : `– ${t('time.seconds')}`
  if (set.weightKg === null || set.weightKg <= 0) return time
  return `+${formatWeightValue(set.weightKg, unit)}${withUnit ? ` ${unit}` : ''} × ${time}`
}

/**
 * "60 kg × 8", "+10 kg × 8" (bodyweight with extra load), "12 reps" (bodyweight),
 * "45 s" (timed), "30 min · 5 km · 6:00 /km" (cardio).
 */
export function formatSet(type: ExerciseType, set: SetShown, unit: WeightUnit = 'kg'): string {
  if (type === 'timed') return formatTimed(set, unit, true)
  if (type === 'cardio') return formatCardio(set)
  const reps = set.reps === null ? '–' : String(set.reps)
  if (type === 'bodyweight') {
    return set.weightKg !== null && set.weightKg > 0
      ? `+${formatWeightValue(set.weightKg, unit)} ${unit} × ${reps}`
      : `${reps} ${t('exerciseDetail.reps')}`
  }
  return `${set.weightKg === null ? '–' : formatWeightValue(set.weightKg, unit)} ${unit} × ${reps}`
}

/**
 * Compact "last time" line: "60 × 8 · 60 × 8 · 55 × 10" (bodyweight: "12 · +10 × 8",
 * timed: "60 s · 45 s", cardio: "30 min · 5 km · 6:00 /km", several sets joined by ", ").
 */
export function formatLastPerformance(
  type: ExerciseType,
  last: { sets: readonly SetShown[] } | LastPerformance,
  unit: WeightUnit = 'kg',
): string {
  if (type === 'timed') return last.sets.map((set) => formatTimed(set, unit, false)).join(' · ')
  if (type === 'cardio') return last.sets.map((set) => formatCardio(set)).join(', ')
  return joinSets<SetShown>(last.sets, (set) => {
    const hasLoad = set.weightKg !== null && set.weightKg > 0
    if (type === 'bodyweight') return hasLoad ? `+${formatWeightValue(set.weightKg!, unit)} × ${set.reps}` : String(set.reps)
    return `${formatWeightValue(set.weightKg ?? 0, unit)} × ${set.reps ?? 0}`
  })
}

/** What a broken record was: "62.5 kg × 8", "75 kg" (est. 1RM), "45 s", "5 km". */
export function formatRecord(
  type: ExerciseType,
  event: Pick<PrEvent, 'kind' | 'value' | 'weightKg' | 'reps'>,
  unit: WeightUnit = 'kg',
): string {
  if (event.kind === 'oneRepMax') return formatWeight(event.value, unit)
  if (event.kind === 'distance') return formatKm(event.value)
  if (event.kind === 'duration') return type === 'timed' ? formatSeconds(event.value) : formatMinutes(event.value)
  return formatSet(type, { weightKg: event.weightKg, reps: event.reps }, unit)
}

/** "3 × 8 @ 60 kg", or "3 × 8" without a weight. */
export function formatTarget(sets: number, reps: number, weightKg: number | null, unit: WeightUnit = 'kg'): string {
  return weightKg === null ? `${sets} × ${reps}` : `${sets} × ${reps} @ ${formatWeightValue(weightKg, unit)} ${unit}`
}

type TargetShown = Pick<
  RoutineExercise,
  'targetSets' | 'targetReps' | 'targetWeightKg' | 'targetDurationSeconds' | 'targetDistanceM'
>

/**
 * A routine or session target for any exercise type: "3 × 8 @ 60 kg", "3 × 60 s",
 * "3 × 45 s @ +10 kg", "30 min · 5 km" (cardio; "2 × …" when more than one set).
 */
export function formatExerciseTarget(type: ExerciseType, target: TargetShown, unit: WeightUnit = 'kg'): string {
  if (type === 'cardio') {
    const minutes = target.targetDurationSeconds ? formatMinutes(target.targetDurationSeconds) : `– ${t('time.minutes')}`
    const text = target.targetDistanceM ? `${minutes} · ${formatKm(target.targetDistanceM)}` : minutes
    return target.targetSets > 1 ? `${target.targetSets} × ${text}` : text
  }
  if (type === 'timed') {
    const time = target.targetDurationSeconds ? formatSeconds(target.targetDurationSeconds) : `– ${t('time.seconds')}`
    const load = target.targetWeightKg ? ` @ +${formatWeightValue(target.targetWeightKg, unit)} ${unit}` : ''
    return `${target.targetSets} × ${time}${load}`
  }
  return formatTarget(target.targetSets, target.targetReps, target.targetWeightKg, unit)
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
