import type { ServingNutrition } from '../../db/types.ts'
import type { NutritionTotals } from '../../domain/dailyTotals.ts'
import { formatAmount, parseDecimal } from '../../lib/number.ts'

/** Number of servings: above 0, at most 100 (a typo guard, not a PRD rule). */
export function parseServings(input: string): number | null {
  const value = parseDecimal(input)
  return value > 0 && value <= 100 ? value : null
}

/** "520 kcal · P 30 g · C 60 g · F 12 g" */
export function totalsText(totals: NutritionTotals): string {
  const { calories, protein, carbs, fat } = totals
  return `${Math.round(calories)} kcal · P ${formatAmount(protein)} g · C ${formatAmount(carbs)} g · F ${formatAmount(fat)} g`
}

/** Where to go back to after saving: the day that was being viewed. */
export function nutritionDayPath(date: string, today: string): string {
  return date === today ? '/nutrition' : `/nutrition?date=${date}`
}

type Serving = Pick<ServingNutrition, 'servingSize' | 'servingUnit'>

/**
 * Foods measured in g or ml are logged by that amount ("60 g"), other foods by servings
 * ("2 eggs"). Only the input and display change: entries still store servings
 * (docs/ux-refinement-plan-batch-2.md, Q2).
 */
export function isMeasuredFood(food: Serving): boolean {
  const unit = food.servingUnit.trim().toLowerCase()
  return (unit === 'g' || unit === 'ml') && food.servingSize > 0
}

/** Text for the amount field: the g/ml amount for measured foods, servings otherwise. */
export function amountText(servings: number, food: Serving): string {
  return formatAmount(isMeasuredFood(food) ? servings * food.servingSize : servings)
}

/** Reads the amount field as servings; null when invalid (same 0–100 servings guard). */
export function parseAmount(input: string, food: Serving): number | null {
  if (!isMeasuredFood(food)) return parseServings(input)
  const amount = parseDecimal(input)
  if (!(amount > 0)) return null
  const servings = amount / food.servingSize
  return servings <= 100 ? servings : null
}

/** "60 g" for measured foods, "2 × 1 egg" otherwise. */
export function entryAmountLabel(servings: number, food: Serving): string {
  return isMeasuredFood(food)
    ? `${amountText(servings, food)} ${food.servingUnit}`
    : `${formatAmount(servings)} × ${formatAmount(food.servingSize)} ${food.servingUnit}`
}
