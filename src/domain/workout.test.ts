import { describe, expect, it } from 'vitest'
import { countUndoneSets, isWorkingSet, setLabels, setVolumeKg, workoutTotals } from './workout.ts'

const set = (weightKg: number | null, reps: number | null, done = true, isWarmup = false) => ({
  weightKg,
  reps,
  done,
  isWarmup,
})

describe('workout totals', () => {
  it('volume = weight × reps for done working sets only', () => {
    expect(setVolumeKg(set(60, 8))).toBe(480)
    expect(setVolumeKg(set(60, 8, false))).toBe(0)
    expect(setVolumeKg(set(40, 10, true, true))).toBe(0)
  })

  it('bodyweight: no extra load means volume 0 but the reps still count', () => {
    const totals = workoutTotals([{ sets: [set(null, 12), set(10, 8)] }])
    expect(totals).toEqual({ sets: 2, reps: 20, volumeKg: 80 })
  })

  it('a done set without reps is not a working set', () => {
    expect(isWorkingSet(set(60, null))).toBe(false)
    expect(isWorkingSet(set(60, 0))).toBe(false)
  })

  it('sums across exercises and ignores warm-ups and unfinished sets', () => {
    const totals = workoutTotals([
      { sets: [set(20, 10, true, true), set(60, 8), set(60, 8), set(60, 6, false)] },
      { sets: [set(12.5, 12)] },
    ])
    expect(totals).toEqual({ sets: 3, reps: 28, volumeKg: 1110 })
  })

  it('counts sets that are not marked done', () => {
    expect(countUndoneSets([{ sets: [set(1, 1, false), set(1, 1)] }, { sets: [set(1, 1, false)] }])).toBe(2)
    expect(countUndoneSets([])).toBe(0)
  })
})

describe('setLabels', () => {
  it('numbers working sets and marks warm-ups W', () => {
    expect(setLabels([{ isWarmup: true }, { isWarmup: false }, { isWarmup: true }, { isWarmup: false }])).toEqual([
      'W',
      '1',
      'W',
      '2',
    ])
  })
})

describe('drop sets', () => {
  const set = (weightKg: number, reps: number, isDrop = false) => ({ weightKg, reps, done: true, isWarmup: false, isDrop })

  it('add reps and volume but no set', () => {
    expect(workoutTotals([{ sets: [set(60, 10), set(45, 8, true), set(30, 8, true), set(60, 9)] }])).toEqual({
      sets: 2,
      reps: 35,
      volumeKg: 600 + 360 + 240 + 540,
    })
  })

  it('are labelled D and do not use up a number', () => {
    expect(setLabels([set(60, 10), set(45, 8, true), set(60, 9)])).toEqual(['1', 'D', '2'])
  })
})
