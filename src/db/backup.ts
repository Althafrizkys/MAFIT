// Export, import and delete-all (PRD 9.5; docs/phase-3-plan.md, decisions L–P and Q5).
import { BACKUP_APP, FORMAT_VERSION, SCHEMA_VERSION, TABLE_NAMES } from './backupFormat.ts'
import type { Backup, BackupData } from './backupFormat.ts'
import { db } from './db.ts'
import { SETTING_LAST_EXPORT_AT, getSetting, setSetting } from './settings.ts'

/** Every record of every table, read in one transaction so the copy is consistent. */
export async function createBackup(now: Date = new Date()): Promise<Backup> {
  const data = {} as Record<string, unknown[]>
  await db.transaction('r', db.tables, async () => {
    for (const name of TABLE_NAMES) data[name] = await db.table(name).toArray()
  })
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
export async function restoreBackup(backup: Backup): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const name of TABLE_NAMES) {
      const table = db.table(name)
      await table.clear()
      await table.bulkAdd(backup.data[name])
    }
    await db.settings.put({ key: SETTING_LAST_EXPORT_AT, value: String(Date.parse(backup.exportedAt)) })
  })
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
