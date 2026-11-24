import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { logWeight } from './bodyWeight.ts'
import { db } from './db.ts'
import { getWeightGoalForDate, saveWeightGoal } from './weightGoals.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('weight goals', () => {
  it('saves the latest logged weight as the start weight', async () => {
    await logWeight({ date: '2026-11-20', weightKg: 80 })
    await logWeight({ date: '2026-11-22', weightKg: 79.4 })
    await logWeight({ date: '2026-11-21', weightKg: 79.8 })
    const goal = await saveWeightGoal(72, '2026-11-24', new Date(1000))
    expect(goal).toMatchObject({ effectiveDate: '2026-11-24', targetWeightKg: 72, startWeightKg: 79.4, createdAt: 1000 })
    expect(await db.weightGoals.get(goal.id)).toEqual(goal)
  })

  it('replaces the goal of the same date and recomputes the start weight', async () => {
    await logWeight({ date: '2026-11-23', weightKg: 80 })
    const first = await saveWeightGoal(72, '2026-11-24', new Date(1000))
    await logWeight({ date: '2026-11-24', weightKg: 79.5 })
    const second = await saveWeightGoal(70, '2026-11-24', new Date(2000))
    expect(second.id).toBe(first.id)
    expect(await db.weightGoals.count()).toBe(1)
    expect(second).toMatchObject({ targetWeightKg: 70, startWeightKg: 79.5, createdAt: 1000 })
  })

  it('keeps earlier goals as history and picks the one in force for a date', async () => {
    await logWeight({ date: '2026-11-01', weightKg: 82 })
    await saveWeightGoal(75, '2026-11-02')
    await logWeight({ date: '2026-11-20', weightKg: 79 })
    await saveWeightGoal(72, '2026-11-20')
    expect(await db.weightGoals.count()).toBe(2)
    expect(await getWeightGoalForDate('2026-11-01')).toBeUndefined()
    expect(await getWeightGoalForDate('2026-11-10')).toMatchObject({ targetWeightKg: 75, startWeightKg: 82 })
    expect(await getWeightGoalForDate('2026-11-24')).toMatchObject({ targetWeightKg: 72, startWeightKg: 79 })
  })

  it('refuses to save without a logged weight', async () => {
    await expect(saveWeightGoal(72, '2026-11-24')).rejects.toThrow()
    expect(await db.weightGoals.count()).toBe(0)
  })
})
