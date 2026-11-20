import type { MacroTarget } from '../../domain/targets.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { parseDecimal } from '../../lib/number.ts'

export type TargetForm = { calories: string; protein: string; fat: string }
export type TargetField = keyof TargetForm

export function targetToForm(target: MacroTarget): TargetForm {
  return {
    calories: String(target.calorieTarget),
    protein: String(target.proteinGrams),
    fat: String(target.fatGrams),
  }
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
