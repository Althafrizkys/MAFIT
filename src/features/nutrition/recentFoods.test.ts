import { describe, expect, it } from 'vitest'
import { recentFoods } from './recentFoods.ts'

const foods = [{ id: 'oats' }, { id: 'egg' }, { id: 'rice' }, { id: 'milk' }]
const entry = (foodId: string, servings: number, createdAt: number) => ({ foodId, servings, createdAt })

describe('recentFoods', () => {
  it('lists each food once, newest first, with its latest servings', () => {
    const result = recentFoods(
      [entry('egg', 2, 10), entry('oats', 0.6, 20), entry('egg', 3, 30)],
      foods,
    )
    expect(result).toEqual([
      { food: { id: 'egg' }, servings: 3 },
      { food: { id: 'oats' }, servings: 0.6 },
    ])
  })

  it('skips foods that are gone and respects the limit', () => {
    const result = recentFoods(
      [entry('deleted', 1, 40), entry('rice', 1, 30), entry('milk', 1, 20), entry('egg', 1, 10)],
      foods,
      2,
    )
    expect(result.map((r) => r.food.id)).toEqual(['rice', 'milk'])
  })

  it('is empty without entries', () => {
    expect(recentFoods([], foods)).toEqual([])
  })
})
