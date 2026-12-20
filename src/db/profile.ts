// Edit profile (PRD 9.1; docs/phase-3-plan.md, decision Q). Weight comes from the log and
// the goal from Nutrition › Targets, so neither is changed here. Nutrition targets are
// never recalculated automatically (v1.4).
import { db } from './db.ts'
import type { Profile } from './types.ts'

export type ProfileChanges = Pick<Profile, 'name' | 'sex' | 'dateOfBirth' | 'heightCm' | 'activityLevel'>

export async function updateProfile(changes: ProfileChanges, now: Date = new Date()): Promise<void> {
  const { name, sex, dateOfBirth, heightCm, activityLevel } = changes
  await db.profile.update('me', { name, sex, dateOfBirth, heightCm, activityLevel, updatedAt: now.getTime() })
}

/** Profile photo (PRD 13.29): a small square JPEG, or null to remove it. */
export async function setProfilePhoto(photo: ArrayBuffer | null, now: Date = new Date()): Promise<void> {
  await db.profile.update('me', { photo, updatedAt: now.getTime() })
}
