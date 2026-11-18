import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { getTargetForDate, saveTarget } from './nutritionTargets.ts'

const cutting = { goal: 'cutting' as const, calorieTarget: 2123, proteinGrams: 144, fatGrams: 58 }

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('nutrition targets', () => {
  it('a new target does not change past days', async () => {
    await saveTarget(cutting, '2026-11-01')
    await saveTarget({ ...cutting, goal: 'bulking', calorieTarget: 2919 }, '2026-11-18')

    expect((await getTargetForDate('2026-11-17'))?.calorieTarget).toBe(2123)
    expect((await getTargetForDate('2026-11-18'))?.calorieTarget).toBe(2919)
    expect(await getTargetForDate('2026-10-31')).toBeUndefined()
  })

  it('saving twice on the same date replaces that day', async () => {
    await saveTarget(cutting, '2026-11-18')
    await saveTarget({ ...cutting, calorieTarget: 2000 }, '2026-11-18')

    expect(await db.nutritionTargets.count()).toBe(1)
    expect((await getTargetForDate('2026-11-18'))?.calorieTarget).toBe(2000)
  })
})

describe('schema v2', () => {
  it('keeps v1 tables and adds the nutrition tables', () => {
    const names = db.tables.map((t) => t.name).sort()
    expect(names).toEqual([
      'bodyWeightLogs',
      'foodEntries',
      'foods',
      'mealCategories',
      'nutritionTargets',
      'profile',
      'settings',
    ])
  })
})
