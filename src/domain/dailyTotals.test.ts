import { describe, expect, it } from 'vitest'
import { entryTotals, sumTotals } from './dailyTotals.ts'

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
