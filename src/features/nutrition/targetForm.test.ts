import { describe, expect, it } from 'vitest'
import { validateTarget } from './targetForm.ts'

describe('validateTarget', () => {
  it('rounds to whole kcal and grams', () => {
    expect(validateTarget({ calories: '2123,6', protein: '144', fat: '57,6' })).toEqual({
      ok: true,
      value: { calorieTarget: 2124, proteinGrams: 144, fatGrams: 58 },
    })
  })
  it('rejects empty, zero and absurd values', () => {
    const result = validateTarget({ calories: '0', protein: '', fat: '5000' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(['calories', 'fat', 'protein'])
  })
})
