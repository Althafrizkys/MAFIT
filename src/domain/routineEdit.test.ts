import { describe, expect, it } from 'vitest'
import type { Routine, RoutineDay } from '../db/types.ts'
import {
  addExerciseRow,
  moveDay,
  newExerciseRow,
  moveExerciseRow,
  removeDay,
  removeExerciseRow,
  setNextDay,
  setScheduleMode,
  setWeekday,
  updateExerciseRow,
} from './routineEdit.ts'

const day = (id: string, isRest = false): RoutineDay => ({ id, name: id, isRest, exercises: [] })

function routine(overrides: Partial<Routine> = {}): Routine {
  return {
    id: 'r',
    name: 'PPL',
    scheduleMode: 'rotation',
    isActive: true,
    days: [day('push'), day('pull'), day('legs'), day('rest', true)],
    weekdays: ['push', 'pull', 'legs', null, 'push', null, null],
    nextDayIndex: 2,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    ...overrides,
  }
}

const ids = (r: Routine) => r.days.map((d) => d.id)

describe('routine days', () => {
  it('removing a day before the pointer keeps the same next day', () => {
    const r = removeDay(routine(), 'push')
    expect(ids(r)).toEqual(['pull', 'legs', 'rest'])
    expect(r.days[r.nextDayIndex]?.id).toBe('legs')
    expect(r.weekdays).toEqual([null, 'pull', 'legs', null, null, null, null])
  })

  it('removing the next day moves on to the day after it, wrapping at the end', () => {
    expect(removeDay(routine(), 'legs').nextDayIndex).toBe(2)
    const last = removeDay(routine({ nextDayIndex: 3 }), 'rest')
    expect(last.nextDayIndex).toBe(0)
  })

  it('moving days keeps the rotation on the same day', () => {
    const r = moveDay(routine(), 'legs', -1)
    expect(ids(r)).toEqual(['push', 'legs', 'pull', 'rest'])
    expect(r.days[r.nextDayIndex]?.id).toBe('legs')
    const r2 = moveDay(routine(), 'pull', 1)
    expect(r2.days[r2.nextDayIndex]?.id).toBe('legs')
    expect(moveDay(routine(), 'push', -1)).toEqual(routine())
  })

  it('sets weekdays and the next rotation day', () => {
    const r = setWeekday(routine({ weekdays: [] }), 6, 'legs')
    expect(r.weekdays).toEqual([null, null, null, null, null, null, 'legs'])
    expect(setWeekday(routine(), 7, 'legs')).toEqual(routine())
    expect(setNextDay(routine(), 'rest').nextDayIndex).toBe(3)
    expect(setNextDay(routine(), 'missing').nextDayIndex).toBe(2)
  })

  it('switching mode keeps a valid pointer', () => {
    expect(setScheduleMode(routine({ nextDayIndex: 9 }), 'weekly').nextDayIndex).toBe(1)
  })
})

describe('routine exercises', () => {
  const row = (id: string) => ({
    id,
    exerciseId: `ex-${id}`,
    targetSets: 3,
    targetReps: 10,
    targetWeightKg: null,
    restSeconds: 90,
    targetDurationSeconds: null,
    targetDistanceM: null,
    supersetId: null,
  })

  it('adds, updates, moves and removes rows in one day only', () => {
    let r = addExerciseRow(routine(), 'push', row('a'))
    r = addExerciseRow(r, 'push', row('b'))
    r = updateExerciseRow(r, 'push', 'a', { targetReps: 8, targetWeightKg: 60 })
    expect(r.days[0]?.exercises[0]).toMatchObject({ targetReps: 8, targetWeightKg: 60 })
    r = moveExerciseRow(r, 'push', 'b', -1)
    expect(r.days[0]?.exercises.map((e) => e.id)).toEqual(['b', 'a'])
    r = removeExerciseRow(r, 'push', 'b')
    expect(r.days[0]?.exercises.map((e) => e.id)).toEqual(['a'])
    expect(r.days[1]?.exercises).toEqual([])
  })
})

describe('newExerciseRow', () => {
  it('takes the default rest from Settings, except for cardio (PRD 13.34)', () => {
    expect(newExerciseRow('r1', 'e1', 'weighted').restSeconds).toBe(90)
    expect(newExerciseRow('r1', 'e1', 'weighted', 60).restSeconds).toBe(60)
    expect(newExerciseRow('r1', 'e1', 'cardio', 60).restSeconds).toBe(0)
  })
})
