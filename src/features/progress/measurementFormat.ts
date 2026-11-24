import type { MeasurementField } from '../../db/bodyMeasurements.ts'
import { formatAmount } from '../../lib/number.ts'
import { displayLength, formatLength } from '../../lib/units.ts'
import type { LengthUnit } from '../../lib/units.ts'

/** "18.5 %" for body fat, "82.5 cm" / "32.5 in" for circumferences. */
export function formatMeasurement(field: MeasurementField, value: number, unit: LengthUnit): string {
  return field === 'bodyFatPercent' ? `${formatAmount(value)} %` : formatLength(value, unit)
}

/** The number a chart plots: % for body fat, the chosen length unit otherwise. */
export function chartValue(field: MeasurementField, value: number, unit: LengthUnit): number {
  return field === 'bodyFatPercent' ? value : displayLength(value, unit)
}

export function fieldUnit(field: MeasurementField, unit: LengthUnit): string {
  return field === 'bodyFatPercent' ? '%' : unit
}
