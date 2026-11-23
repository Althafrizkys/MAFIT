// Today's workout from a routine (PRD 6.2.1; docs/phase-2-plan.md decision D). Pure functions.
import { parseLocalDate } from '../lib/dateNav.ts'

export type ScheduleMode = 'weekly' | 'rotation'

/** Monday = 0 … Sunday = 6 for a local 'YYYY-MM-DD' date. */
export function weekdayIndex(date: string): number {
  return (parseLocalDate(date).getDay() + 6) % 7
}

/** Wraps any index into 0..length-1 (0 for an empty list). */
export function normalizeIndex(index: number, length: number): number {
  if (length <= 0 || !Number.isFinite(index)) return 0
  const i = Math.trunc(index)
  return ((i % length) + length) % length
}

/** Rotation: the day after `dayIndex`, wrapping to the first. */
export function nextRotationIndex(dayIndex: number, length: number): number {
  return length <= 0 ? 0 : normalizeIndex(dayIndex + 1, length)
}

type DayLike = { id: string; isRest: boolean }
type ScheduleLike<D extends DayLike> = {
  scheduleMode: ScheduleMode
  days: readonly D[]
  weekdays: readonly (string | null)[]
  nextDayIndex: number
}

export type PlannedDay<D> =
  | { kind: 'workout'; day: D; index: number }
  | { kind: 'rest'; day: D | null; index: number | null }
  | { kind: 'empty' }

/**
 * Weekly: the day assigned to the weekday of `date` (unassigned = rest).
 * Rotation: the day the rotation points at, independent of the calendar.
 */
export function plannedDay<D extends DayLike>(routine: ScheduleLike<D>, date: string): PlannedDay<D> {
  if (routine.days.length === 0) return { kind: 'empty' }

  if (routine.scheduleMode === 'weekly') {
    const dayId = routine.weekdays[weekdayIndex(date)] ?? null
    const index = dayId === null ? -1 : routine.days.findIndex((d) => d.id === dayId)
    const day = index >= 0 ? routine.days[index] : undefined
    if (!day) return { kind: 'rest', day: null, index: null }
    return day.isRest ? { kind: 'rest', day, index } : { kind: 'workout', day, index }
  }

  const index = normalizeIndex(routine.nextDayIndex, routine.days.length)
  const day = routine.days[index]!
  return day.isRest ? { kind: 'rest', day, index } : { kind: 'workout', day, index }
}
