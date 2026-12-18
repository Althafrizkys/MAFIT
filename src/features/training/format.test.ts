import { describe, expect, it } from 'vitest'
import {
  formatExerciseTarget,
  formatKm,
  formatLastPerformance,
  formatMinutes,
  formatPace,
  formatSeconds,
  formatSet,
  formatStarted,
  formatTarget,
  isFromEarlierDay,
} from './format.ts'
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

describe('timed and cardio formats', () => {
  it('formats timed sets in seconds, with an optional extra load', () => {
    expect(formatSet('timed', { weightKg: null, reps: null, durationSeconds: 60 })).toBe('60 s')
    expect(formatSet('timed', { weightKg: 10, reps: null, durationSeconds: 45 })).toBe('+10 kg × 45 s')
    expect(formatSet('timed', { weightKg: null, reps: null, durationSeconds: null })).toBe('– s')
  })

  it('formats cardio as minutes, km and pace', () => {
    expect(formatSet('cardio', { weightKg: null, reps: null, durationSeconds: 1800, distanceM: 5000 })).toBe(
      '30 min · 5 km · 6:00 /km',
    )
    expect(formatSet('cardio', { weightKg: null, reps: null, durationSeconds: 1950, distanceM: null })).toBe('32.5 min')
    expect(formatPace(1500, 4200)).toBe('5:57 /km')
    expect(formatPace(1500, null)).toBeNull()
    expect(formatKm(5250)).toBe('5.25 km')
    expect(formatMinutes(90)).toBe('1.5 min')
    expect(formatSeconds(75)).toBe('75 s')
  })

  it('formats the last performance and targets', () => {
    const timed = { sets: [{ weightKg: null, reps: 0, durationSeconds: 60 }, { weightKg: 5, reps: 0, durationSeconds: 45 }] }
    expect(formatLastPerformance('timed', timed)).toBe('60 s · +5 × 45 s')
    const run = { sets: [{ weightKg: null, reps: 0, durationSeconds: 1800, distanceM: 5000 }] }
    expect(formatLastPerformance('cardio', run)).toBe('30 min · 5 km · 6:00 /km')

    const target = { targetSets: 3, targetReps: 0, targetWeightKg: null, targetDurationSeconds: 60, targetDistanceM: null }
    expect(formatExerciseTarget('timed', target)).toBe('3 × 60 s')
    expect(formatExerciseTarget('timed', { ...target, targetWeightKg: 10 })).toBe('3 × 60 s @ +10 kg')
    const cardio = { targetSets: 1, targetReps: 0, targetWeightKg: null, targetDurationSeconds: 1800, targetDistanceM: 5000 }
    expect(formatExerciseTarget('cardio', cardio)).toBe('30 min · 5 km')
    expect(formatExerciseTarget('cardio', { ...cardio, targetSets: 2, targetDistanceM: null })).toBe('2 × 30 min')
    expect(formatExerciseTarget('weighted', { ...target, targetReps: 8, targetWeightKg: 60 })).toBe('3 × 8 @ 60 kg')
  })
})
