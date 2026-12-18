import { db } from './db.ts'
import type { FoodEntry, ServingNutrition } from './types.ts'

/** What logging needs to know about a food: its id, name and nutrition per serving. */
export type LoggableFood = ServingNutrition & { id: string; name: string }

/** The copy of a food that entries and templates keep. */
export function foodSnapshot(food: LoggableFood): FoodEntry['snapshot'] {
  return {
    foodName: food.name,
    servingSize: food.servingSize,
    servingUnit: food.servingUnit,
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
  }
}

/** Logs a food. Its nutrition is COPIED, so later edits to the food never change this entry. */
export async function addEntry(
  input: { date: string; categoryId: string; food: LoggableFood; servings: number },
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
    snapshot: foodSnapshot(food),
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  return id
}

/** Logs several foods at once (a meal template): all of them or, when one fails, none. */
export async function addEntries(
  input: { date: string; categoryId: string; items: readonly { food: LoggableFood; servings: number }[] },
  now: Date = new Date(),
): Promise<void> {
  const { date, categoryId, items } = input
  await db.transaction('rw', db.foodEntries, async () => {
    for (const [index, item] of items.entries()) {
      // 1 ms apart: the day lists entries by creation time, so this keeps the template's order.
      await addEntry({ date, categoryId, ...item }, new Date(now.getTime() + index))
    }
  })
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
