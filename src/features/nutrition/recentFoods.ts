import type { FoodEntry, ServingNutrition } from '../../db/types.ts'

/** Days of history the "Recent" list looks at, and how many foods it shows (batch 2, Q1). */
export const RECENT_DAYS = 30
export const RECENT_LIMIT = 8

type Serving = Pick<ServingNutrition, 'servingSize' | 'servingUnit'>
type RecentEntry = Pick<FoodEntry, 'foodId' | 'servings' | 'createdAt'> & { snapshot: Serving }

export type RecentFood<F> = { food: F; servings: number }

/**
 * Last time's amount in the food's current serving. The entry's own snapshot says how much
 * was eaten, so 60 g stays 60 g after the serving size is edited (batch 4, finding 16).
 * A different unit cannot be converted; then the servings are kept as they were.
 */
export function servingsNow(entry: Pick<RecentEntry, 'servings' | 'snapshot'>, food: Serving): number {
  const sameUnit = entry.snapshot.servingUnit.trim().toLowerCase() === food.servingUnit.trim().toLowerCase()
  if (!sameUnit || food.servingSize <= 0 || entry.snapshot.servingSize === food.servingSize) return entry.servings
  return (entry.servings * entry.snapshot.servingSize) / food.servingSize
}

/**
 * The foods logged most recently, newest first, each once, with the amount used the last
 * time. Foods that are no longer in the list (a deleted own food) are skipped.
 */
export function recentFoods<F extends { id: string } & Serving>(
  entries: readonly RecentEntry[],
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
    if (food) result.push({ food, servings: servingsNow(entry, food) })
  }
  return result
}
