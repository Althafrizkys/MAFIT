import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { createFood, deleteFood, listActiveFoods, updateFood } from './foods.ts'
import type { FoodInput } from './foods.ts'

const egg: FoodInput = {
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

describe('foods', () => {
  it('creates, lists by name (case-insensitive) and updates', async () => {
    await createFood({ ...egg, name: 'nasi putih' })
    const id = await createFood(egg)
    await updateFood(id, { ...egg, calories: 78 })

    const foods = await listActiveFoods()
    expect(foods.map((f) => f.name)).toEqual(['nasi putih', 'Telur rebus'])
    expect(foods[1]?.calories).toBe(78)
  })

  it('delete is soft: hidden from the list, record kept', async () => {
    const id = await createFood(egg)
    await deleteFood(id)

    expect(await listActiveFoods()).toHaveLength(0)
    expect((await db.foods.get(id))?.deletedAt).not.toBeNull()
  })
})
