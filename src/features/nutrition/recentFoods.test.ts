import { describe, expect, it } from 'vitest'
import { recentFoods, servingsNow } from './recentFoods.ts'

const per100g = { servingSize: 100, servingUnit: 'g' }
const foods = [
  { id: 'oats', ...per100g },
  { id: 'egg', servingSize: 1, servingUnit: 'egg' },
  { id: 'rice', ...per100g },
  { id: 'milk', servingSize: 250, servingUnit: 'ml' },
]
const entry = (foodId: string, servings: number, createdAt: number, snapshot = per100g) => ({
  foodId,
  servings,
  createdAt,
  snapshot,
})

describe('recentFoods', () => {
  it('lists each food once, newest first, with its latest servings', () => {
    const result = recentFoods(
      [entry('egg', 2, 10, foods[1]), entry('oats', 0.6, 20), entry('egg', 3, 30, foods[1])],
      foods,
    )
    expect(result.map((r) => [r.food.id, r.servings])).toEqual([
      ['egg', 3],
      ['oats', 0.6],
    ])
  })

  it('skips foods that are gone and respects the limit', () => {
    const result = recentFoods(
      [entry('deleted', 1, 40), entry('rice', 1, 30), entry('milk', 1, 20, foods[3]), entry('egg', 1, 10)],
      foods,
      2,
    )
    expect(result.map((r) => r.food.id)).toEqual(['rice', 'milk'])
  })

  it('is empty without entries', () => {
    expect(recentFoods([], foods)).toEqual([])
  })
})

describe('servingsNow', () => {
  it('keeps the eaten amount when the serving size was edited', () => {
    // 0.6 × 100 g = 60 g; the food is now per 50 g, so 60 g = 1.2 servings.
    expect(servingsNow({ servings: 0.6, snapshot: per100g }, { servingSize: 50, servingUnit: 'g' })).toBeCloseTo(1.2)
  })
  it('keeps servings when nothing changed or the unit differs', () => {
    expect(servingsNow({ servings: 0.6, snapshot: per100g }, per100g)).toBe(0.6)
    expect(servingsNow({ servings: 2, snapshot: per100g }, { servingSize: 1, servingUnit: 'scoop' })).toBe(2)
  })
})
