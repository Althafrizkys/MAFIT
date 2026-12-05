import { describe, expect, it } from 'vitest'
import { formatAmount, formatInteger, formatKcal, formatSigned, parseDecimal, parseNumberInput } from './number.ts'

describe('formatAmount', () => {
  it('keeps at most one decimal and drops trailing zeros', () => {
    expect(formatAmount(12)).toBe('12')
    expect(formatAmount(12.04)).toBe('12')
    expect(formatAmount(2.25)).toBe('2.3')
    expect(formatAmount(0.5)).toBe('0.5')
  })
})

describe('parseDecimal', () => {
  it('reads dot and comma decimals', () => {
    expect(parseDecimal('1,5')).toBe(1.5)
  })
})

describe('parseNumberInput', () => {
  const reps = { min: 1, max: 100, integer: true }
  const weight = { min: 0, max: 1000, optional: true }

  it('accepts values in range, with a decimal comma', () => {
    expect(parseNumberInput('8', reps)).toEqual({ ok: true, value: 8 })
    expect(parseNumberInput(' 62,5 ', weight)).toEqual({ ok: true, value: 62.5 })
  })
  it('empty is null only when optional', () => {
    expect(parseNumberInput('', weight)).toEqual({ ok: true, value: null })
    expect(parseNumberInput('', reps)).toEqual({ ok: false })
  })
  it('rejects out of range, fractions for integers and text', () => {
    expect(parseNumberInput('0', reps)).toEqual({ ok: false })
    expect(parseNumberInput('101', reps)).toEqual({ ok: false })
    expect(parseNumberInput('8.5', reps)).toEqual({ ok: false })
    expect(parseNumberInput('abc', weight)).toEqual({ ok: false })
    expect(parseNumberInput('-5', weight)).toEqual({ ok: false })
  })
})

describe('formatInteger', () => {
  it('rounds and groups thousands', () => {
    expect(formatInteger(4250.4)).toBe('4,250')
    expect(formatInteger(0)).toBe('0')
  })
})

describe('formatKcal', () => {
  it('rounds to whole kcal', () => {
    expect(formatKcal(2104.6)).toBe('2105 kcal')
    expect(formatKcal(0)).toBe('0 kcal')
  })
})

describe('formatSigned', () => {
  it('writes the sign as text, not only as a colour', () => {
    expect(formatSigned(2.5, (v) => `${v} kg`)).toBe('+2.5 kg')
    expect(formatSigned(-1, String)).toBe('−1')
    expect(formatSigned(0, (v) => `${v} kg`)).toBe('±0 kg')
    expect(formatSigned(1e-12, String)).toBe('±0')
  })

  it('writes ±0 when the formatted value rounds to zero, never −0', () => {
    const kg = (v: number) => `${Number(v.toFixed(1))} kg`
    expect(formatSigned(-0.04, kg)).toBe('±0 kg')
    expect(formatSigned(0.04, kg)).toBe('±0 kg')
    expect(formatSigned(-0.06, kg)).toBe('−0.1 kg')
    expect(formatSigned(0.4, (v) => `${Math.round(v)} kg`)).toBe('±0 kg')
  })
})
