import { describe, expect, it } from 'vitest'
import {
  AUTO_BACKUP_HOURS,
  KEEP_BACKUPS,
  backupFileName,
  isAutoBackupDue,
  namesToPrune,
  timeOfBackupFile,
  withoutProgressPhotos,
} from './onlineBackup.ts'
import type { Backup } from '../db/backupFormat.ts'

describe('online backup', () => {
  it('names files by time, and reads the time back', () => {
    const at = new Date('2026-12-21T08:30:05.123Z')
    expect(backupFileName(at)).toBe('2026-12-21T08-30-05-123Z.json')
    expect(timeOfBackupFile(backupFileName(at))).toBe(at.getTime())
    expect(timeOfBackupFile('other.json')).toBeNaN()
  })

  it('keeps only the newest backups', () => {
    const names = ['2026-12-01', '2026-12-05', '2026-12-03', '2026-12-04', '2026-12-02', '2026-12-06', '2026-11-30'].map(
      (day) => backupFileName(new Date(`${day}T10:00:00Z`)),
    )
    expect(KEEP_BACKUPS).toBe(5)
    expect(namesToPrune(names)).toEqual([backupFileName(new Date('2026-12-01T10:00:00Z')), backupFileName(new Date('2026-11-30T10:00:00Z'))])
    expect(namesToPrune(names.slice(0, 3))).toEqual([])
  })

  it('backs up automatically at most once a day', () => {
    const now = Date.parse('2026-12-21T08:00:00Z')
    expect(isAutoBackupDue(null, now)).toBe(true)
    expect(isAutoBackupDue(now - (AUTO_BACKUP_HOURS * 3_600_000 - 1), now)).toBe(false)
    expect(isAutoBackupDue(now - AUTO_BACKUP_HOURS * 3_600_000, now)).toBe(true)
  })

  it('leaves out progress photos and nothing else', () => {
    const backup = { app: 'MAFIT', data: { progressPhotos: [{ id: 'p' }], profile: [{ id: 'me' }] } } as unknown as Backup
    const online = withoutProgressPhotos(backup)
    expect(online.data.progressPhotos).toEqual([])
    expect(online.data.profile).toEqual([{ id: 'me' }])
    expect(backup.data.progressPhotos).toHaveLength(1)
  })
})
