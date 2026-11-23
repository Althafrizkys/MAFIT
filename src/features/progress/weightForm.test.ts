import { describe, expect, it } from 'vitest'
import { parseWeightKg, validateWeightForm } from './weightForm.ts'

const today = '2026-11-23'

describe('parseWeightKg', () => {
  it('accepts a decimal point or comma within 20–400 kg', () => {
    expect(parseWeightKg('72.4')).toBe(72.4)
    expect(parseWeightKg(' 72,4 ')).toBe(72.4)
    expect(parseWeightKg('20')).toBe(20)
    expect(parseWeightKg('400')).toBe(400)
  })

  it('rejects empty, non-numbers and values outside the range', () => {
    for (const text of ['', 'abc', '19.9', '400.1', '-70']) expect(parseWeightKg(text)).toBeNull()
  })
})

describe('validateWeightForm', () => {
  it('accepts today and earlier dates', () => {
    expect(validateWeightForm({ date: today, weight: '72' }, today)).toEqual({
      ok: true,
      value: { date: today, weightKg: 72 },
    })
    expect(validateWeightForm({ date: '2026-01-05', weight: '72' }, today).ok).toBe(true)
  })

  it('rejects a future or invalid date and a bad weight together', () => {
    expect(validateWeightForm({ date: '2026-11-24', weight: 'x' }, today)).toEqual({
      ok: false,
      errors: { date: 'weight.error.date', weight: 'weight.error.weight' },
    })
    expect(validateWeightForm({ date: '', weight: '72' }, today)).toEqual({
      ok: false,
      errors: { date: 'weight.error.date' },
    })
  })
})
