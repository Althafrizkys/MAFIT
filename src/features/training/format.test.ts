import { describe, expect, it } from 'vitest'
import { formatLastPerformance, formatSet, formatStarted, formatTarget, isFromEarlierDay } from './format.ts'
import { formatClockTime, formatDateTime } from '../../lib/time.ts'

describe('training formats', () => {
  it('formats sets by exercise type', () => {
    expect(formatSet('weighted', { weightKg: 62.5, reps: 8 })).toBe('62.5 kg × 8')
    expect(formatSet('weighted', { weightKg: null, reps: null })).toBe('– kg × –')
    expect(formatSet('bodyweight', { weightKg: null, reps: 12 })).toBe('12 reps')
    expect(formatSet('bodyweight', { weightKg: 10, reps: 8 })).toBe('+10 kg × 8')
  })

  it('formats the last performance compactly', () => {
    const last = { date: '2026-11-21', sets: [{ weightKg: 60, reps: 8 }, { weightKg: 55, reps: 10 }] }
    expect(formatLastPerformance('weighted', last)).toBe('60 × 8 · 55 × 10')
    expect(
      formatLastPerformance('bodyweight', { date: 'x', sets: [{ weightKg: null, reps: 12 }, { weightKg: 10, reps: 8 }] }),
    ).toBe('12 · +10 × 8')
  })

  it('formats targets', () => {
    expect(formatTarget(3, 8, 60)).toBe('3 × 8 @ 60 kg')
    expect(formatTarget(3, 12, null)).toBe('3 × 12')
  })
})

describe('training formats in lb', () => {
  it('shows weights converted and rounded to 1 decimal', () => {
    expect(formatSet('weighted', { weightKg: 60, reps: 8 }, 'lb')).toBe('132.3 lb × 8')
    expect(formatSet('bodyweight', { weightKg: 10, reps: 8 }, 'lb')).toBe('+22 lb × 8')
    expect(formatLastPerformance('weighted', { date: 'x', sets: [{ weightKg: 100, reps: 5 }] }, 'lb')).toBe('220.5 × 5')
    expect(formatTarget(3, 8, 60, 'lb')).toBe('3 × 8 @ 132.3 lb')
  })
})

describe('formatStarted', () => {
  const startedAt = new Date(2026, 11, 16, 18, 5).getTime()
  it('shows only the time for a workout started today', () => {
    expect(isFromEarlierDay({ date: '2026-12-16' }, '2026-12-16')).toBe(false)
    expect(formatStarted({ date: '2026-12-16', startedAt }, '2026-12-16')).toBe(`Started ${formatClockTime(startedAt)}`)
  })
  it('adds the date for a workout from an earlier day', () => {
    expect(isFromEarlierDay({ date: '2026-12-16' }, '2026-12-18')).toBe(true)
    expect(formatStarted({ date: '2026-12-16', startedAt }, '2026-12-18')).toBe(`Started ${formatDateTime(startedAt)}`)
  })
})
