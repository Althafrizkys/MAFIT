import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { applyTarget, getTargetForDate, saveTarget } from './nutritionTargets.ts'
import { saveOnboarding } from './onboarding.ts'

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

describe('applyTarget', () => {
  it('saves the target from today and updates the profile goal', async () => {
    await saveOnboarding({
      name: 'Mars',
      sex: 'male',
      dateOfBirth: '2006-01-01',
      heightCm: 174,
      weightKg: 72,
      activityLevel: 'moderatelyActive',
      fitnessGoal: 'maintenance',
    })
    await saveTarget({ ...cutting, goal: 'maintenance', calorieTarget: 2654 }, '2026-11-01')
    await applyTarget(cutting, '2026-11-20')

    expect((await getTargetForDate('2026-11-19'))?.calorieTarget).toBe(2654)
    expect((await getTargetForDate('2026-11-20'))?.calorieTarget).toBe(2123)
    expect((await db.profile.get('me'))?.fitnessGoal).toBe('cutting')
  })
})

describe('schema', () => {
  it('keeps all earlier tables and adds the newer tables', () => {
    const names = db.tables.map((t) => t.name).sort()
    expect(names).toEqual([
      'bodyMeasurements',
      'bodyWeightLogs',
      'exercises',
      'foodEntries',
      'foods',
      'mealCategories',
      'mealTemplates',
      'nutritionTargets',
      'profile',
      'progressPhotos',
      'routines',
      'settings',
      'weightGoals',
      'workoutSessions',
    ])
  })
})
