import { describe, expect, it } from 'vitest'
import { addMonths, monthWeeks, weekStreak } from './trainingCalendar.ts'

describe('monthWeeks', () => {
  it('starts on Monday and leaves days of other months empty', () => {
    // 1 December 2026 is a Tuesday, the 31st a Thursday.
    const weeks = monthWeeks('2026-12')
    expect(weeks).toHaveLength(5)
    expect(weeks[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'])
    expect(weeks[4]).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', null, null, null])
  })

  it('handles a month of exactly four weeks', () => {
    // February 2027 runs from Monday the 1st to Sunday the 28th.
    expect(monthWeeks('2027-02').flat()).not.toContain(null)
  })
})

it('addMonths crosses years', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01')
  expect(addMonths('2027-01', -1)).toBe('2026-12')
})

describe('weekStreak', () => {
  // 2026-12-21 is a Monday.
  it('counts weeks in a row, several workouts in one week once', () => {
    expect(weekStreak(['2026-12-21', '2026-12-16', '2026-12-14', '2026-12-13'], '2026-12-21')).toBe(3)
  })

  it('is not broken by a running week without a workout, but is by a full one', () => {
    expect(weekStreak(['2026-12-16', '2026-12-09'], '2026-12-21')).toBe(2)
    expect(weekStreak(['2026-12-09'], '2026-12-21')).toBe(0)
    expect(weekStreak([], '2026-12-21')).toBe(0)
  })
})
