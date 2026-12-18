import { describe, expect, it } from 'vitest'
import type { SessionExercise, WorkoutSession } from '../db/types.ts'
import {
  addSet,
  copyLastSets,
  moveExercise,
  newSet,
  removeExercise,
  removeSet,
  toggleSetDone,
  updateSet,
} from './sessionEdit.ts'

function exercise(id: string, restSeconds = 90): SessionExercise {
  return {
    id,
    exerciseId: `ex-${id}`,
    name: id,
    type: 'weighted',
    restSeconds,
    targetSets: null,
    targetReps: null,
    targetWeightKg: null,
    targetDurationSeconds: null,
    targetDistanceM: null,
    sets: [newSet(`${id}-1`, { weightKg: 60, reps: 8 })],
  }
}

function session(): WorkoutSession {
  return {
    id: 's',
    routineId: null,
    dayId: null,
    title: 'Workout',
    routineName: null,
    date: '2026-11-23',
    startedAt: 0,
    endedAt: null,
    status: 'active',
    exerciseIds: [],
    exercises: [exercise('a'), exercise('b', 0)],
    restTimer: null,
    createdAt: 0,
    updatedAt: 0,
  }
}

describe('session sets', () => {
  it('a new set copies the last set and is not done', () => {
    const s = addSet(session(), 'a', 'a-2')
    expect(s.exercises[0]?.sets[1]).toEqual({
      id: 'a-2',
      weightKg: 60,
      reps: 8,
      done: false,
      isWarmup: false,
      rir: null,
      rpe: null,
      notes: '',
      durationSeconds: null,
      distanceM: null,
    })
  })

  it('marking done starts the rest timer; un-marking does not', () => {
    const done = toggleSetDone(session(), 'a', 'a-1', 1_000)
    expect(done.exercises[0]?.sets[0]?.done).toBe(true)
    expect(done.restTimer).toEqual({ status: 'running', endsAt: 91_000, durationMs: 90_000 })
    const undone = toggleSetDone({ ...done, restTimer: null }, 'a', 'a-1', 2_000)
    expect(undone.exercises[0]?.sets[0]?.done).toBe(false)
    expect(undone.restTimer).toBeNull()
  })

  it('no timer when the exercise has 0 s rest', () => {
    expect(toggleSetDone(session(), 'b', 'b-1', 0).restTimer).toBeNull()
  })

  it('updates and removes a single set', () => {
    let s = updateSet(session(), 'a', 'a-1', { isWarmup: true, rir: 2, notes: 'easy' })
    expect(s.exercises[0]?.sets[0]).toMatchObject({ isWarmup: true, rir: 2, notes: 'easy', reps: 8 })
    s = removeSet(s, 'a', 'a-1')
    expect(s.exercises[0]?.sets).toEqual([])
  })

  it('moves and removes exercises', () => {
    expect(moveExercise(session(), 'b', -1).exercises.map((e) => e.id)).toEqual(['b', 'a'])
    expect(removeExercise(session(), 'a').exercises.map((e) => e.id)).toEqual(['b'])
  })
})

describe('copyLastSets', () => {
  const last = [
    { weightKg: 62.5, reps: 8 },
    { weightKg: 62.5, reps: 7 },
  ]
  let n = 0
  const newId = () => `new-${++n}`

  it('replaces the sets with last time, not done', () => {
    const result = copyLastSets(session(), 'a', last, newId)
    const sets = result.exercises.find((e) => e.id === 'a')!.sets
    expect(sets.map((s) => [s.weightKg, s.reps, s.done, s.isWarmup])).toEqual([
      [62.5, 8, false, false],
      [62.5, 7, false, false],
    ])
    expect(new Set(sets.map((s) => s.id)).size).toBe(2)
  })

  it('leaves other exercises alone', () => {
    const before = session()
    const result = copyLastSets(before, 'a', last, newId)
    expect(result.exercises.filter((e) => e.id !== 'a')).toEqual(before.exercises.filter((e) => e.id !== 'a'))
  })

  it('does nothing once a set is done, or without history', () => {
    const done = updateSet(session(), 'a', 'a-1', { done: true })
    expect(copyLastSets(done, 'a', last, newId)).toBe(done)
    const s = session()
    expect(copyLastSets(s, 'a', [], newId)).toBe(s)
    expect(copyLastSets(s, 'missing', last, newId)).toBe(s)
  })
})
