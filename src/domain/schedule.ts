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

// ---- Workout schedule overview on Home (docs/phase-3-plan.md, decision G) ----

export type ScheduleSlot<D> = {
  /** null: a weekday without a planned day (rest). */
  day: D | null
  isRest: boolean
  /** Weekly: the weekday of the given date. Rotation: the next day to train. */
  isCurrent: boolean
}

/** Weekly: Monday … Sunday. A weekday without a day, or pointing at a missing day, is rest. */
export function weekSlots<D extends DayLike>(routine: ScheduleLike<D>, date: string): ScheduleSlot<D>[] {
  const current = weekdayIndex(date)
  return Array.from({ length: 7 }, (_, weekday) => {
    const dayId = routine.weekdays[weekday] ?? null
    const day = dayId === null ? null : (routine.days.find((d) => d.id === dayId) ?? null)
    return { day, isRest: day === null || day.isRest, isCurrent: weekday === current }
  })
}

/** Rotation: one full round of days, starting at the next day to train. */
export function rotationSlots<D extends DayLike>(routine: ScheduleLike<D>): ScheduleSlot<D>[] {
  const count = routine.days.length
  const start = normalizeIndex(routine.nextDayIndex, count)
  return Array.from({ length: count }, (_, offset) => {
    const day = routine.days[(start + offset) % count]!
    return { day, isRest: day.isRest, isCurrent: offset === 0 }
  })
}
