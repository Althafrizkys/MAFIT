import { getLocale } from '../i18n/index.ts'
import { toLocalDateString } from '../lib/date.ts'
import { db } from './db.ts'
import type { Profile } from './types.ts'

export type OnboardingData = Omit<Profile, 'id' | 'photo' | 'createdAt' | 'updatedAt'> & {
  weightKg: number
}

/**
 * Saves the profile, the first body weight log and default settings in ONE
 * transaction: either everything is stored or nothing is.
 */
export async function saveOnboarding(data: OnboardingData, now: Date = new Date()): Promise<void> {
  const { weightKg, ...profileFields } = data
  const timestamp = now.getTime()
  const date = toLocalDateString(now)

  await db.transaction('rw', db.profile, db.bodyWeightLogs, db.settings, async () => {
    await db.profile.put({ ...profileFields, id: 'me', photo: null, createdAt: timestamp, updatedAt: timestamp })

    const existing = await db.bodyWeightLogs.where('date').equals(date).first()
    await db.bodyWeightLogs.put({
      id: existing?.id ?? crypto.randomUUID(),
      date,
      weightKg,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    })

    await db.settings.bulkPut([
      { key: 'weightUnit', value: 'kg' },
      { key: 'heightUnit', value: 'cm' },
      { key: 'language', value: getLocale() },
    ])
  })
}
