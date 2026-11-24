import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  deleteMeasurement,
  latestValues,
  listMeasurements,
  logMeasurement,
  updateMeasurement,
} from './bodyMeasurements.ts'
import type { MeasurementValues } from './bodyMeasurements.ts'
import { db } from './db.ts'

const EMPTY: MeasurementValues = { bodyFatPercent: null, waistCm: null, chestCm: null, armCm: null, thighCm: null }

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('body measurements', () => {
  it('keeps one record per date and lists newest first', async () => {
    const a = await logMeasurement('2026-11-01', { ...EMPTY, waistCm: 84 }, new Date(1000))
    await logMeasurement('2026-11-20', { ...EMPTY, bodyFatPercent: 18 })
    const again = await logMeasurement('2026-11-01', { ...EMPTY, waistCm: 83.5 }, new Date(2000))
    expect(again).toBe(a)
    const list = await listMeasurements()
    expect(list.map((m) => m.date)).toEqual(['2026-11-20', '2026-11-01'])
    expect(list[1]).toMatchObject({ waistCm: 83.5, createdAt: 1000, updatedAt: 2000 })
  })

  it('edits values, keeps the date, and deletes', async () => {
    const id = await logMeasurement('2026-11-01', { ...EMPTY, waistCm: 84 })
    await updateMeasurement(id, { ...EMPTY, waistCm: 83, armCm: 35 })
    expect(await db.bodyMeasurements.get(id)).toMatchObject({ date: '2026-11-01', waistCm: 83, armCm: 35 })
    await deleteMeasurement(id)
    expect(await db.bodyMeasurements.count()).toBe(0)
  })
})

describe('latestValues', () => {
  it('takes each field from the newest record that has it', () => {
    const base = { id: 'x', createdAt: 0, updatedAt: 0 }
    expect(
      latestValues([
        { ...base, ...EMPTY, date: '2026-11-20', bodyFatPercent: 18 },
        { ...base, ...EMPTY, date: '2026-11-01', bodyFatPercent: 19, waistCm: 84 },
      ]),
    ).toEqual({
      bodyFatPercent: { value: 18, date: '2026-11-20' },
      waistCm: { value: 84, date: '2026-11-01' },
    })
  })
})
