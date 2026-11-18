import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { saveOnboarding } from './onboarding.ts'
import type { OnboardingData } from './onboarding.ts'

const data: OnboardingData = {
  name: 'Mars',
  sex: 'male',
  dateOfBirth: '2003-05-10',
  heightCm: 175,
  weightKg: 70.5,
  activityLevel: 'moderatelyActive',
  fitnessGoal: 'maintenance',
}

const MORNING = new Date(2026, 10, 18, 8, 0)
const LATE_NIGHT = new Date(2026, 10, 18, 23, 59)

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('saveOnboarding', () => {
  it('stores the profile, the first weight log and default settings', async () => {
    await saveOnboarding(data, MORNING)

    const profile = await db.profile.get('me')
    expect(profile?.name).toBe('Mars')
    expect(profile?.heightCm).toBe(175)
    expect(profile?.createdAt).toBe(MORNING.getTime())

    const logs = await db.bodyWeightLogs.toArray()
    expect(logs).toHaveLength(1)
    expect(logs[0]?.date).toBe('2026-11-18')
    expect(logs[0]?.weightKg).toBe(70.5)

    const settings = Object.fromEntries((await db.settings.toArray()).map((s) => [s.key, s.value]))
    expect(settings).toEqual({ weightUnit: 'kg', heightUnit: 'cm', language: 'en' })
  })

  it('keeps one weight log per date: a second save the same day replaces it', async () => {
    await saveOnboarding(data, MORNING)
    await saveOnboarding({ ...data, weightKg: 71 }, LATE_NIGHT)

    const logs = await db.bodyWeightLogs.toArray()
    expect(logs).toHaveLength(1)
    expect(logs[0]?.weightKg).toBe(71)
    expect(logs[0]?.createdAt).toBe(MORNING.getTime())
    expect(logs[0]?.updatedAt).toBe(LATE_NIGHT.getTime())
  })
})

describe('bodyWeightLogs unique date index', () => {
  it('rejects a second log for the same date', async () => {
    const base = { date: '2026-11-18', weightKg: 70, createdAt: 1, updatedAt: 1 }
    await db.bodyWeightLogs.add({ ...base, id: 'a' })
    await expect(db.bodyWeightLogs.add({ ...base, id: 'b' })).rejects.toThrow()
  })
})
