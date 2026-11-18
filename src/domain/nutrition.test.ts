import { describe, expect, it } from 'vitest'
import { calculateBmr, calculateCarbGrams, calculateTdee, macroCalories } from './nutrition.ts'

describe('calculateBmr (Mifflin-St Jeor)', () => {
  it('male 80 kg, 180 cm, 25 y = 1805', () => {
    expect(calculateBmr({ sex: 'male', weightKg: 80, heightCm: 180, ageYears: 25 })).toBe(1805)
  })
  it('female 80 kg, 180 cm, 25 y = 1639', () => {
    expect(calculateBmr({ sex: 'female', weightKg: 80, heightCm: 180, ageYears: 25 })).toBe(1639)
  })
  it('rejects non-positive input', () => {
    expect(() => calculateBmr({ sex: 'male', weightKg: 0, heightCm: 180, ageYears: 25 })).toThrow(RangeError)
  })
})

describe('calculateTdee', () => {
  it('multiplies BMR by the activity factor', () => {
    expect(calculateTdee(1805, 'moderatelyActive')).toBeCloseTo(2797.75, 5)
    expect(calculateTdee(1000, 'sedentary')).toBeCloseTo(1200, 5)
  })
})

describe('macroCalories', () => {
  it('uses 4/4/9 kcal per gram', () => {
    expect(macroCalories({ protein: 150, carbs: 215, fat: 60 })).toBe(2000)
  })
})

describe('calculateCarbGrams', () => {
  it('fills the remaining calories with carbs', () => {
    expect(calculateCarbGrams({ calorieTarget: 2000, proteinGrams: 150, fatGrams: 60 })).toEqual({
      carbGrams: 215,
      overBudgetKcal: 0,
    })
  })
  it('clamps to 0 and reports the overshoot', () => {
    expect(calculateCarbGrams({ calorieTarget: 1000, proteinGrams: 150, fatGrams: 60 })).toEqual({
      carbGrams: 0,
      overBudgetKcal: 140,
    })
  })
})
