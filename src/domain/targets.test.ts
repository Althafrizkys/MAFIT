import { describe, expect, it } from 'vitest'
import { checkTarget, recommendTarget, targetForDate } from './targets.ts'

describe('recommendTarget', () => {
  const base = { tdee: 2654, weightKg: 72 }

  it('cutting = TDEE - 20%, protein 2.2 g/kg, fat 0.7 g/kg', () => {
    expect(recommendTarget({ ...base, goal: 'cutting' })).toEqual({
      calorieTarget: 2123,
      proteinGrams: 158,
      fatGrams: 50,
    })
  })
  it('maintenance = TDEE, protein 2 g/kg, fat 0.8 g/kg', () => {
    expect(recommendTarget({ ...base, goal: 'maintenance' })).toEqual({
      calorieTarget: 2654,
      proteinGrams: 144,
      fatGrams: 58,
    })
  })
  it('bulking = TDEE + 10%, protein 1.8 g/kg, fat 1 g/kg', () => {
    expect(recommendTarget({ ...base, goal: 'bulking' })).toEqual({
      calorieTarget: 2919,
      proteinGrams: 130,
      fatGrams: 72,
    })
  })
  it('custom starts from maintenance', () => {
    expect(recommendTarget({ ...base, goal: 'custom' }).calorieTarget).toBe(2654)
  })
  it('rejects non-positive input', () => {
    expect(() => recommendTarget({ tdee: 0, weightKg: 72, goal: 'cutting' })).toThrow(RangeError)
  })
})

describe('checkTarget', () => {
  it('computes carbs and passes a safe target', () => {
    // 2123 - 144*4 - 58*9 = 1025 kcal -> 256.25 g carbs
    expect(checkTarget({ calorieTarget: 2123, proteinGrams: 144, fatGrams: 58 }, 1712.5)).toEqual({
      carbGrams: 256.25,
      belowBmr: false,
      overBudgetKcal: 0,
    })
  })
  it('warns below BMR and when protein + fat exceed the calories', () => {
    const result = checkTarget({ calorieTarget: 1000, proteinGrams: 144, fatGrams: 58 }, 1712.5)
    expect(result.belowBmr).toBe(true)
    expect(result.carbGrams).toBe(0)
    expect(result.overBudgetKcal).toBe(98)
  })
})

describe('targetForDate', () => {
  const targets = [
    { id: 'a', effectiveDate: '2026-11-01' },
    { id: 'b', effectiveDate: '2026-11-15' },
  ]
  it('picks the latest target on or before the date', () => {
    expect(targetForDate(targets, '2026-11-14')?.id).toBe('a')
    expect(targetForDate(targets, '2026-11-15')?.id).toBe('b')
    expect(targetForDate(targets, '2026-12-01')?.id).toBe('b')
  })
  it('returns undefined before the first target', () => {
    expect(targetForDate(targets, '2026-10-31')).toBeUndefined()
  })
})
