import { describe, expect, it } from 'vitest'
import { formatCountdown, formatDuration, formatElapsed } from './time.ts'

describe('time formats', () => {
  it('countdown rounds up and never goes negative', () => {
    expect(formatCountdown(90_000)).toBe('1:30')
    expect(formatCountdown(89_001)).toBe('1:30')
    expect(formatCountdown(500)).toBe('0:01')
    expect(formatCountdown(0)).toBe('0:00')
    expect(formatCountdown(-5_000)).toBe('0:00')
  })
  it('elapsed rounds down and adds hours from one hour', () => {
    expect(formatElapsed(65_999)).toBe('1:05')
    expect(formatElapsed(3_725_000)).toBe('1:02:05')
  })
  it('duration in minutes', () => {
    expect(formatDuration(52 * 60_000)).toBe('52 min')
    expect(formatDuration(65 * 60_000)).toBe('1 h 5 min')
    expect(formatDuration(20_000)).toBe('0 min')
  })
})
