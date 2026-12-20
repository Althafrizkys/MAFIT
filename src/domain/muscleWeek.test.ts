import { describe, expect, it } from 'vitest'
import type { ExerciseType } from './exercises.ts'
import { muscleLevel, muscleSets } from './muscleWeek.ts'
import type { ExerciseMuscles } from './muscleWeek.ts'

const EXERCISES: Record<string, ExerciseMuscles> = {
  bench: { main: 'chest', secondary: ['triceps', 'shoulders'] },
  pushdown: { main: 'triceps', secondary: [] },
  burpee: { main: 'fullBody', secondary: ['chest'] },
  run: { main: 'cardio', secondary: ['quads'] },
}
const set = (patch = {}) => ({ weightKg: 60, reps: 8, done: true, isWarmup: false, ...patch })
const exercise = (exerciseId: string, sets: ReturnType<typeof set>[], type: ExerciseType = 'weighted') => ({ exerciseId, type, sets })
const count = (...exercises: ReturnType<typeof exercise>[]) =>
  Object.fromEntries(muscleSets([{ exercises }], (id) => EXERCISES[id]))

describe('muscleSets', () => {
  it('counts 1 for the main muscle and 0.5 for a secondary one, over all exercises', () => {
    expect(count(exercise('bench', [set(), set(), set()]), exercise('pushdown', [set(), set()]))).toEqual({
      chest: 3,
      triceps: 3.5,
      shoulders: 1.5,
    })
  })

  it('leaves out warm-ups, unfinished sets and drops', () => {
    expect(count(exercise('pushdown', [set({ isWarmup: true }), set(), set({ isDrop: true }), set({ done: false })]))).toEqual({
      triceps: 1,
    })
  })

  it('spreads a full body exercise at half', () => {
    const totals = count(exercise('burpee', [set(), set()], 'bodyweight'))
    expect(totals.chest).toBe(1)
    expect(totals.calves).toBe(1)
    expect(Object.keys(totals)).toHaveLength(11)
  })

  it('leaves out cardio and unknown exercises', () => {
    expect(count(exercise('run', [set({ reps: null, durationSeconds: 600 })], 'cardio'), exercise('gone', [set()]))).toEqual({})
  })
})

it('muscleLevel has four steps', () => {
  expect([0, 0.5, 4.5, 5, 9.5, 10, 22].map(muscleLevel)).toEqual([0, 1, 1, 2, 2, 3, 3])
})
