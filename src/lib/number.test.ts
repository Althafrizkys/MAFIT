import { describe, expect, it } from 'vitest'
import { formatAmount, parseDecimal } from './number.ts'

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
