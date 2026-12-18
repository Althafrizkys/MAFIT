import { calculateCarbGrams, KCAL_PER_GRAM } from '../../domain/nutrition.ts'
import type { MacroTarget } from '../../domain/targets.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { parseDecimal } from '../../lib/number.ts'

/** Carbs are shown and editable but not stored: they are what protein and fat leave of the calories. */
export type TargetForm = { calories: string; protein: string; carbs: string; fat: string }
export type TargetField = keyof TargetForm

export function targetToForm(target: MacroTarget): TargetForm {
  return {
    calories: String(target.calorieTarget),
    protein: String(target.proteinGrams),
    carbs: String(Math.round(calculateCarbGrams(target).carbGrams)),
    fat: String(target.fatGrams),
  }
}

/**
 * One field changed by hand. Editing carbs moves the calories; editing anything else lets
 * carbs fill the rest. While a needed number is missing or invalid, nothing else moves.
 */
export function editTargetForm(form: TargetForm, field: TargetField, value: string): TargetForm {
  const next = { ...form, [field]: value }
  const protein = parseDecimal(next.protein)
  const fat = parseDecimal(next.fat)
  if (!(protein >= 0) || !(fat >= 0)) return next
  if (field === 'carbs') {
    const carbs = parseDecimal(next.carbs)
    if (!(carbs >= 0)) return next
    const kcal = protein * KCAL_PER_GRAM.protein + carbs * KCAL_PER_GRAM.carbs + fat * KCAL_PER_GRAM.fat
    return { ...next, calories: String(Math.round(kcal)) }
  }
  const calorieTarget = parseDecimal(next.calories)
  if (!(calorieTarget > 0)) return next
  const { carbGrams } = calculateCarbGrams({ calorieTarget, proteinGrams: protein, fatGrams: fat })
  return { ...next, carbs: String(Math.round(carbGrams)) }
}

/** Upper bounds are typo guards, not nutrition advice. */
const MAX = { calories: 10000, grams: 1000 }

export type TargetValidation =
  | { ok: true; value: MacroTarget }
  | { ok: false; errors: Partial<Record<TargetField, MessageKey>> }

export function validateTarget(form: TargetForm): TargetValidation {
  const errors: Partial<Record<TargetField, MessageKey>> = {}
  const calories = parseDecimal(form.calories)
  const protein = parseDecimal(form.protein)
  const fat = parseDecimal(form.fat)
  if (!(calories > 0 && calories <= MAX.calories)) errors.calories = 'targets.error.calories'
  if (!(protein >= 0 && protein <= MAX.grams)) errors.protein = 'targets.error.grams'
  // No upper bound of its own: too many carbs already push the calories over their limit.
  if (!(parseDecimal(form.carbs) >= 0)) errors.carbs = 'targets.error.grams'
  if (!(fat >= 0 && fat <= MAX.grams)) errors.fat = 'targets.error.grams'
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: {
      calorieTarget: Math.round(calories),
      proteinGrams: Math.round(protein),
      fatGrams: Math.round(fat),
    },
  }
}
