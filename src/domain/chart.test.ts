import { describe, expect, it } from 'vitest'
import { datesBetween, dayNumber, niceTicks, rangeStartDate, weeklyAverages, weeklyTotals, weekStart } from './chart.ts'

describe('rangeStartDate', () => {
  it('includes today in the count', () => {
    expect(rangeStartDate('7d', '2026-11-24')).toBe('2026-11-18')
    expect(rangeStartDate('30d', '2026-11-24')).toBe('2026-10-26')
    expect(rangeStartDate('1y', '2026-11-24')).toBe('2025-11-25')
  })
})

describe('dayNumber', () => {
  it('counts whole days, also across a month and DST changes', () => {
    expect(dayNumber('2026-11-24') - dayNumber('2026-11-23')).toBe(1)
    expect(dayNumber('2026-03-30') - dayNumber('2026-03-28')).toBe(2)
    expect(dayNumber('1970-01-01')).toBe(0)
  })
})

describe('weekStart and weeklyAverages', () => {
  it('weeks start on Monday', () => {
    expect(weekStart('2026-11-24')).toBe('2026-11-23') // Tuesday -> Monday
    expect(weekStart('2026-11-29')).toBe('2026-11-23') // Sunday -> Monday before
    expect(weekStart('2026-11-23')).toBe('2026-11-23')
  })

  it('averages each week, oldest first', () => {
    const result = weeklyAverages([
      { date: '2026-11-24', value: 72 },
      { date: '2026-11-17', value: 73 },
      { date: '2026-11-23', value: 71 },
      { date: '2026-11-19', value: 74 },
    ])
    expect(result).toEqual([
      { weekStart: '2026-11-16', average: 73.5, count: 2 },
      { weekStart: '2026-11-23', average: 71.5, count: 2 },
    ])
    expect(weeklyAverages([])).toEqual([])
  })
})

describe('niceTicks', () => {
  it('covers the data with round steps', () => {
    expect(niceTicks(71.2, 74.8)).toEqual([70, 72, 74, 76])
    expect(niceTicks(0, 4250)).toEqual([0, 2000, 4000, 6000])
    expect(niceTicks(150, 168)).toEqual([150, 160, 170])
    expect(niceTicks(71.2, 72.1)).toEqual([71, 71.5, 72, 72.5])
  })

  it('gives a flat series a small band', () => {
    const ticks = niceTicks(72, 72)
    expect(ticks[0]).toBeLessThan(72)
    expect(ticks.at(-1)).toBeGreaterThan(72)
  })

  it('returns nothing for missing data', () => {
    expect(niceTicks(Number.NaN, 5)).toEqual([])
  })
})

describe('weeklyTotals', () => {
  it('sums each of the last weeks, including empty ones, oldest first', () => {
    const result = weeklyTotals(
      [
        { date: '2026-11-24', value: 1000 }, // this week (from Mon 23 Nov)
        { date: '2026-11-23', value: 500 },
        { date: '2026-11-12', value: 800 }, // week of 9 Nov
        { date: '2026-10-01', value: 9999 }, // before the period: ignored
      ],
      3,
      '2026-11-24',
    )
    expect(result).toEqual([
      { weekStart: '2026-11-09', total: 800 },
      { weekStart: '2026-11-16', total: 0 },
      { weekStart: '2026-11-23', total: 1500 },
    ])
  })
})

describe('datesBetween', () => {
  it('lists every date, across a month end', () => {
    expect(datesBetween('2026-10-30', '2026-11-02')).toEqual(['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02'])
    expect(datesBetween('2026-11-02', '2026-11-01')).toEqual([])
  })
})
