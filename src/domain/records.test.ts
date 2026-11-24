import { describe, expect, it } from 'vitest'
import { compareWithPrevious, estimateOneRepMax, exerciseHistory, personalRecords, recordsBySet } from './records.ts'

describe('estimateOneRepMax (Epley)', () => {
  it('uses weight × (1 + reps / 30) for 2–12 reps and the weight itself for 1 rep', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100)
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.67, 2)
    expect(estimateOneRepMax(60, 12)).toBeCloseTo(84, 5)
  })
  it('has no estimate above 12 reps, without weight, or for bodyweight', () => {
    expect(estimateOneRepMax(60, 13)).toBeNull()
    expect(estimateOneRepMax(null, 5)).toBeNull()
    expect(estimateOneRepMax(0, 5)).toBeNull()
    expect(estimateOneRepMax(10, 5, 'bodyweight')).toBeNull()
  })
})

type S = [weightKg: number | null, reps: number, done?: boolean, warmup?: boolean]
function session(id: string, day: number, sets: S[], exerciseId = 'bench', status: 'finished' | 'active' = 'finished') {
  return {
    id,
    date: `2026-11-${String(day).padStart(2, '0')}`,
    startedAt: day * 1000,
    status,
    exercises: [
      {
        exerciseId,
        sets: sets.map(([weightKg, reps, done = true, isWarmup = false]) => ({ weightKg, reps, done, isWarmup })),
      },
    ],
  }
}

describe('exerciseHistory', () => {
  it('keeps finished workouts with working sets, oldest first, and sums them up', () => {
    const history = exerciseHistory(
      [
        session('b', 12, [[20, 10, true, true], [60, 8], [65, 5], [70, 3, false]]),
        session('a', 10, [[60, 6]]),
        session('c', 14, [[60, 8]], 'squat'),
        session('d', 15, [[80, 1]], 'bench', 'active'),
      ],
      'bench',
      'weighted',
    )
    expect(history.map((h) => h.sessionId)).toEqual(['a', 'b'])
    expect(history[1]).toMatchObject({
      sets: [
        { weightKg: 60, reps: 8 },
        { weightKg: 65, reps: 5 },
      ],
      topWeightKg: 65,
      totalReps: 13,
      volumeKg: 805,
      maxReps: 8,
    })
    expect(history[1]!.bestOneRepMax).toBeCloseTo(76, 5) // 60 × (1 + 8/30) = 76
  })
})

describe('personalRecords', () => {
  const history = exerciseHistory(
    [
      session('a', 10, [[60, 8], [60, 6]]),
      session('b', 12, [[62.5, 5], [60, 9]]),
      session('c', 14, [[55, 12], [60, 8]]),
      session('d', 16, [[70, 1]]),
    ],
    'bench',
    'weighted',
  )
  const { current, events } = personalRecords(history, 'weighted')

  it('the first workout only sets the baseline', () => {
    expect(events.filter((e) => e.sessionId === 'a')).toEqual([])
  })

  it('reports each broken record once per workout', () => {
    expect(events.map((e) => `${e.sessionId}:${e.kind}:${e.weightKg}x${e.reps}`)).toEqual([
      // 62.5 kg is heavier; 60 × 9 beats 60 × 8 at the same weight and has the best 1RM (78).
      'b:weight:62.5x5',
      'b:reps:60x9',
      'b:oneRepMax:60x9',
      // 55 × 12: nobody did 12 reps at 55 kg or more before.
      'c:reps:55x12',
      'd:weight:70x1',
    ])
  })

  it('keeps the current best of each kind', () => {
    expect(current.weight).toEqual({ weightKg: 70, reps: 1, date: '2026-11-16' })
    expect(current.reps).toEqual({ reps: 12, weightKg: 55, date: '2026-11-14' })
    expect(current.oneRepMax).toMatchObject({ weightKg: 60, reps: 9, date: '2026-11-12' })
    expect(current.oneRepMax!.value).toBeCloseTo(78, 5)
  })

  it('bodyweight exercises compare reps only and have no 1RM', () => {
    const pushups = exerciseHistory(
      [session('a', 10, [[null, 20]], 'pu'), session('b', 12, [[null, 18], [null, 22]], 'pu')],
      'pu',
      'bodyweight',
    )
    const result = personalRecords(pushups, 'bodyweight')
    expect(result.events.map((e) => `${e.kind}:${e.reps}`)).toEqual(['reps:22'])
    expect(result.current.oneRepMax).toBeNull()
    expect(result.current.weight).toBeNull()
  })
})

describe('compareWithPrevious', () => {
  const history = exerciseHistory(
    [session('a', 10, [[60, 8], [60, 8]]), session('b', 12, [[62.5, 8], [62.5, 6]])],
    'bench',
    'weighted',
  )
  it('gives the change since the previous time', () => {
    expect(compareWithPrevious(history, 'b')).toMatchObject({ topWeightKg: 2.5, totalReps: -2, volumeKg: -85 })
  })
  it('has nothing to compare for the first time or an unknown workout', () => {
    expect(compareWithPrevious(history, 'a')).toBeNull()
    expect(compareWithPrevious(history, 'x')).toBeNull()
  })
})

describe('recordsBySet', () => {
  it('finds the broken records on the right sets, skipping warm-ups and undone sets', () => {
    const set = (id: string, weightKg: number, reps: number, done = true, isWarmup = false) => ({
      id,
      weightKg,
      reps,
      done,
      isWarmup,
    })
    const workout = {
      id: 'b',
      exercises: [
        { exerciseId: 'bench', sets: [set('w', 20, 10, true, true), set('x', 60, 9), set('y', 70, 2, false)] },
        { exerciseId: 'bench', sets: [set('z', 62.5, 5)] },
      ],
    }
    const events = [
      { kind: 'reps' as const, sessionId: 'b', date: '', setIndex: 0, weightKg: 60, reps: 9, value: 9 },
      { kind: 'oneRepMax' as const, sessionId: 'b', date: '', setIndex: 0, weightKg: 60, reps: 9, value: 78 },
      { kind: 'weight' as const, sessionId: 'b', date: '', setIndex: 1, weightKg: 62.5, reps: 5, value: 62.5 },
      { kind: 'weight' as const, sessionId: 'other', date: '', setIndex: 0, weightKg: 1, reps: 1, value: 1 },
    ]
    expect([...recordsBySet(workout, 'bench', events)]).toEqual([
      ['x', ['reps', 'oneRepMax']],
      ['z', ['weight']],
    ])
  })
})
