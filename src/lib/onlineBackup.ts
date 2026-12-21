// Online backup (PRD 13.35, docs/server-plan.md). The same backup file as Export, without
// progress photos, kept in the owner's private folder on Supabase. Restoring uses the same
// checks as Import, and keeps the photos already on the device.
import { createBackup } from '../db/backup.ts'
import { parseBackup } from '../db/backupFormat.ts'
import type { Backup, ParseResult } from '../db/backupFormat.ts'
import { SETTING_LAST_ONLINE_BACKUP_AT, getLastOnlineBackupAt, isOnlineBackupOn, setSetting } from '../db/settings.ts'
import { getSupabase } from './supabaseClient.ts'

const BUCKET = 'backups'
/** The newest backups kept on the server; older ones are deleted after each upload. */
export const KEEP_BACKUPS = 5
/** Automatic backups: at most one per this many hours, when the app is opened. */
export const AUTO_BACKUP_HOURS = 20

export type OnlineBackupFile = { name: string; createdAt: number; size: number }

/** "2026-12-21T08-30-00-000Z.json": sorts by time, and never needs escaping. */
export function backupFileName(now: Date): string {
  return `${now.toISOString().replace(/[:.]/g, '-')}.json`
}

/** The time in a file name from backupFileName, or NaN. */
export function timeOfBackupFile(name: string): number {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z\.json$/.exec(name)
  return match ? Date.parse(`${match[1]}T${match[2]}:${match[3]}:${match[4]}.${match[5]}Z`) : NaN
}

/** The names to delete so that only the newest `keep` stay. */
export function namesToPrune(names: readonly string[], keep: number = KEEP_BACKUPS): string[] {
  return [...names].sort().reverse().slice(keep)
}

export function isAutoBackupDue(lastAt: number | null, now: number): boolean {
  return lastAt === null || now - lastAt >= AUTO_BACKUP_HOURS * 3_600_000
}

/** Progress photos are left out of online backups (owner's decision, docs/server-plan.md 10). */
export function withoutProgressPhotos(backup: Backup): Backup {
  return { ...backup, data: { ...backup.data, progressPhotos: [] } }
}

async function signedInClient() {
  const supabase = await getSupabase()
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) throw new Error('Not signed in')
  return { storage: supabase.storage.from(BUCKET), userId }
}

async function listNames(): Promise<{ names: string[]; files: OnlineBackupFile[]; userId: string }> {
  const { storage, userId } = await signedInClient()
  const { data, error } = await storage.list(userId, { limit: 100 })
  if (error) throw error
  const files = data
    .filter((item) => item.name.endsWith('.json'))
    .map((item) => ({
      name: item.name,
      createdAt: timeOfBackupFile(item.name),
      size: Number((item.metadata as { size?: number } | null)?.size ?? 0),
    }))
    .sort((a, b) => b.name.localeCompare(a.name))
  return { names: files.map((f) => f.name), files, userId }
}

/** Newest first. */
export async function listOnlineBackups(): Promise<OnlineBackupFile[]> {
  return (await listNames()).files
}

export async function uploadOnlineBackup(now: Date = new Date()): Promise<void> {
  const { storage, userId } = await signedInClient()
  const backup = withoutProgressPhotos(await createBackup(now))
  const file = new Blob([JSON.stringify(backup)], { type: 'application/json' })
  const { error } = await storage.upload(`${userId}/${backupFileName(now)}`, file, {
    contentType: 'application/json',
    upsert: false,
  })
  if (error) throw error
  await setSetting(SETTING_LAST_ONLINE_BACKUP_AT, String(now.getTime()))
  // Pruning failing only means an extra old file; the backup itself is safe.
  try {
    const old = namesToPrune((await listNames()).names)
    if (old.length > 0) await storage.remove(old.map((name) => `${userId}/${name}`))
  } catch {
    // Tried again after the next backup.
  }
}

/** Downloads and fully checks one backup, like a file chosen for Import. */
export async function downloadOnlineBackup(name: string): Promise<ParseResult> {
  const { storage, userId } = await signedInClient()
  const { data, error } = await storage.download(`${userId}/${name}`)
  if (error) throw error
  return parseBackup(await data.text())
}

export async function deleteAllOnlineBackups(): Promise<void> {
  const { storage, userId } = await signedInClient()
  const { names } = await listNames()
  if (names.length === 0) return
  const { error } = await storage.remove(names.map((name) => `${userId}/${name}`))
  if (error) throw error
}

/**
 * Runs when the app is opened or comes back: one upload a day while signed in, online
 * and turned on. Never shows an error; the next opening tries again.
 */
export async function autoBackupIfDue(signedIn: boolean, now: Date = new Date()): Promise<void> {
  if (!signedIn || (typeof navigator !== 'undefined' && navigator.onLine === false)) return
  try {
    if (!(await isOnlineBackupOn())) return
    if (!isAutoBackupDue(await getLastOnlineBackupAt(), now.getTime())) return
    await uploadOnlineBackup(now)
  } catch {
    // Offline, signed out on the server, or the server is paused.
  }
}
