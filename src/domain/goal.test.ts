import { describe, expect, it } from 'vitest'
import { goalProgress } from './goal.ts'

describe('goalProgress', () => {
  it('measures progress when losing weight', () => {
    const result = goalProgress({ startWeightKg: 80, currentWeightKg: 78, targetWeightKg: 72 })
    expect(result?.percent).toBeCloseTo(25)
    expect(result?.fraction).toBeCloseTo(0.25)
    expect(result?.changeKg).toBeCloseTo(-2)
    expect(result?.reached).toBe(false)
  })

  it('measures progress when gaining weight', () => {
    const result = goalProgress({ startWeightKg: 60, currentWeightKg: 63, targetWeightKg: 66 })
    expect(result?.percent).toBeCloseTo(50)
    expect(result?.changeKg).toBeCloseTo(3)
  })

  it('is 0 at the start', () => {
    expect(goalProgress({ startWeightKg: 80, currentWeightKg: 80, targetWeightKg: 72 })?.percent).toBe(0)
  })

  it('shows a negative percent when moving away, with an empty bar', () => {
    const result = goalProgress({ startWeightKg: 80, currentWeightKg: 81, targetWeightKg: 72 })
    expect(result?.percent).toBeCloseTo(-12.5)
    expect(result?.fraction).toBe(0)
    expect(result?.reached).toBe(false)
  })

  it('is reached at the target and past it, with a full bar', () => {
    expect(goalProgress({ startWeightKg: 80, currentWeightKg: 72, targetWeightKg: 72 })).toMatchObject({
      percent: 100,
      fraction: 1,
      reached: true,
    })
    const past = goalProgress({ startWeightKg: 80, currentWeightKg: 70, targetWeightKg: 72 })
    expect(past?.percent).toBeCloseTo(125)
    expect(past?.fraction).toBe(1)
    expect(past?.reached).toBe(true)
  })

  it('is null when start equals target', () => {
    expect(goalProgress({ startWeightKg: 72, currentWeightKg: 70, targetWeightKg: 72 })).toBeNull()
  })
})
