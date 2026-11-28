// Built-in foods as app foods (docs/phase-6-plan.md, G1, G4, G6). Built-in foods are
// static data, never stored: entries refer to them as foodId "builtin:<key>" and keep their
// own nutrition snapshot like any entry, so history never depends on this list.
import type { Food } from '../db/types.ts'
import type { Locale } from '../i18n/index.ts'
import { BUILT_IN_FOOD_DATA } from './builtInFoods.ts'
import type { BuiltInFoodData } from './builtInFoodTypes.ts'

export const BUILT_IN_FOOD_PREFIX = 'builtin:'

/** A food in the Add food list: the user's own (stored) or built-in (static). */
export type CatalogFood = Food & { builtIn: boolean; otherName: string | null }

export function builtInFoodAsFood(data: BuiltInFoodData, locale: Locale): CatalogFood {
  const other: Locale = locale === 'en' ? 'id' : 'en'
  return {
    id: `${BUILT_IN_FOOD_PREFIX}${data.key}`,
    name: data.name[locale],
    servingSize: data.servingSize,
    servingUnit: data.servingUnit[locale],
    calories: data.calories,
    protein: data.protein,
    carbs: data.carbs,
    fat: data.fat,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    builtIn: true,
    otherName: data.name[other],
  }
}

/** Own foods and built-in foods in one list, sorted by name (case-insensitive). */
export function foodCatalog(ownFoods: readonly Food[], locale: Locale): CatalogFood[] {
  const own = ownFoods.map((food) => ({ ...food, builtIn: false, otherName: null }))
  const builtIn = BUILT_IN_FOOD_DATA.map((data) => builtInFoodAsFood(data, locale))
  return [...own, ...builtIn].sort((a, b) => a.name.localeCompare(b.name, locale, { sensitivity: 'base' }))
}

/** Search on the name; built-in foods also match their name in the other language. */
export function matchesFood(food: CatalogFood, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (needle === '') return true
  return food.name.toLowerCase().includes(needle) || (food.otherName?.toLowerCase().includes(needle) ?? false)
}
