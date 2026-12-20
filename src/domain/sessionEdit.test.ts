import { describe, expect, it } from 'vitest'
import type { SessionExercise, WorkoutSession } from '../db/types.ts'
import {
  addDrop,
  addSet,
  canBeDrop,
  copyLastSets,
  joinExercise,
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
    supersetId: null,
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
      isDrop: false,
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

describe('drop sets', () => {
  const labels = (s: WorkoutSession) => s.exercises[0]!.sets.map((set) => (set.isDrop ? 'D' : set.isWarmup ? 'W' : 'S')).join('')
  const withDrops = () => addDrop(addDrop(addSet(session(), 'a', 'a-2'), 'a', 'a-1', 'd1'), 'a', 'a-1', 'd2')

  it('adds drops below their set, with its weight and no reps', () => {
    const s = withDrops()
    expect(s.exercises[0]!.sets.map((set) => set.id)).toEqual(['a-1', 'd1', 'd2', 'a-2'])
    expect(s.exercises[0]!.sets[1]).toMatchObject({ weightKg: 60, reps: null, isDrop: true, done: false })
  })

  it('copies the lowered weight of the last drop', () => {
    const s = addDrop(updateSet(addDrop(session(), 'a', 'a-1', 'd1'), 'a', 'd1', { weightKg: 45 }), 'a', 'a-1', 'd2')
    expect(s.exercises[0]!.sets.at(-1)?.weightKg).toBe(45)
  })

  it('a new set copies the last real set, not its drop', () => {
    const s = updateSet(addDrop(session(), 'a', 'a-1', 'd1'), 'a', 'd1', { weightKg: 40, reps: 12 })
    expect(addSet(s, 'a', 'a-2').exercises[0]!.sets.at(-1)).toMatchObject({ weightKg: 60, reps: 8, isDrop: false })
  })

  it('rest starts only after the last drop', () => {
    const first = toggleSetDone(withDrops(), 'a', 'a-1', 1_000)
    expect(first.restTimer).toBeNull()
    const second = toggleSetDone(first, 'a', 'd1', 2_000)
    expect(second.restTimer).toBeNull()
    expect(toggleSetDone(second, 'a', 'd2', 3_000).restTimer).toMatchObject({ status: 'running', endsAt: 93_000 })
  })

  it('removing a set removes its drops; removing a drop does not', () => {
    expect(removeSet(withDrops(), 'a', 'a-1').exercises[0]!.sets.map((set) => set.id)).toEqual(['a-2'])
    expect(removeSet(withDrops(), 'a', 'd1').exercises[0]!.sets.map((set) => set.id)).toEqual(['a-1', 'd2', 'a-2'])
  })

  it('a drop without a working set above it becomes a working set', () => {
    expect(labels(updateSet(withDrops(), 'a', 'a-1', { isWarmup: true }))).toBe('WSDS')
  })

  it('only a set below a working set or a drop can become one', () => {
    const { sets } = withDrops().exercises[0]!
    expect(canBeDrop(sets, 'a-1')).toBe(false)
    expect(canBeDrop(sets, 'a-2')).toBe(true)
    const warm = updateSet(addSet(session(), 'a', 'a-2'), 'a', 'a-1', { isWarmup: true })
    expect(canBeDrop(warm.exercises[0]!.sets, 'a-2')).toBe(false)
  })

  it('"same as last time" brings the drops back', () => {
    const s = copyLastSets(session(), 'a', [{ weightKg: 60, reps: 10 }, { weightKg: 45, reps: 8, isDrop: true }], () => crypto.randomUUID())
    expect(labels(s)).toBe('SD')
  })
})

describe('supersets in a workout', () => {
  it('rest starts after the last exercise of the round', () => {
    const pair = { ...session(), exercises: [exercise('a'), exercise('b', 60)] }
    const s = joinExercise(pair, 'a', 'x')
    const first = toggleSetDone(s, 'a', 'a-1', 1_000)
    expect(first.restTimer).toBeNull()
    expect(toggleSetDone(first, 'b', 'b-1', 2_000).restTimer).toMatchObject({ endsAt: 62_000 })
  })

  it('a removed exercise releases its partner', () => {
    const s = removeExercise(joinExercise(session(), 'a', 'x'), 'a')
    expect(s.exercises.map((e) => e.supersetId)).toEqual([null])
  })
})
