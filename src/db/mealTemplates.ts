import { db } from './db.ts'
import type { FoodEntry, MealTemplate, MealTemplateItem } from './types.ts'

/** Saves logged foods as a reusable meal. The entries themselves are not touched. */
export async function createTemplate(
  name: string,
  entries: readonly Pick<FoodEntry, 'foodId' | 'servings' | 'snapshot'>[],
  now: Date = new Date(),
): Promise<string> {
  const id = crypto.randomUUID()
  const timestamp = now.getTime()
  await db.mealTemplates.add({
    id,
    name,
    items: entries.map(({ foodId, servings, snapshot }) => ({
      id: crypto.randomUUID(),
      foodId,
      servings,
      snapshot,
    })),
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  return id
}

export async function updateTemplate(
  id: string,
  changes: { name: string; items: MealTemplateItem[] },
  now: Date = new Date(),
): Promise<void> {
  await db.mealTemplates.update(id, { ...changes, updatedAt: now.getTime() })
}

/** Hard delete: entries logged from a template are ordinary entries and never refer to it. */
export async function deleteTemplate(id: string): Promise<void> {
  await db.mealTemplates.delete(id)
}

/** All templates, sorted by name, case-insensitive. */
export async function listTemplates(): Promise<MealTemplate[]> {
  const templates = await db.mealTemplates.toArray()
  return templates.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}
