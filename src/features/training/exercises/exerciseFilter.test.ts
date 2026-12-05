import { describe, expect, it } from 'vitest'
import { filterExercises, NO_FILTER } from './exerciseFilter.ts'

const list = [
  { name: 'Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { name: 'Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'dumbbell' },
  { name: 'Push-Up', muscleGroup: 'chest', equipment: 'bodyweight' },
  { name: 'Dumbbell Curl', muscleGroup: 'biceps', equipment: 'dumbbell' },
] as const

const names = (items: readonly { name: string }[]) => items.map((e) => e.name)

describe('filterExercises', () => {
  it('keeps everything without a filter', () => {
    expect(names(filterExercises(list, NO_FILTER))).toEqual(names(list))
  })

  it('filters by equipment (PRD 7.4)', () => {
    expect(names(filterExercises(list, { ...NO_FILTER, equipment: 'dumbbell' }))).toEqual([
      'Dumbbell Bench Press',
      'Dumbbell Curl',
    ])
  })

  it('combines name, muscle group and equipment', () => {
    expect(
      names(filterExercises(list, { query: ' bench ', muscleGroup: 'chest', equipment: 'dumbbell' })),
    ).toEqual(['Dumbbell Bench Press'])
    expect(filterExercises(list, { query: '', muscleGroup: 'biceps', equipment: 'barbell' })).toEqual([])
  })

  it('matches the name case-insensitively', () => {
    expect(names(filterExercises(list, { ...NO_FILTER, query: 'PUSH' }))).toEqual(['Push-Up'])
  })
})
