import { describe, expect, it } from 'vitest'
import { nutritionDayPath, parseServings } from './entryForm.ts'

describe('parseServings', () => {
  it('accepts decimals with a comma', () => {
    expect(parseServings('1,5')).toBe(1.5)
  })
  it('rejects zero, negatives, empty and absurd values', () => {
    expect(parseServings('0')).toBeNull()
    expect(parseServings('-1')).toBeNull()
    expect(parseServings('')).toBeNull()
    expect(parseServings('500')).toBeNull()
  })
})

describe('nutritionDayPath', () => {
  it('omits the date for today', () => {
    expect(nutritionDayPath('2026-11-20', '2026-11-20')).toBe('/nutrition')
    expect(nutritionDayPath('2026-11-19', '2026-11-20')).toBe('/nutrition?date=2026-11-19')
  })
})
