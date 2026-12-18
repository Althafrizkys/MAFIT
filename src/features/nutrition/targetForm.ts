import { calculateCarbGrams, KCAL_PER_GRAM } from '../../domain/nutrition.ts'
import type { MacroTarget } from '../../domain/targets.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { parseDecimal } from '../../lib/number.ts'

/** Carbs are shown and editable but not stored: they are what protein and fat leave of the calories. */
export type TargetField = 'calories' | 'protein' | 'carbs' | 'fat'
export type TargetForm = Record<TargetField, string> & {
  /** Which number is worked out from the other three. */
  follows: 'carbs' | 'calories'
}

/** Custom starts empty, so there is nothing to delete before typing. */
export const EMPTY_TARGET_FORM: TargetForm = { calories: '', protein: '', carbs: '', fat: '', follows: 'carbs' }

export function targetToForm(target: MacroTarget): TargetForm {
  return {
    calories: String(target.calorieTarget),
    protein: String(target.proteinGrams),
    carbs: String(Math.round(calculateCarbGrams(target).carbGrams)),
    fat: String(target.fatGrams),
    follows: 'carbs',
  }
}

/**
 * One field changed by hand. Calories and carbs depend on each other: the one typed last
 * stays, the other follows. While a needed number is missing or invalid, nothing follows.
 */
export function editTargetForm(form: TargetForm, field: TargetField, value: string): TargetForm {
  const next = { ...form, [field]: value }
  if (field === 'carbs') next.follows = 'calories'
  if (field === 'calories') next.follows = 'carbs'
  const protein = parseDecimal(next.protein)
  const fat = parseDecimal(next.fat)
  if (!(protein >= 0) || !(fat >= 0)) return next
  if (next.follows === 'calories') {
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

export function validateTarget(form: Record<TargetField, string>): TargetValidation {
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
