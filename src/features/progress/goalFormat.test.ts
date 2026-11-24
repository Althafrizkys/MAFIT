import { describe, expect, it } from 'vitest'
import { formatPercent } from './goalFormat.ts'

describe('formatPercent', () => {
  it('rounds to whole percent with a real minus sign', () => {
    expect(formatPercent(23.4)).toBe('23%')
    expect(formatPercent(125)).toBe('125%')
    expect(formatPercent(-12.5)).toBe('−12%')
    expect(formatPercent(-0.4)).toBe('0%')
  })
})
