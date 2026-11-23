import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString } from '../../lib/date.ts'
import { parseDecimal } from '../../lib/number.ts'
import { toKg } from '../../lib/units.ts'
import type { WeightUnit } from '../../lib/units.ts'
import { LIMITS } from '../onboarding/validate.ts'

/**
 * A weight typed in the chosen unit, as kg (not rounded), within the onboarding range
 * of 20–400 kg (decision E). Null when it is not a valid weight.
 */
export function parseWeightKg(text: string, unit: WeightUnit = 'kg'): number | null {
  const value = parseDecimal(text)
  if (!Number.isFinite(value)) return null
  const kg = toKg(value, unit)
  return kg >= LIMITS.weightKg.min && kg <= LIMITS.weightKg.max ? kg : null
}

/** The range message in the unit the user types in. */
export function weightErrorKey(unit: WeightUnit): MessageKey {
  return unit === 'lb' ? 'weight.error.weightLb' : 'weight.error.weight'
}

export type WeightFormErrors = { date?: MessageKey; weight?: MessageKey }

export type WeightFormResult =
  | { ok: true; value: { date: string; weightKg: number } }
  | { ok: false; errors: WeightFormErrors }

/** Today or an earlier date (decision B), and a weight in range. */
export function validateWeightForm(
  form: { date: string; weight: string },
  today: string,
  unit: WeightUnit = 'kg',
): WeightFormResult {
  const errors: WeightFormErrors = {}
  if (!isValidDateString(form.date) || form.date > today) errors.date = 'weight.error.date'
  const weightKg = parseWeightKg(form.weight, unit)
  if (weightKg === null) errors.weight = weightErrorKey(unit)
  if (errors.date || errors.weight || weightKg === null) return { ok: false, errors }
  return { ok: true, value: { date: form.date, weightKg } }
}
