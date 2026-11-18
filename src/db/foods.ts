import { db } from './db.ts'
import type { Food, ServingNutrition } from './types.ts'

export type FoodInput = ServingNutrition & { name: string }

export async function createFood(input: FoodInput, now: Date = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  const timestamp = now.getTime()
  await db.foods.add({ ...input, id, createdAt: timestamp, updatedAt: timestamp, deletedAt: null })
  return id
}

/** Editing a food never changes past entries: they keep their own snapshot. */
export async function updateFood(id: string, input: FoodInput, now: Date = new Date()): Promise<void> {
  await db.foods.update(id, { ...input, updatedAt: now.getTime() })
}

/** Soft delete: the food disappears from lists, history that refers to it stays intact. */
export async function deleteFood(id: string, now: Date = new Date()): Promise<void> {
  await db.foods.update(id, { deletedAt: now.getTime(), updatedAt: now.getTime() })
}

/** Active (not deleted) foods, sorted by name, case-insensitive. */
export async function listActiveFoods(): Promise<Food[]> {
  const foods = await db.foods.filter((food) => food.deletedAt === null).toArray()
  return foods.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}
