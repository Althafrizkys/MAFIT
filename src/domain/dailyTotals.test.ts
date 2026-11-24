import { describe, expect, it } from 'vitest'
import { averageLoggedCalories, caloriesPerDay, entryTotals, sumTotals } from './dailyTotals.ts'

const egg = { calories: 77, protein: 6.3, carbs: 0.6, fat: 5.3 }

describe('daily totals', () => {
  it('multiplies the snapshot by the servings', () => {
    const t = entryTotals({ servings: 1.5, snapshot: egg })
    expect(t.calories).toBeCloseTo(115.5, 10)
    expect(t.protein).toBeCloseTo(9.45, 10)
  })
  it('sums entries and is zero for an empty day', () => {
    expect(sumTotals([]).calories).toBe(0)
    expect(sumTotals([{ servings: 2, snapshot: egg }, { servings: 1, snapshot: egg }]).calories).toBe(231)
  })
})

describe('calories per day', () => {
  const egg = { calories: 77, protein: 6.3, carbs: 0.6, fat: 5.3 }
  const days = caloriesPerDay(
    [
      { date: '2026-11-22', servings: 2, snapshot: egg },
      { date: '2026-11-22', servings: 1, snapshot: egg },
      { date: '2026-11-24', servings: 1, snapshot: { ...egg, calories: 500 } },
      { date: '2026-11-01', servings: 1, snapshot: egg },
    ],
    ['2026-11-22', '2026-11-23', '2026-11-24'],
  )

  it('sums each date and leaves days without entries empty, not 0', () => {
    expect(days).toEqual([
      { date: '2026-11-22', calories: 231 },
      { date: '2026-11-23', calories: null },
      { date: '2026-11-24', calories: 500 },
    ])
  })

  it('averages only the logged days', () => {
    expect(averageLoggedCalories(days)).toBe(365.5)
    expect(averageLoggedCalories([{ date: 'x', calories: null }])).toBeNull()
  })
})
