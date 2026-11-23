import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db.ts'
import { getUnits, setHeightUnit, setSetting, setWeightUnit } from './settings.ts'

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
