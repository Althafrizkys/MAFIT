import type { FoodEntry } from '../../db/types.ts'

/** Days of history the "Recent" list looks at, and how many foods it shows (batch 2, Q1). */
export const RECENT_DAYS = 30
export const RECENT_LIMIT = 8

export type RecentFood<F> = { food: F; servings: number }

/**
 * The foods logged most recently, newest first, each once, with the servings used the
 * last time. Foods that are no longer in the list (a deleted own food) are skipped.
 */
export function recentFoods<F extends { id: string }>(
  entries: readonly Pick<FoodEntry, 'foodId' | 'servings' | 'createdAt'>[],
  foods: readonly F[],
  limit: number = RECENT_LIMIT,
): RecentFood<F>[] {
  const byId = new Map(foods.map((food) => [food.id, food]))
  const seen = new Set<string>()
  const result: RecentFood<F>[] = []
  for (const entry of [...entries].sort((a, b) => b.createdAt - a.createdAt)) {
    if (result.length >= limit) break
    if (seen.has(entry.foodId)) continue
    seen.add(entry.foodId)
    const food = byId.get(entry.foodId)
    if (food) result.push({ food, servings: entry.servings })
  }
  return result
}
