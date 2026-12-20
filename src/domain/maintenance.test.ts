import { describe, expect, it } from 'vitest'
import { addDays } from '../lib/dateNav.ts'
import { estimateMaintenance } from './maintenance.ts'

const START = '2026-11-23'
const days = (logged: number, calories: number) =>
  Array.from({ length: 28 }, (_, i) => ({ date: addDays(START, i), calories: i < logged ? calories : null }))
/** A weigh-in every `every` days, changing by `perDay` kg per day. */
const weights = (count: number, every: number, perDay: number, from = 80) =>
  Array.from({ length: count }, (_, i) => ({ date: addDays(START, i * every), weightKg: from + i * every * perDay }))
const BMR = 1700

describe('estimateMaintenance', () => {
  it('is what was eaten when the weight stays the same', () => {
    expect(estimateMaintenance(days(28, 2500), weights(9, 3, 0), BMR)).toMatchObject({ status: 'ready', kcal: 2500, foodDays: 28, weighIns: 9 })
  })

  it('adds the energy of lost weight, and subtracts that of gained weight', () => {
    // 0.5 kg a week is 550 kcal a day.
    const losing = estimateMaintenance(days(28, 2000), weights(9, 3, -0.5 / 7), BMR)
    expect(losing.status === 'ready' && Math.round(losing.kcal)).toBe(2550)
    expect(losing.status === 'ready' && losing.weightChangePerWeekKg).toBeCloseTo(-0.5)
    const gaining = estimateMaintenance(days(28, 3000), weights(9, 3, 0.25 / 7), BMR)
    expect(gaining.status === 'ready' && Math.round(gaining.kcal)).toBe(2725)
  })

  it('averages over logged days only', () => {
    expect(estimateMaintenance(days(14, 2400), weights(5, 5, 0), BMR)).toMatchObject({ status: 'ready', kcal: 2400 })
  })

  it('waits for enough food days, weigh-ins and time between them', () => {
    expect(estimateMaintenance(days(13, 2400), weights(9, 3, 0), BMR)).toEqual({ status: 'collecting', foodDays: 13, weighIns: 9, weightSpanDays: 24 })
    expect(estimateMaintenance(days(28, 2400), weights(3, 9, 0), BMR).status).toBe('collecting')
    expect(estimateMaintenance(days(28, 2400), weights(10, 1, 0), BMR).status).toBe('collecting')
    expect(estimateMaintenance(days(0, 0), [], BMR)).toEqual({ status: 'collecting', foodDays: 0, weighIns: 0, weightSpanDays: 0 })
  })

  it('does not show a result that cannot be right', () => {
    expect(estimateMaintenance(days(28, 1200), weights(9, 3, 0), BMR).status).toBe('implausible')
    expect(estimateMaintenance(days(28, 3000), weights(9, 3, -0.3), BMR).status).toBe('implausible')
  })
})
