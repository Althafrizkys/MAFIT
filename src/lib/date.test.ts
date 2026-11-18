import { describe, expect, it } from 'vitest'
import { isValidDateString, toLocalDateString } from './date.ts'

describe('toLocalDateString', () => {
  it('uses the local calendar date with zero padding', () => {
    expect(toLocalDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('isValidDateString', () => {
  it('accepts real dates and leap days', () => {
    expect(isValidDateString('2000-02-29')).toBe(true)
  })
  it('rejects impossible dates and bad formats', () => {
    expect(isValidDateString('2026-02-30')).toBe(false)
    expect(isValidDateString('2026-13-01')).toBe(false)
    expect(isValidDateString('15-06-2000')).toBe(false)
    expect(isValidDateString('')).toBe(false)
  })
})
