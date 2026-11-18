import { describe, expect, it } from 'vitest'
import { parseDecimal, validateOnboarding } from './validate.ts'
import type { OnboardingForm } from './validate.ts'

const TODAY = new Date(2026, 10, 18)

const valid: OnboardingForm = {
  name: '  Mars ',
  sex: 'male',
  dateOfBirth: '2003-05-10',
  height: '175',
  weight: '70,5',
  activityLevel: 'moderatelyActive',
  fitnessGoal: 'maintenance',
}

describe('parseDecimal', () => {
  it('reads dot and comma decimals', () => {
    expect(parseDecimal('70.5')).toBe(70.5)
    expect(parseDecimal('70,5')).toBe(70.5)
  })
  it('returns NaN for empty or non-numeric text', () => {
    expect(parseDecimal('')).toBeNaN()
    expect(parseDecimal('abc')).toBeNaN()
  })
})

describe('validateOnboarding', () => {
  it('accepts a valid form and trims/parses values', () => {
    const result = validateOnboarding(valid, TODAY)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.name).toBe('Mars')
      expect(result.value.weightKg).toBe(70.5)
      expect(result.value.heightCm).toBe(175)
    }
  })

  it('reports every missing field', () => {
    const result = validateOnboarding(
      { name: '', sex: '', dateOfBirth: '', height: '', weight: '', activityLevel: '', fitnessGoal: '' },
      TODAY,
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors)).toHaveLength(7)
  })

  it('rejects out-of-range height, weight and age', () => {
    const result = validateOnboarding(
      { ...valid, height: '50', weight: '5', dateOfBirth: '2020-01-01' },
      TODAY,
    )
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.height).toBe('onboarding.error.height')
      expect(result.errors.weight).toBe('onboarding.error.weight')
      expect(result.errors.dateOfBirth).toBe('onboarding.error.dateOfBirthRange')
    }
  })
})
