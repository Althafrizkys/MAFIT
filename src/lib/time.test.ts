import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from '../i18n/index.ts'
import {
  formatCountdown,
  formatDateTime,
  formatDayMonth,
  formatDuration,
  formatElapsed,
  formatLongDate,
  formatShortDate,
} from './time.ts'

afterEach(() => setLocale('en'))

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
  it('date and time of a timestamp, in local time', () => {
    // The date part's exact punctuation comes from the browser's locale data.
    expect(formatDateTime(new Date(2026, 10, 23, 18, 5).getTime())).toBe(`${formatLongDate('2026-11-23')}, 18:05`)
  })
  it('weekday, day and month for the Home header, in the app language', () => {
    expect(formatDayMonth('2026-12-18')).toBe('Friday 18 December')
    setLocale('id')
    expect(formatDayMonth('2026-12-18')).toBe('Jumat, 18 Desember')
  })
  it('short date for chart axes', () => {
    expect(formatShortDate('2026-11-03')).toBe('3 Nov')
  })
  it('duration in minutes', () => {
    expect(formatDuration(52 * 60_000)).toBe('52 min')
    expect(formatDuration(65 * 60_000)).toBe('1 h 5 min')
    expect(formatDuration(20_000)).toBe('0 min')
  })
})
