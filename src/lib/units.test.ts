import { describe, expect, it } from 'vitest'
import { cmToFeetInches, feetInchesToCm, kgToLb, lbToKg } from './units.ts'

describe('weight units', () => {
  it('1 lb is exactly 0.45359237 kg', () => {
    expect(lbToKg(1)).toBe(0.45359237)
  })
  it('round-trips kg -> lb -> kg', () => {
    expect(lbToKg(kgToLb(72.3))).toBeCloseTo(72.3, 10)
  })
})

describe('height units', () => {
  it('182.88 cm is 6 ft 0 in', () => {
    const { feet, inches } = cmToFeetInches(182.88)
    expect(feet).toBe(6)
    expect(inches).toBeCloseTo(0, 10)
  })
  it('5 ft 9 in = 175.26 cm', () => {
    expect(feetInchesToCm(5, 9)).toBeCloseTo(175.26, 10)
  })
})
