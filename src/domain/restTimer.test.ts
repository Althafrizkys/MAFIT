import { describe, expect, it } from 'vitest'
import {
  adjustTimer,
  isTimerFinished,
  pauseTimer,
  remainingMs,
  resetTimer,
  resumeTimer,
  startTimer,
} from './restTimer.ts'

describe('rest timer', () => {
  it('counts down from timestamps and never goes below zero', () => {
    const timer = startTimer(90_000, 1_000)
    expect(remainingMs(timer, 31_000)).toBe(60_000)
    expect(remainingMs(timer, 500_000)).toBe(0)
    expect(isTimerFinished(timer, 90_999)).toBe(false)
    expect(isTimerFinished(timer, 91_000)).toBe(true)
  })

  it('pauses and resumes without losing time', () => {
    const paused = pauseTimer(startTimer(90_000, 0), 30_000)
    expect(paused).toEqual({ status: 'paused', remainingMs: 60_000, durationMs: 90_000 })
    // Time passing while paused does not count.
    expect(remainingMs(paused, 999_999)).toBe(60_000)
    const resumed = resumeTimer(paused, 100_000)
    expect(remainingMs(resumed, 100_000)).toBe(60_000)
    expect(isTimerFinished(resumed, 160_000)).toBe(true)
  })

  it('adds and removes 15 s, clamping at zero', () => {
    const timer = startTimer(90_000, 0)
    expect(remainingMs(adjustTimer(timer, 15_000, 0), 0)).toBe(105_000)
    expect(adjustTimer(timer, 15_000, 0).durationMs).toBe(105_000)
    const almostDone = adjustTimer(timer, -15_000, 80_000)
    expect(remainingMs(almostDone, 80_000)).toBe(0)
    expect(isTimerFinished(almostDone, 80_000)).toBe(true)
    const paused = adjustTimer(pauseTimer(timer, 0), -15_000, 0)
    expect(paused).toMatchObject({ status: 'paused', remainingMs: 75_000 })
  })

  it('reset starts again from the full duration', () => {
    const timer = resetTimer(startTimer(60_000, 0), 50_000)
    expect(remainingMs(timer, 50_000)).toBe(60_000)
  })

  it('enforces a minimum duration of one second', () => {
    expect(startTimer(0, 0)).toEqual({ status: 'running', endsAt: 1000, durationMs: 1000 })
  })
})
