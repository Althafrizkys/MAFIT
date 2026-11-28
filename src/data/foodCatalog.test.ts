import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db/db.ts'
import { addEntry } from '../db/foodEntries.ts'
import type { Food } from '../db/types.ts'
import { BUILT_IN_FOOD_DATA } from './builtInFoods.ts'
import { FOOD_GROUPS } from './builtInFoodTypes.ts'
import { builtInFoodAsFood, foodCatalog, matchesFood } from './foodCatalog.ts'

const own: Food = {
  id: 'own1',
  name: 'Ayam geprek',
  servingSize: 1,
  servingUnit: 'porsi',
  calories: 520,
  protein: 30,
  carbs: 40,
  fat: 25,
  createdAt: 1,
  updatedAt: 1,
  deletedAt: null,
}

describe('built-in food data (USDA)', () => {
  it('has about 120 foods with unique, permanent-looking keys', () => {
    expect(BUILT_IN_FOOD_DATA.length).toBeGreaterThanOrEqual(100)
    const keys = BUILT_IN_FOOD_DATA.map((f) => f.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const key of keys) expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('has names and serving units in both languages, and a known group', () => {
    for (const food of BUILT_IN_FOOD_DATA) {
      for (const text of [food.name.en, food.name.id, food.servingUnit.en, food.servingUnit.id]) {
        expect(text.trim(), food.key).not.toBe('')
      }
      expect(FOOD_GROUPS, food.key).toContain(food.group)
      expect([1, 100], food.key).toContain(food.servingSize)
    }
  })

  // USDA uses food-specific energy factors (nuts, honey, corn), so 4/4/9 is only close.
  it('has plausible values: calories match the macros (4/4/9 kcal per g) within tolerance', () => {
    for (const food of BUILT_IN_FOOD_DATA) {
      for (const value of [food.calories, food.protein, food.carbs, food.fat]) expect(value, food.key).toBeGreaterThanOrEqual(0)
      const fromMacros = 4 * food.protein + 4 * food.carbs + 9 * food.fat
      expect(Math.abs(food.calories - fromMacros), food.key).toBeLessThanOrEqual(Math.max(20, food.calories * 0.15))
      // Per 100 g nothing exceeds pure fat (about 900 kcal).
      expect((food.calories / food.servingGrams) * 100, food.key).toBeLessThanOrEqual(910)
    }
  })
})

describe('food catalog', () => {
  const rice = BUILT_IN_FOOD_DATA.find((f) => f.key === 'rice-white-cooked')!

  it('turns a built-in food into an app food in the chosen language', () => {
    expect(builtInFoodAsFood(rice, 'id')).toMatchObject({
      id: 'builtin:rice-white-cooked',
      name: 'Nasi putih',
      servingSize: 100,
      servingUnit: 'g',
      builtIn: true,
      otherName: 'White rice, cooked',
    })
    expect(builtInFoodAsFood(rice, 'en').name).toBe('White rice, cooked')
  })

  it('lists own and built-in foods together, sorted by name', () => {
    const list = foodCatalog([own], 'id')
    expect(list).toHaveLength(BUILT_IN_FOOD_DATA.length + 1)
    expect(list.find((f) => f.id === 'own1')?.builtIn).toBe(false)
    const names = list.map((f) => f.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' })))
  })

  it('finds built-in foods by their name in either language', () => {
    const egg = builtInFoodAsFood(BUILT_IN_FOOD_DATA.find((f) => f.key === 'egg-boiled')!, 'id')
    expect(matchesFood(egg, 'telur')).toBe(true)
    expect(matchesFood(egg, 'EGG')).toBe(true)
    expect(matchesFood(egg, 'tempe')).toBe(false)
    expect(matchesFood({ ...own, builtIn: false, otherName: null }, 'geprek')).toBe(true)
  })
})

describe('logging a built-in food', () => {
  beforeEach(async () => {
    await db.delete()
    await db.open()
  })

  it('stores a snapshot and the builtin id, nothing in the foods table', async () => {
    const egg = builtInFoodAsFood(BUILT_IN_FOOD_DATA.find((f) => f.key === 'egg-boiled')!, 'id')
    const id = await addEntry({ date: '2026-11-29', categoryId: 'c1', food: egg, servings: 2 })
    expect(await db.foodEntries.get(id)).toMatchObject({
      foodId: 'builtin:egg-boiled',
      servings: 2,
      snapshot: { foodName: 'Telur rebus', servingSize: 1, servingUnit: 'butir', calories: egg.calories },
    })
    expect(await db.foods.count()).toBe(0)
  })
})
