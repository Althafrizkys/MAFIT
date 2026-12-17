import type { FoodInput } from '../../db/foods.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { parseDecimal } from '../../lib/number.ts'

export type FoodForm = {
  name: string
  servingSize: string
  servingUnit: string
  calories: string
  protein: string
  carbs: string
  fat: string
}

export type FoodField = keyof FoodForm

export const EMPTY_FOOD_FORM: FoodForm = {
  name: '',
  servingSize: '',
  servingUnit: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
}

export function foodToForm(food: FoodInput): FoodForm {
  return {
    name: food.name,
    servingSize: String(food.servingSize),
    servingUnit: food.servingUnit,
    calories: String(food.calories),
    protein: String(food.protein),
    carbs: String(food.carbs),
    fat: String(food.fat),
  }
}

export type FoodValidation =
  | { ok: true; value: FoodInput }
  | { ok: false; errors: Partial<Record<FoodField, MessageKey>> }

/** Values are per ONE serving, as printed on a nutrition label. */
export function validateFood(form: FoodForm): FoodValidation {
  const errors: Partial<Record<FoodField, MessageKey>> = {}
  const name = form.name.trim()
  const servingUnit = form.servingUnit.trim()
  if (name === '') errors.name = 'foods.error.name'
  if (servingUnit === '') errors.servingUnit = 'foods.error.servingUnit'
  // A unit is a word (g, ml, piece). Only digits means the amount went into the wrong field.
  else if (!/\p{L}/u.test(servingUnit)) errors.servingUnit = 'foods.error.unitWord'

  const servingSize = parseDecimal(form.servingSize)
  if (!(servingSize > 0)) errors.servingSize = 'foods.error.positive'

  const numbers = {
    calories: parseDecimal(form.calories),
    protein: parseDecimal(form.protein),
    carbs: parseDecimal(form.carbs),
    fat: parseDecimal(form.fat),
  }
  for (const [field, value] of Object.entries(numbers) as [keyof typeof numbers, number][]) {
    if (!(value >= 0)) errors[field] = 'foods.error.notNegative'
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, value: { name, servingSize, servingUnit, ...numbers } }
}

const ADD_ENTRY = '/nutrition/add'

/**
 * Where the food form returns to when it was opened from Add food: only that screen is
 * allowed, so a crafted link cannot send the app elsewhere (batch 2, finding 8).
 */
export function safeFoodReturnTo(value: string | null): string | null {
  return value && (value === ADD_ENTRY || value.startsWith(`${ADD_ENTRY}?`)) ? value : null
}

/** The Add food path with `food` set, so the new food opens straight away. */
export function withFoodParam(path: string, foodId: string): string {
  const [pathname, query = ''] = path.split('?')
  const params = new URLSearchParams(query)
  params.set('food', foodId)
  return `${pathname}?${params.toString()}`
}
