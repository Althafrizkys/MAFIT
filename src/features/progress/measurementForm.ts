import { MEASUREMENT_FIELDS } from '../../db/bodyMeasurements.ts'
import type { MeasurementField, MeasurementValues } from '../../db/bodyMeasurements.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { parseDecimal } from '../../lib/number.ts'
import { displayLength, toCm } from '../../lib/units.ts'
import type { LengthUnit } from '../../lib/units.ts'

// Plausible-range limits: developer assumptions, not PRD rules (like onboarding LIMITS).
export const MEASUREMENT_LIMITS = {
  bodyFatPercent: { min: 2, max: 70 },
  lengthCm: { min: 10, max: 250 },
} as const

export type MeasurementForm = Record<MeasurementField, string>
export type MeasurementErrors = Partial<Record<MeasurementField | 'form', MessageKey>>
export type MeasurementResult = { ok: true; value: MeasurementValues } | { ok: false; errors: MeasurementErrors }

const isLength = (field: MeasurementField) => field !== 'bodyFatPercent'

/** The text shown in the form for stored values (inches rounded to 1 decimal). */
export function measurementFormText(values: MeasurementValues, unit: LengthUnit): MeasurementForm {
  const text = {} as MeasurementForm
  for (const field of MEASUREMENT_FIELDS) {
    const value = values[field]
    text[field] = value === null ? '' : String(isLength(field) ? displayLength(value, unit) : value)
  }
  return text
}

/**
 * Every field is optional (empty = not filled in), but at least one must be filled.
 * With `initial`, a field whose text is unchanged keeps its stored value exactly, so
 * saving rounded inches unchanged never shifts the stored cm.
 */
export function validateMeasurementForm(
  form: MeasurementForm,
  unit: LengthUnit,
  initial?: { text: MeasurementForm; values: MeasurementValues },
): MeasurementResult {
  const errors: MeasurementErrors = {}
  const value = {} as MeasurementValues
  for (const field of MEASUREMENT_FIELDS) {
    const text = form[field].trim()
    if (initial && text === initial.text[field]) {
      value[field] = initial.values[field]
      continue
    }
    if (text === '') {
      value[field] = null
      continue
    }
    const number = parseDecimal(text)
    if (!isLength(field)) {
      const { min, max } = MEASUREMENT_LIMITS.bodyFatPercent
      if (number >= min && number <= max) value[field] = number
      else errors[field] = 'measurement.error.bodyFat'
      continue
    }
    const cm = toCm(number, unit)
    const { min, max } = MEASUREMENT_LIMITS.lengthCm
    if (cm >= min && cm <= max) value[field] = cm
    else errors[field] = unit === 'cm' ? 'measurement.error.lengthCm' : 'measurement.error.lengthIn'
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  if (MEASUREMENT_FIELDS.every((field) => value[field] === null)) {
    return { ok: false, errors: { form: 'measurement.error.empty' } }
  }
  return { ok: true, value }
}
