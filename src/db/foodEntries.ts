import { db } from './db.ts'
import type { Food, FoodEntry } from './types.ts'

/** Logs a food. Its nutrition is COPIED, so later edits to the food never change this entry. */
export async function addEntry(
  input: { date: string; categoryId: string; food: Food; servings: number },
  now: Date = new Date(),
): Promise<string> {
  const { date, categoryId, food, servings } = input
  const id = crypto.randomUUID()
  const timestamp = now.getTime()
  await db.foodEntries.add({
    id,
    date,
    categoryId,
    foodId: food.id,
    servings,
    snapshot: {
      foodName: food.name,
      servingSize: food.servingSize,
      servingUnit: food.servingUnit,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  return id
}

export async function updateEntry(
  id: string,
  changes: { servings: number; categoryId: string },
  now: Date = new Date(),
): Promise<void> {
  await db.foodEntries.update(id, { ...changes, updatedAt: now.getTime() })
}

/** Hard delete: an entry is leaf data, nothing refers to it. */
export async function deleteEntry(id: string): Promise<void> {
  await db.foodEntries.delete(id)
}

export async function listEntriesForDate(date: string): Promise<FoodEntry[]> {
  const entries = await db.foodEntries.where('date').equals(date).toArray()
  return entries.sort((a, b) => a.createdAt - b.createdAt)
}

/** Entries on or after a date, in no particular order (for the "Recent" foods list). */
export async function listEntriesSince(date: string): Promise<FoodEntry[]> {
  return db.foodEntries.where('date').aboveOrEqual(date).toArray()
}
