import { describe, expect, it } from 'vitest'
import { lbToKg } from '../../lib/units.ts'
import { validateGoalForm } from './goalForm.ts'

describe('validateGoalForm', () => {
  it('accepts a target in kg, with a decimal comma', () => {
    expect(validateGoalForm('72,5', 80)).toEqual({ ok: true, targetWeightKg: 72.5 })
  })

  it('converts a target in lb to kg without rounding', () => {
    expect(validateGoalForm('160', 80, 'lb')).toEqual({ ok: true, targetWeightKg: lbToKg(160) })
  })

  it('rejects empty, non-numbers and values outside 20–400 kg', () => {
    for (const text of ['', 'abc', '19.9', '400.1']) {
      expect(validateGoalForm(text, 80)).toEqual({ ok: false, error: 'weight.error.weight' })
    }
    expect(validateGoalForm('900', 80, 'lb')).toEqual({ ok: false, error: 'weight.error.weightLb' })
  })

  it('rejects a target equal to the latest weight as shown', () => {
    expect(validateGoalForm('80', 80)).toEqual({ ok: false, error: 'weightGoal.error.same' })
    expect(validateGoalForm('80.02', 80)).toEqual({ ok: false, error: 'weightGoal.error.same' })
    expect(validateGoalForm('80.1', 80)).toMatchObject({ ok: true })
  })
})
