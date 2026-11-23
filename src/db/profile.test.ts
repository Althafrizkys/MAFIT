import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { saveTarget } from './nutritionTargets.ts'
import { saveOnboarding } from './onboarding.ts'
import { updateProfile } from './profile.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
  await saveOnboarding(
    {
      name: 'Mars',
      sex: 'male',
      dateOfBirth: '2000-01-01',
      heightCm: 175,
      activityLevel: 'moderatelyActive',
      fitnessGoal: 'cutting',
      weightKg: 72,
    },
    new Date(1000),
  )
})

describe('updateProfile', () => {
  it('changes the profile fields and keeps goal, weight and targets', async () => {
    await saveTarget({ goal: 'cutting', calorieTarget: 2100, proteinGrams: 144, fatGrams: 58 }, '2026-11-20')
    await updateProfile(
      { name: 'Mars B', sex: 'female', dateOfBirth: '1999-05-05', heightCm: 170.5, activityLevel: 'veryActive' },
      new Date(2000),
    )
    expect(await db.profile.get('me')).toMatchObject({
      name: 'Mars B',
      sex: 'female',
      dateOfBirth: '1999-05-05',
      heightCm: 170.5,
      activityLevel: 'veryActive',
      fitnessGoal: 'cutting',
      createdAt: 1000,
      updatedAt: 2000,
    })
    expect((await db.bodyWeightLogs.toArray()).map((l) => l.weightKg)).toEqual([72])
    expect((await db.nutritionTargets.toArray()).map((t) => t.calorieTarget)).toEqual([2100])
  })
})
