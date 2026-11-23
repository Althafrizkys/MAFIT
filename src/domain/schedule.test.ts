import { describe, expect, it } from 'vitest'
import { nextRotationIndex, normalizeIndex, plannedDay, rotationSlots, weekdayIndex, weekSlots } from './schedule.ts'

const push = { id: 'push', isRest: false }
const pull = { id: 'pull', isRest: false }
const rest = { id: 'rest', isRest: true }

describe('weekdayIndex', () => {
  it('Monday is 0 and Sunday is 6', () => {
    expect(weekdayIndex('2026-11-23')).toBe(0) // Monday
    expect(weekdayIndex('2026-11-29')).toBe(6) // Sunday
    expect(weekdayIndex('2026-11-25')).toBe(2) // Wednesday
  })
})

describe('rotation index', () => {
  it('wraps around and survives bad values', () => {
    expect(nextRotationIndex(2, 3)).toBe(0)
    expect(nextRotationIndex(0, 3)).toBe(1)
    expect(normalizeIndex(7, 3)).toBe(1)
    expect(normalizeIndex(-1, 3)).toBe(2)
    expect(normalizeIndex(5, 0)).toBe(0)
    expect(normalizeIndex(Number.NaN, 3)).toBe(0)
  })
})

describe('plannedDay', () => {
  const weekly = {
    scheduleMode: 'weekly' as const,
    days: [push, pull],
    weekdays: ['push', 'pull', null, 'push', 'deleted-day', null, null],
    nextDayIndex: 0,
  }

  it('weekly: follows the calendar; unassigned or missing days are rest', () => {
    expect(plannedDay(weekly, '2026-11-23')).toEqual({ kind: 'workout', day: push, index: 0 })
    expect(plannedDay(weekly, '2026-11-24')).toEqual({ kind: 'workout', day: pull, index: 1 })
    expect(plannedDay(weekly, '2026-11-25')).toEqual({ kind: 'rest', day: null, index: null })
    expect(plannedDay(weekly, '2026-11-27')).toEqual({ kind: 'rest', day: null, index: null })
  })

  it('rotation: uses the pointer, including rest days', () => {
    const rotation = { ...weekly, scheduleMode: 'rotation' as const, days: [push, pull, rest] }
    expect(plannedDay({ ...rotation, nextDayIndex: 1 }, '2026-11-23')).toEqual({
      kind: 'workout',
      day: pull,
      index: 1,
    })
    expect(plannedDay({ ...rotation, nextDayIndex: 2 }, '2026-11-23')).toEqual({
      kind: 'rest',
      day: rest,
      index: 2,
    })
    expect(plannedDay({ ...rotation, nextDayIndex: 4 }, '2026-11-23').kind).toBe('workout')
  })

  it('a routine without days is empty', () => {
    expect(plannedDay({ ...weekly, days: [] }, '2026-11-23')).toEqual({ kind: 'empty' })
  })
})

describe('weekSlots', () => {
  it('maps Monday … Sunday and marks the weekday of the date', () => {
    const routine = {
      scheduleMode: 'weekly' as const,
      days: [push, pull, rest],
      weekdays: ['push', null, 'pull', 'rest', 'gone', null, null],
      nextDayIndex: 0,
    }
    const slots = weekSlots(routine, '2026-11-25') // Wednesday
    expect(slots.map((s) => s.day?.id ?? null)).toEqual(['push', null, 'pull', 'rest', null, null, null])
    expect(slots.map((s) => s.isRest)).toEqual([false, true, false, true, true, true, true])
    expect(slots.findIndex((s) => s.isCurrent)).toBe(2)
  })
})

describe('rotationSlots', () => {
  it('lists one round starting at the next day', () => {
    const routine = { scheduleMode: 'rotation' as const, days: [push, rest, pull], weekdays: [], nextDayIndex: 2 }
    const slots = rotationSlots(routine)
    expect(slots.map((s) => s.day?.id)).toEqual(['pull', 'push', 'rest'])
    expect(slots.map((s) => s.isCurrent)).toEqual([true, false, false])
    expect(slots.map((s) => s.isRest)).toEqual([false, false, true])
  })

  it('is empty for a routine without days', () => {
    expect(rotationSlots({ scheduleMode: 'rotation', days: [], weekdays: [], nextDayIndex: 0 })).toEqual([])
  })
})
