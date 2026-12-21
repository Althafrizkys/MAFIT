// Export, import and delete-all (PRD 9.5; docs/phase-3-plan.md, decisions L–P and Q5).
import { BACKUP_APP, FORMAT_VERSION, SCHEMA_VERSION, TABLE_NAMES } from './backupFormat.ts'
import type { Backup, BackupData, BackupPhoto, BackupProfile, TableName } from './backupFormat.ts'
import { base64ToBytes, bytesToBase64 } from '../lib/base64.ts'
import { db } from './db.ts'
import type { Profile, ProgressPhoto } from './types.ts'
import { SETTING_LAST_EXPORT_AT, getSetting, setSetting } from './settings.ts'

/** Every record of every table, read in one transaction so the copy is consistent. */
export async function createBackup(now: Date = new Date()): Promise<Backup> {
  const data = {} as Record<string, unknown[]>
  await db.transaction('r', db.tables, async () => {
    for (const name of TABLE_NAMES) data[name] = await db.table(name).toArray()
  })
  // Photo bytes cannot go into JSON as they are: they are written as base64 text.
  data.progressPhotos = (data.progressPhotos as ProgressPhoto[]).map(
    (photo): BackupPhoto => ({ ...photo, image: bytesToBase64(photo.image), thumbnail: bytesToBase64(photo.thumbnail) }),
  )
  data.profile = (data.profile as Profile[]).map(
    (profile): BackupProfile => ({ ...profile, photo: profile.photo && bytesToBase64(profile.photo) }),
  )
  return {
    app: BACKUP_APP,
    formatVersion: FORMAT_VERSION,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data: data as BackupData,
  }
}

/**
 * Replaces ALL data with the backup's, in one transaction: if anything fails, the
 * current data stays as it was. Only call with a backup that passed parseBackup.
 * The restored data is exactly what the backup holds, so "last backup" becomes its date.
 */
export async function restoreBackup(backup: Backup, options: { keepProgressPhotos?: boolean } = {}): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const name of TABLE_NAMES) {
      // An online backup has no progress photos (PRD 13.35): the ones on the device stay.
      if (name === 'progressPhotos' && options.keepProgressPhotos) continue
      const table = db.table(name)
      await table.clear()
      await table.bulkAdd(recordsFromBackup(backup.data, name))
    }
    await db.settings.put({ key: SETTING_LAST_EXPORT_AT, value: String(Date.parse(backup.exportedAt)) })
  })
}

function recordsFromBackup(data: BackupData, name: TableName): unknown[] {
  if (name === 'progressPhotos') return data.progressPhotos.map(photoFromBackup)
  if (name === 'profile') {
    return data.profile.map((profile): Profile => ({ ...profile, photo: profile.photo ? base64ToBytes(profile.photo) : null }))
  }
  return data[name]
}

function photoFromBackup(photo: BackupPhoto): ProgressPhoto {
  return { ...photo, image: base64ToBytes(photo.image), thumbnail: base64ToBytes(photo.thumbnail) }
}

/** Empties every table in one transaction. The app returns to onboarding after a reload. */
export async function deleteAllData(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear()
  })
}

export async function markExported(now: Date = new Date()): Promise<void> {
  await setSetting(SETTING_LAST_EXPORT_AT, String(now.getTime()))
}

/** Time of the last export in ms, or null when there was none. */
export async function getLastExportAt(): Promise<number | null> {
  const value = Number(await getSetting(SETTING_LAST_EXPORT_AT))
  return Number.isFinite(value) && value > 0 ? value : null
}
