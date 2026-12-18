import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { addEntry, deleteEntry, listEntriesForDate, updateEntry } from './foodEntries.ts'
import { createFood, updateFood } from './foods.ts'
import { ensureInitialTarget, getTargetForDate } from './nutritionTargets.ts'
import { saveOnboarding } from './onboarding.ts'

const egg = {
  name: 'Telur rebus',
  servingSize: 1,
  servingUnit: 'butir',
  calories: 77,
  protein: 6.3,
  carbs: 0.6,
  fat: 5.3,
}

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('food entries', () => {
  it('keeps the snapshot when the food is edited later', async () => {
    const foodId = await createFood(egg)
    const food = (await db.foods.get(foodId))!
    const [category] = await db.mealCategories.orderBy('order').toArray()
    await addEntry({ date: '2026-11-20', categoryId: category!.id, food, servings: 2 })

    await updateFood(foodId, { ...egg, calories: 999 })

    const [entry] = await listEntriesForDate('2026-11-20')
    expect(entry?.snapshot.calories).toBe(77)
    expect(entry?.servings).toBe(2)
  })

  it('updates servings and deletes', async () => {
    const food = (await db.foods.get(await createFood(egg)))!
    const id = await addEntry({ date: '2026-11-20', categoryId: 'c', food, servings: 1 })
    await updateEntry(id, { servings: 1.5, categoryId: 'd' })
    expect((await db.foodEntries.get(id))?.servings).toBe(1.5)
    await deleteEntry(id)
    expect(await listEntriesForDate('2026-11-20')).toHaveLength(0)
  })
})

describe('ensureInitialTarget', () => {
  it('saves the recommendation once and never overwrites it', async () => {
    const now = new Date(2026, 10, 20)
    await saveOnboarding(
      {
        name: 'Mars',
        sex: 'male',
        dateOfBirth: '2006-01-01',
        heightCm: 174,
        weightKg: 72,
        activityLevel: 'moderatelyActive',
        fitnessGoal: 'cutting',
      },
      now,
    )
    await ensureInitialTarget('2026-11-20', now)
    const first = await getTargetForDate('2026-11-20')
    // BMR 1712.5 x activity 1.55, minus 20%, rounded
    expect(first?.calorieTarget).toBe(Math.round(1712.5 * 1.55 * 0.8))
    // 72 kg x 2.2 g/kg for cutting
    expect(first?.proteinGrams).toBe(158)

    await db.profile.update('me', { fitnessGoal: 'bulking' })
    await ensureInitialTarget('2026-11-21', now)
    expect(await db.nutritionTargets.count()).toBe(1)
  })
})
