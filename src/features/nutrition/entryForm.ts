import { parseDecimal } from '../../lib/number.ts'

/** Number of servings: above 0, at most 100 (a typo guard, not a PRD rule). */
export function parseServings(input: string): number | null {
  const value = parseDecimal(input)
  return value > 0 && value <= 100 ? value : null
}

/** Where to go back to after saving: the day that was being viewed. */
export function nutritionDayPath(date: string, today: string): string {
  return date === today ? '/nutrition' : `/nutrition?date=${date}`
}
