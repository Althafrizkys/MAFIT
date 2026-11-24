import type { MessageKey } from '../../i18n/index.ts'
import { formatWeightValue } from '../../lib/units.ts'
import type { WeightUnit } from '../../lib/units.ts'
import { parseWeightKg, weightErrorKey } from './weightForm.ts'

export type GoalFormResult = { ok: true; targetWeightKg: number } | { ok: false; error: MessageKey }

/**
 * Target weight typed in the chosen unit (docs/phase-5-plan.md, S2): within 20–400 kg
 * like a weight log, and different from the latest weight as shown (1 decimal).
 */
export function validateGoalForm(text: string, latestWeightKg: number, unit: WeightUnit = 'kg'): GoalFormResult {
  const targetWeightKg = parseWeightKg(text, unit)
  if (targetWeightKg === null) return { ok: false, error: weightErrorKey(unit) }
  if (formatWeightValue(targetWeightKg, unit) === formatWeightValue(latestWeightKg, unit)) {
    return { ok: false, error: 'weightGoal.error.same' }
  }
  return { ok: true, targetWeightKg }
}
