import { describe, expect, it } from 'vitest'
import { addDays, resolveDateParam } from './dateNav.ts'

describe('date navigation', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
  })
  it('falls back to today for missing, invalid or future dates', () => {
    expect(resolveDateParam(null, '2026-11-20')).toBe('2026-11-20')
    expect(resolveDateParam('2026-02-30', '2026-11-20')).toBe('2026-11-20')
    expect(resolveDateParam('2026-11-21', '2026-11-20')).toBe('2026-11-20')
    expect(resolveDateParam('2026-11-01', '2026-11-20')).toBe('2026-11-01')
  })
})
