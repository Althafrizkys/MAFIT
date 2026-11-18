import { describe, expect, it } from 'vitest'
import { calculateAgeYears, calculateBmi } from './body.ts'

describe('calculateBmi', () => {
  it('80 kg at 180 cm = 24.69', () => {
    expect(calculateBmi(80, 180)).toBeCloseTo(24.691358, 5)
  })
  it('rejects non-positive input', () => {
    expect(() => calculateBmi(80, 0)).toThrow(RangeError)
  })
})

describe('calculateAgeYears', () => {
  it('counts the birthday on its own day', () => {
    expect(calculateAgeYears('2000-06-15', new Date(2026, 5, 14))).toBe(25)
    expect(calculateAgeYears('2000-06-15', new Date(2026, 5, 15))).toBe(26)
  })
  it('rejects a malformed date', () => {
    expect(() => calculateAgeYears('15/06/2000', new Date())).toThrow(RangeError)
  })
})
