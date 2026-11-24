import { describe, expect, it } from 'vitest'
import { measurementFormText, validateMeasurementForm } from './measurementForm.ts'
import type { MeasurementForm } from './measurementForm.ts'

const EMPTY: MeasurementForm = { bodyFatPercent: '', waistCm: '', chestCm: '', armCm: '', thighCm: '' }

describe('validateMeasurementForm', () => {
  it('reads filled fields and leaves the rest empty', () => {
    expect(validateMeasurementForm({ ...EMPTY, bodyFatPercent: '18,5', waistCm: '82' }, 'cm')).toEqual({
      ok: true,
      value: { bodyFatPercent: 18.5, waistCm: 82, chestCm: null, armCm: null, thighCm: null },
    })
  })

  it('needs at least one value', () => {
    expect(validateMeasurementForm(EMPTY, 'cm')).toEqual({ ok: false, errors: { form: 'measurement.error.empty' } })
  })

  it('checks ranges in the unit the user types in', () => {
    expect(validateMeasurementForm({ ...EMPTY, bodyFatPercent: '90', waistCm: '5' }, 'cm')).toEqual({
      ok: false,
      errors: { bodyFatPercent: 'measurement.error.bodyFat', waistCm: 'measurement.error.lengthCm' },
    })
    expect(validateMeasurementForm({ ...EMPTY, armCm: '200' }, 'in')).toEqual({
      ok: false,
      errors: { armCm: 'measurement.error.lengthIn' },
    })
    const inches = validateMeasurementForm({ ...EMPTY, waistCm: '32.5' }, 'in')
    expect(inches.ok && inches.value.waistCm).toBeCloseTo(82.55, 2)
  })

  it('keeps stored values of unchanged fields exactly', () => {
    const values = { bodyFatPercent: null, waistCm: 82.3, chestCm: null, armCm: null, thighCm: null }
    const text = measurementFormText(values, 'in')
    expect(text.waistCm).toBe('32.4')
    expect(validateMeasurementForm(text, 'in', { text, values })).toEqual({ ok: true, value: values })
  })
})
