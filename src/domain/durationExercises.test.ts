// Timed and cardio exercises (docs/exercise-types-plan.md, 2.1–2.2).
import { describe, expect, it } from 'vitest'
import { isDurationType } from './exercises.ts'
import { compareWithPrevious, estimateOneRepMax, exerciseHistory, personalRecords, recordsBySet } from './records.ts'
import { isWorkingSet, workoutTotals } from './workout.ts'

type D = [durationSeconds: number | null, distanceM?: number | null, done?: boolean, warmup?: boolean]
const set = ([durationSeconds, distanceM = null, done = true, isWarmup = false]: D, i = 0) => ({
  id: `set${i}`,
  weightKg: null,
  reps: null,
  done,
  isWarmup,
  durationSeconds,
  distanceM,
})
function session(id: string, day: number, sets: D[]) {
  return {
    id,
    date: `2026-12-${String(day).padStart(2, '0')}`,
    startedAt: day * 1000,
    status: 'finished' as const,
    exercises: [{ exerciseId: 'run', sets: sets.map(set) }],
  }
}

describe('working sets and totals', () => {
  it('counts a done timed or cardio set with a duration', () => {
    expect(isWorkingSet(set([60]))).toBe(true)
    expect(isWorkingSet(set([0]))).toBe(false)
    expect(isWorkingSet(set([null]))).toBe(false)
    expect(isWorkingSet(set([60, null, false]))).toBe(false)
    expect(isWorkingSet(set([60, null, true, true]))).toBe(false)
  })

  it('adds sets but no reps or volume (decision D4)', () => {
    const lift = { sets: [{ weightKg: 60, reps: 8, done: true, isWarmup: false }] }
    const plank = { sets: [{ ...set([60]), weightKg: 10 }] }
    const run = { sets: [set([1800, 5000])] }
    expect(workoutTotals([lift, plank, run])).toEqual({ sets: 3, reps: 8, volumeKg: 480 })
  })

  it('knows which types are measured by time', () => {
    expect(isDurationType('timed')).toBe(true)
    expect(isDurationType('cardio')).toBe(true)
    expect(isDurationType('weighted')).toBe(false)
    expect(isDurationType('bodyweight')).toBe(false)
    expect(estimateOneRepMax(10, 5, 'timed')).toBeNull()
  })
})

describe('timed records', () => {
  it('records the longest single set, after the first workout', () => {
    const history = exerciseHistory(
      [session('a', 1, [[45], [60]]), session('b', 2, [[50], [75]]), session('c', 3, [[70]])],
      'run',
      'timed',
    )
    expect(history.map((h) => h.maxDurationSeconds)).toEqual([60, 75, 70])
    expect(history[0]?.totalDurationSeconds).toBe(105)
    const { current, events } = personalRecords(history, 'timed')
    expect(current.duration).toEqual({ seconds: 75, date: '2026-12-02' })
    expect(current.weight).toBeNull()
    expect(events).toEqual([expect.objectContaining({ kind: 'duration', sessionId: 'b', setIndex: 1, value: 75 })])
  })

  it('marks the set that broke the record', () => {
    const sessions = [session('a', 1, [[45]]), session('b', 2, [[50], [75]])]
    const { events } = personalRecords(exerciseHistory(sessions, 'run', 'timed'), 'timed')
    expect(recordsBySet(sessions[1]!, 'run', events)).toEqual(new Map([['set1', ['duration']]]))
  })
})

describe('cardio records and comparison', () => {
  it('records the longest and the farthest workout', () => {
    const history = exerciseHistory(
      [
        session('a', 1, [[1800, 5000]]),
        session('b', 2, [[1200, 3000], [900, 2500]]),
        session('c', 3, [[3000, null]]),
      ],
      'run',
      'cardio',
    )
    expect(history.map((h) => [h.totalDurationSeconds, h.totalDistanceM])).toEqual([
      [1800, 5000],
      [2100, 5500],
      [3000, null],
    ])
    const { current, events } = personalRecords(history, 'cardio')
    expect(current.duration).toEqual({ seconds: 3000, date: '2026-12-03' })
    expect(current.distance).toEqual({ meters: 5500, date: '2026-12-02' })
    expect(events.map((e) => [e.sessionId, e.kind, e.value])).toEqual([
      ['b', 'duration', 2100],
      ['b', 'distance', 5500],
      ['c', 'duration', 3000],
    ])
  })

  it('does not count a first distance as a record', () => {
    const history = exerciseHistory([session('a', 1, [[1800]]), session('b', 2, [[1800, 4000]])], 'run', 'cardio')
    expect(personalRecords(history, 'cardio').events).toEqual([])
  })

  it('compares duration and distance with last time', () => {
    const history = exerciseHistory(
      [session('a', 1, [[1800, 5000]]), session('b', 2, [[2100, 5500]]), session('c', 3, [[1500]])],
      'run',
      'cardio',
    )
    expect(compareWithPrevious(history, 'b')).toMatchObject({
      totalDurationSeconds: 300,
      totalDistanceM: 500,
      volumeKg: 0,
    })
    expect(compareWithPrevious(history, 'c')).toMatchObject({ totalDurationSeconds: -600, totalDistanceM: null })
  })
})
