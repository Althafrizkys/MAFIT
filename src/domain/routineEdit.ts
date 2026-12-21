// Routine edits as pure functions (PRD 6.2). Each returns a new routine object.
import type { Routine, RoutineDay, RoutineExercise } from '../db/types.ts'
import type { ExerciseType } from './exercises.ts'
import { moveItem } from './listOrder.ts'
import type { ScheduleMode } from './schedule.ts'
import { normalizeIndex } from './schedule.ts'
import { joinWithNext, leaveSuperset, moveInSupersets, normalizeSupersets } from './superset.ts'

export const DEFAULT_TARGET_SETS = 3
export const DEFAULT_TARGET_REPS = 10
export const DEFAULT_REST_SECONDS = 90
/** Timed: seconds per set. Cardio: one 30-minute set, no rest (docs/exercise-types-plan.md). */
export const DEFAULT_TARGET_SECONDS = 60
export const DEFAULT_CARDIO_SECONDS = 30 * 60

/** A new routine row with the default targets for the exercise's type and the default rest. */
export function newExerciseRow(
  id: string,
  exerciseId: string,
  type: ExerciseType,
  restSeconds: number = DEFAULT_REST_SECONDS,
): RoutineExercise {
  const cardio = type === 'cardio'
  return {
    id,
    exerciseId,
    targetSets: cardio ? 1 : DEFAULT_TARGET_SETS,
    targetReps: DEFAULT_TARGET_REPS,
    targetWeightKg: null,
    restSeconds: cardio ? 0 : restSeconds,
    targetDurationSeconds: cardio ? DEFAULT_CARDIO_SECONDS : type === 'timed' ? DEFAULT_TARGET_SECONDS : null,
    targetDistanceM: null,
    supersetId: null,
  }
}
export const WEEKDAY_COUNT = 7

function mapDay(routine: Routine, dayId: string, change: (day: RoutineDay) => RoutineDay): Routine {
  return { ...routine, days: routine.days.map((day) => (day.id === dayId ? change(day) : day)) }
}

export function renameRoutine(routine: Routine, name: string): Routine {
  return { ...routine, name }
}

export function setScheduleMode(routine: Routine, scheduleMode: ScheduleMode): Routine {
  return {
    ...routine,
    scheduleMode,
    nextDayIndex: normalizeIndex(routine.nextDayIndex, routine.days.length),
  }
}

export function addDay(routine: Routine, day: RoutineDay): Routine {
  return { ...routine, days: [...routine.days, day] }
}

export function renameDay(routine: Routine, dayId: string, name: string): Routine {
  return mapDay(routine, dayId, (day) => ({ ...day, name }))
}

/** Removes a day, clears weekdays that pointed at it and keeps the rotation on the same next day. */
export function removeDay(routine: Routine, dayId: string): Routine {
  const index = routine.days.findIndex((day) => day.id === dayId)
  if (index < 0) return routine
  const days = routine.days.filter((day) => day.id !== dayId)
  const next = index < routine.nextDayIndex ? routine.nextDayIndex - 1 : routine.nextDayIndex
  return {
    ...routine,
    days,
    weekdays: routine.weekdays.map((id) => (id === dayId ? null : id)),
    nextDayIndex: normalizeIndex(next, days.length),
  }
}

/** Moves a day; the rotation keeps pointing at the same day. */
export function moveDay(routine: Routine, dayId: string, direction: -1 | 1): Routine {
  const from = routine.days.findIndex((day) => day.id === dayId)
  const to = from + direction
  if (from < 0 || to < 0 || to >= routine.days.length) return routine
  let next = routine.nextDayIndex
  if (next === from) next = to
  else if (next === to) next = from
  return { ...routine, days: moveItem(routine.days, dayId, direction), nextDayIndex: next }
}

/** Weekly mode: assigns a day (or rest, null) to a weekday, Monday = 0. */
export function setWeekday(routine: Routine, weekday: number, dayId: string | null): Routine {
  const weekdays = Array.from({ length: WEEKDAY_COUNT }, (_, i) => routine.weekdays[i] ?? null)
  if (weekday < 0 || weekday >= WEEKDAY_COUNT) return routine
  weekdays[weekday] = dayId
  return { ...routine, weekdays }
}

/** Rotation mode: makes `dayId` the next day. */
export function setNextDay(routine: Routine, dayId: string): Routine {
  const index = routine.days.findIndex((day) => day.id === dayId)
  return index < 0 ? routine : { ...routine, nextDayIndex: index }
}

export function addExerciseRow(routine: Routine, dayId: string, row: RoutineExercise): Routine {
  return mapDay(routine, dayId, (day) => ({ ...day, exercises: [...day.exercises, row] }))
}

export type RoutineExercisePatch = Partial<Omit<RoutineExercise, 'id' | 'exerciseId'>>

export function updateExerciseRow(
  routine: Routine,
  dayId: string,
  rowId: string,
  patch: RoutineExercisePatch,
): Routine {
  return mapDay(routine, dayId, (day) => ({
    ...day,
    exercises: day.exercises.map((row) => (row.id === rowId ? { ...row, ...patch } : row)),
  }))
}

export function removeExerciseRow(routine: Routine, dayId: string, rowId: string): Routine {
  return mapDay(routine, dayId, (day) => ({
    ...day,
    exercises: normalizeSupersets(day.exercises.filter((row) => row.id !== rowId)),
  }))
}

export function moveExerciseRow(
  routine: Routine,
  dayId: string,
  rowId: string,
  direction: -1 | 1,
): Routine {
  return mapDay(routine, dayId, (day) => ({
    ...day,
    exercises: moveInSupersets(day.exercises, rowId, direction),
  }))
}

/** Superset with the exercise below (docs/drop-set-superset-plan.md, section 4). */
export function joinExerciseRow(routine: Routine, dayId: string, rowId: string, newSupersetId: string): Routine {
  return mapDay(routine, dayId, (day) => ({ ...day, exercises: joinWithNext(day.exercises, rowId, newSupersetId) }))
}

export function releaseExerciseRow(routine: Routine, dayId: string, rowId: string): Routine {
  return mapDay(routine, dayId, (day) => ({ ...day, exercises: leaveSuperset(day.exercises, rowId) }))
}
