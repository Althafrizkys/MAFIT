import { foodSnapshot } from '../../db/foodEntries.ts'
import type { LoggableFood } from '../../db/foodEntries.ts'
import type { MealTemplateItem } from '../../db/types.ts'
import { sumTotals } from '../../domain/dailyTotals.ts'
import type { NutritionTotals } from '../../domain/dailyTotals.ts'
import { t } from '../../i18n/index.ts'
import { amountText, parseAmount } from './entryForm.ts'
import { servingsNow } from './recentFoods.ts'

/** One food of a template on screen: the food as it is now and the amount field's text. */
export type TemplateRow = { id: string; food: LoggableFood; servings: number; text: string }

/** A row whose amount was read successfully. */
export type ReadRow = Omit<TemplateRow, 'text'>

/**
 * A template's foods with their CURRENT nutrition; 60 g stays 60 g when the serving size
 * was edited. A food that no longer exists uses the copy saved with the template.
 */
export function templateRows(items: readonly MealTemplateItem[], foods: readonly LoggableFood[]): TemplateRow[] {
  const byId = new Map(foods.map((food) => [food.id, food]))
  return items.map((item) => {
    const current = byId.get(item.foodId)
    const food = current ?? { ...item.snapshot, id: item.foodId, name: item.snapshot.foodName }
    const servings = current ? servingsNow(item, current) : item.servings
    return { id: item.id, food, servings, text: amountText(servings, food) }
  })
}

/** One serving of a food that is added to a template. */
export function newTemplateRow(food: LoggableFood): TemplateRow {
  return { id: crypto.randomUUID(), food, servings: 1, text: amountText(1, food) }
}

/** Servings typed in a row; null when invalid. Untouched text keeps the exact stored amount. */
export function rowServings(row: TemplateRow): number | null {
  return row.text.trim() === amountText(row.servings, row.food) ? row.servings : parseAmount(row.text, row.food)
}

/** Every row with its amount read, or null when at least one amount is invalid. */
export function readRows(rows: readonly TemplateRow[]): ReadRow[] | null {
  const result: ReadRow[] = []
  for (const row of rows) {
    const servings = rowServings(row)
    if (servings === null) return null
    result.push({ id: row.id, food: row.food, servings })
  }
  return result
}

/** Rows as template items, with a fresh copy of each food. */
export function rowsToItems(rows: readonly ReadRow[]): MealTemplateItem[] {
  return rows.map(({ id, food, servings }) => ({ id, foodId: food.id, servings, snapshot: foodSnapshot(food) }))
}

/** Total of the rows; an invalid amount counts as 0, like the preview on the amount form. */
export function rowsTotals(rows: readonly TemplateRow[]): NutritionTotals {
  return sumTotals(rows.map((row) => ({ servings: rowServings(row) ?? 0, snapshot: row.food })))
}

/** "4 foods" */
export function foodCountLabel(count: number): string {
  return `${count} ${t(count === 1 ? 'templates.food' : 'templates.foods')}`
}

const query = (date: string, category: string) => new URLSearchParams({ date, category }).toString()

export function templateNewPath(date: string, categoryId: string): string {
  return `/nutrition/templates/new?${query(date, categoryId)}`
}

export function templateUsePath(templateId: string, date: string, categoryId: string): string {
  return `/nutrition/templates/${templateId}/add?${query(date, categoryId)}`
}
