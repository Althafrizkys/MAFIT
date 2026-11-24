import { describe, expect, it } from 'vitest'
import { overviewWeeks, progressOverview } from './overview.ts'
import type { OverviewInput } from './overview.ts'

// 2026-11-25 is a Wednesday: this week = Mon 23..Wed 25, last week = Mon 16..Sun 22.
const TODAY = '2026-11-25'

const set = (weightKg: number, reps: number, extra: { done?: boolean; isWarmup?: boolean } = {}) => ({
  weightKg,
  reps,
  done: extra.done ?? true,
  isWarmup: extra.isWarmup ?? false,
})
const session = (date: string, sets: ReturnType<typeof set>[]) => ({ date, exercises: [{ sets }] })
const entry = (date: string, calories: number, servings = 1) => ({
  date,
  servings,
  snapshot: { calories, protein: 0, carbs: 0, fat: 0 },
})

const EMPTY: OverviewInput = { sessions: [], entries: [], targets: [], weights: [] }

describe('overviewWeeks', () => {
  it('uses Monday up to today, and the full week before', () => {
    expect(overviewWeeks(TODAY)).toEqual({
      thisWeek: { start: '2026-11-23', end: '2026-11-25' },
      lastWeek: { start: '2026-11-16', end: '2026-11-22' },
    })
  })

  it('on a Monday, this week is today only', () => {
    expect(overviewWeeks('2026-11-23').thisWeek).toEqual({ start: '2026-11-23', end: '2026-11-23' })
  })
})

describe('progressOverview', () => {
  it('counts workouts and volume per week, working sets only', () => {
    const result = progressOverview(
      {
        ...EMPTY,
        sessions: [
          session('2026-11-23', [set(100, 5), set(50, 10, { isWarmup: true })]),
          session('2026-11-25', [set(60, 10), set(60, 10, { done: false })]),
          session('2026-11-16', [set(80, 5)]),
          session('2026-11-22', [set(20, 10)]),
          session('2026-11-15', [set(999, 1)]), // two weeks ago: ignored
        ],
      },
      TODAY,
    )
    expect(result.thisWeek).toMatchObject({ workouts: 2, volumeKg: 1100 })
    expect(result.lastWeek).toMatchObject({ workouts: 2, volumeKg: 600 })
  })

  it('averages calories over logged days, against each day’s own target', () => {
    const result = progressOverview(
      {
        ...EMPTY,
        entries: [
          entry('2026-11-23', 1000),
          entry('2026-11-23', 500, 2), // 2000 that day
          entry('2026-11-25', 1800),
          entry('2026-11-17', 2500),
        ],
        targets: [
          { effectiveDate: '2026-11-01', calorieTarget: 2400 },
          { effectiveDate: '2026-11-24', calorieTarget: 2000 },
        ],
      },
      TODAY,
    )
    expect(result.thisWeek.avgCalories).toBe(1900)
    expect(result.thisWeek.avgCalorieTarget).toBe(2200) // Mon 2400, Wed 2000
    expect(result.lastWeek.avgCalories).toBe(2500)
    expect(result.lastWeek.avgCalorieTarget).toBe(2400)
  })

  it('leaves the calorie target empty for logged days without a target', () => {
    const result = progressOverview({ ...EMPTY, entries: [entry('2026-11-23', 1500)] }, TODAY)
    expect(result.thisWeek.avgCalories).toBe(1500)
    expect(result.thisWeek.avgCalorieTarget).toBeNull()
  })

  it('compares average weights', () => {
    const result = progressOverview(
      {
        ...EMPTY,
        weights: [
          { date: '2026-11-23', weightKg: 78 },
          { date: '2026-11-25', weightKg: 77 },
          { date: '2026-11-18', weightKg: 79 },
        ],
      },
      TODAY,
    )
    expect(result.thisWeek.avgWeightKg).toBe(77.5)
    expect(result.lastWeek.avgWeightKg).toBe(79)
    expect(result.weightChangeKg).toBe(-1.5)
  })

  it('shows empty weeks as 0 workouts and no averages', () => {
    const result = progressOverview({ ...EMPTY, weights: [{ date: '2026-11-24', weightKg: 78 }] }, TODAY)
    expect(result.lastWeek).toEqual({
      workouts: 0,
      volumeKg: 0,
      avgCalories: null,
      avgCalorieTarget: null,
      avgWeightKg: null,
    })
    expect(result.weightChangeKg).toBeNull()
  })
})
