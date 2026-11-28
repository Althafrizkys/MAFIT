// Backup reminder on Home (docs/phase-6-plan.md, Q2). Pure function, no UI.
//
// Data lives only on this device, so a regular export is the backup (PRD 9.5). The
// reminder shows when the last export is older than REMINDER_DAYS; with no export yet,
// it counts from the day the profile was created, so a new user is not reminded at once.

export const REMINDER_DAYS = 7
const DAY_MS = 86_400_000

export type BackupReminder =
  | { due: false }
  | { due: true; neverExported: boolean; daysSince: number }

export function backupReminder(input: {
  lastExportAt: number | null
  profileCreatedAt: number
  now: number
}): BackupReminder {
  const since = input.lastExportAt ?? input.profileCreatedAt
  const daysSince = Math.floor((input.now - since) / DAY_MS)
  if (daysSince < REMINDER_DAYS) return { due: false }
  return { due: true, neverExported: input.lastExportAt === null, daysSince }
}
