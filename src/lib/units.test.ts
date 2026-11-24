import { describe, expect, it } from 'vitest'
import {
  cmToFeetInches,
  displayWeight,
  feetInchesToCm,
  formatHeight,
  formatVolume,
  formatWeight,
  formatWeightValue,
  kgToLb,
  lbToKg,
  toFeetInches,
  toKg,
  displayLength,
  formatLength,
  lengthUnitFor,
  toCm,
} from './units.ts'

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

describe('unit preferences', () => {
  it('shows kg as stored and lb with at most one decimal', () => {
    expect(displayWeight(72.35, 'kg')).toBe(72.35)
    expect(displayWeight(72.35, 'lb')).toBe(159.5)
    expect(formatWeight(72.36, 'kg')).toBe('72.4 kg')
    expect(formatWeight(100, 'lb')).toBe('220.5 lb')
    expect(formatWeightValue(60, 'kg')).toBe('60')
  })

  it('a weight typed in lb shows the same number again', () => {
    const kg = toKg(135, 'lb')
    expect(kg).toBeCloseTo(61.235, 3)
    expect(formatWeight(kg, 'lb')).toBe('135 lb')
    expect(toKg(60, 'kg')).toBe(60)
  })

  it('formats volume as whole numbers', () => {
    expect(formatVolume(4250.4, 'kg')).toBe('4,250 kg')
    expect(formatVolume(1000, 'lb')).toBe('2,205 lb')
  })

  it('formats height in cm or whole feet and inches', () => {
    expect(formatHeight(175, 'cm')).toBe('175 cm')
    expect(formatHeight(180.55, 'cm')).toBe('180.6 cm')
    expect(formatHeight(175, 'ftin')).toBe('5 ft 9 in')
    // 182.5 cm = 71.85 in -> 72 in: 6 ft 0 in, never 5 ft 12 in.
    expect(toFeetInches(182.5)).toEqual({ feet: 6, inches: 0 })
  })
})

describe('body circumferences', () => {
  it('follow the height unit and convert both ways', () => {
    expect(lengthUnitFor('cm')).toBe('cm')
    expect(lengthUnitFor('ftin')).toBe('in')
    expect(formatLength(82.5, 'cm')).toBe('82.5 cm')
    expect(formatLength(82.5, 'in')).toBe('32.5 in')
    expect(toCm(32.5, 'in')).toBeCloseTo(82.55, 2)
    expect(displayLength(82.55, 'in')).toBe(32.5)
  })
})
