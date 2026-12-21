import { describe, expect, it } from 'vitest'
import { EMPTY_EXERCISE_FORM, safeReturnTo, validateExercise } from './exerciseForm.ts'

describe('validateExercise', () => {
  it('accepts a complete form and trims the name', () => {
    expect(
      validateExercise({
        name: '  Cable Pullover ',
        muscleGroup: 'back',
        equipment: 'cable',
        type: 'weighted',
        secondaryMuscles: [],
      }),
    ).toEqual({
      ok: true,
      value: { name: 'Cable Pullover', muscleGroup: 'back', equipment: 'cable', type: 'weighted', secondaryMuscles: [] },
    })
  })

  it('drops the main muscle from the secondary ones, and all of them for full body', () => {
    const form = { name: 'Dip', muscleGroup: 'chest', equipment: 'bodyweight', type: 'bodyweight' } as const
    const secondary = (result: ReturnType<typeof validateExercise>) => result.ok && result.value.secondaryMuscles
    expect(secondary(validateExercise({ ...form, secondaryMuscles: ['triceps', 'chest', 'shoulders'] }))).toEqual([
      'shoulders',
      'triceps',
    ])
    expect(secondary(validateExercise({ ...form, muscleGroup: 'fullBody', secondaryMuscles: ['triceps'] }))).toEqual([])
  })

  it('requires a name, a muscle group and equipment', () => {
    const result = validateExercise(EMPTY_EXERCISE_FORM)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(['equipment', 'muscleGroup', 'name'])
  })

  it('rejects a name longer than 60 characters', () => {
    const result = validateExercise({ ...EMPTY_EXERCISE_FORM, name: 'x'.repeat(61), muscleGroup: 'core', equipment: 'other' })
    expect(result.ok).toBe(false)
  })
})

describe('safeReturnTo', () => {
  it('only allows Training paths', () => {
    expect(safeReturnTo('/training/routines/abc', '/x')).toBe('/training/routines/abc')
    expect(safeReturnTo('https://evil.example', '/x')).toBe('/x')
    expect(safeReturnTo('//evil.example', '/x')).toBe('/x')
    expect(safeReturnTo('/nutrition', '/x')).toBe('/x')
    expect(safeReturnTo(null, '/x')).toBe('/x')
  })
})
