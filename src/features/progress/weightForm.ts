import type { MessageKey } from '../../i18n/index.ts'
import { isValidDateString } from '../../lib/date.ts'
import { parseNumberInput } from '../../lib/number.ts'
import { LIMITS } from '../onboarding/validate.ts'

/** A typed weight in kg within the onboarding range (decision E), or null. */
export function parseWeightKg(text: string): number | null {
  const parsed = parseNumberInput(text, LIMITS.weightKg)
  return parsed.ok ? parsed.value : null
}

export type WeightFormErrors = { date?: MessageKey; weight?: MessageKey }

export type WeightFormResult =
  | { ok: true; value: { date: string; weightKg: number } }
  | { ok: false; errors: WeightFormErrors }

/** Today or an earlier date (decision B), and a weight in range. */
export function validateWeightForm(form: { date: string; weight: string }, today: string): WeightFormResult {
  const errors: WeightFormErrors = {}
  if (!isValidDateString(form.date) || form.date > today) errors.date = 'weight.error.date'
  const weightKg = parseWeightKg(form.weight)
  if (weightKg === null) errors.weight = 'weight.error.weight'
  if (errors.date || errors.weight || weightKg === null) return { ok: false, errors }
  return { ok: true, value: { date: form.date, weightKg } }
}
