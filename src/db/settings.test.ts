import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import {
  getBackupReminderDays,
  getDefaultRestSeconds,
  getUnits,
  setBackupReminderDays,
  setDefaultRestSeconds,
  setHeightUnit,
  setSetting,
  setWeightUnit,
} from './settings.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('unit preferences', () => {
  it('default to kg and cm, also for unknown values', async () => {
    expect(await getUnits()).toEqual({ weight: 'kg', height: 'cm' })
    await setSetting('weightUnit', 'stone')
    expect(await getUnits()).toEqual({ weight: 'kg', height: 'cm' })
  })

  it('are saved', async () => {
    await setWeightUnit('lb')
    await setHeightUnit('ftin')
    expect(await getUnits()).toEqual({ weight: 'lb', height: 'ftin' })
  })
})

describe('default rest and backup reminder (PRD 13.34)', () => {
  it('default to 90 seconds and 7 days, also for unknown values', async () => {
    expect(await getDefaultRestSeconds()).toBe(90)
    expect(await getBackupReminderDays()).toBe(7)
    await setSetting('defaultRestSeconds', '45')
    await setSetting('backupReminderDays', '5')
    expect(await getDefaultRestSeconds()).toBe(90)
    expect(await getBackupReminderDays()).toBe(7)
  })

  it('keep the chosen values, and the reminder can be turned off', async () => {
    await setDefaultRestSeconds(120)
    await setBackupReminderDays(14)
    expect(await getDefaultRestSeconds()).toBe(120)
    expect(await getBackupReminderDays()).toBe(14)
    await setBackupReminderDays(null)
    expect(await getBackupReminderDays()).toBeNull()
  })
})
