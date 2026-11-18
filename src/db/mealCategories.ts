import { db } from './db.ts'
import type { MealCategory } from './types.ts'

export type CategoryInput = { name: string; time: string | null }

/** Active categories in display order. */
export async function listActiveCategories(): Promise<MealCategory[]> {
  const all = await db.mealCategories.orderBy('order').toArray()
  return all.filter((category) => category.deletedAt === null)
}

export async function createCategory(input: CategoryInput, now: Date = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  await db.transaction('rw', db.mealCategories, async () => {
    const last = await db.mealCategories.orderBy('order').last()
    const timestamp = now.getTime()
    await db.mealCategories.add({
      ...input,
      id,
      order: (last?.order ?? -1) + 1,
      createdAt: timestamp,
      updatedAt: timestamp,
      deletedAt: null,
    })
  })
  return id
}

export async function updateCategory(
  id: string,
  input: CategoryInput,
  now: Date = new Date(),
): Promise<void> {
  await db.mealCategories.update(id, { ...input, updatedAt: now.getTime() })
}

/** Soft delete: hidden from lists and pickers; past entries keep showing its name. */
export async function deleteCategory(id: string, now: Date = new Date()): Promise<void> {
  await db.mealCategories.update(id, { deletedAt: now.getTime(), updatedAt: now.getTime() })
}

/** Swaps a category with its active neighbour above (-1) or below (+1). */
export async function moveCategory(id: string, direction: -1 | 1): Promise<void> {
  await db.transaction('rw', db.mealCategories, async () => {
    const active = await listActiveCategories()
    const index = active.findIndex((category) => category.id === id)
    const neighbour = active[index + direction]
    const current = active[index]
    if (index < 0 || !neighbour || !current) return
    await db.mealCategories.update(current.id, { order: neighbour.order })
    await db.mealCategories.update(neighbour.id, { order: current.order })
  })
}
