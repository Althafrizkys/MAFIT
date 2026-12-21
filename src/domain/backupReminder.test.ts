import { describe, expect, it } from 'vitest'
import { backupReminder, REMINDER_DAYS } from './backupReminder.ts'

const DAY = 86_400_000
const NOW = Date.UTC(2026, 10, 29, 12)

describe('backupReminder', () => {
  it('is quiet within 7 days of the last export', () => {
    expect(backupReminder({ lastExportAt: NOW - 6.9 * DAY, profileCreatedAt: 0, now: NOW })).toEqual({ due: false })
  })

  it('is due 7 days after the last export, with the number of days', () => {
    expect(backupReminder({ lastExportAt: NOW - REMINDER_DAYS * DAY, profileCreatedAt: 0, now: NOW })).toEqual({
      due: true,
      neverExported: false,
      daysSince: 7,
    })
    expect(backupReminder({ lastExportAt: NOW - 30.5 * DAY, profileCreatedAt: 0, now: NOW })).toMatchObject({ daysSince: 30 })
  })

  it('without an export, counts from the profile creation', () => {
    expect(backupReminder({ lastExportAt: null, profileCreatedAt: NOW - 2 * DAY, now: NOW })).toEqual({ due: false })
    expect(backupReminder({ lastExportAt: null, profileCreatedAt: NOW - 8 * DAY, now: NOW })).toEqual({
      due: true,
      neverExported: true,
      daysSince: 8,
    })
  })
})

describe('backupReminder with a chosen interval (PRD 13.34)', () => {
  const DAY_MS = 86_400_000
  const now = 100 * DAY_MS
  it('uses the chosen number of days, or never reminds when it is off', () => {
    const fourDaysAgo = { lastExportAt: now - 4 * DAY_MS, profileCreatedAt: 0, now }
    expect(backupReminder({ ...fourDaysAgo, reminderDays: 3 })).toMatchObject({ due: true, daysSince: 4 })
    expect(backupReminder({ ...fourDaysAgo, reminderDays: 7 })).toEqual({ due: false })
    expect(backupReminder({ ...fourDaysAgo, lastExportAt: null, reminderDays: null })).toEqual({ due: false })
  })
})
