import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { deleteWeight, getWeightLogForDate, listWeightLogs, logWeight, updateWeight } from './bodyWeight.ts'
import { db } from './db.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('body weight log', () => {
  it('lists logs newest date first', async () => {
    await logWeight({ date: '2026-11-20', weightKg: 72.4 })
    await logWeight({ date: '2026-11-22', weightKg: 72.0 })
    await logWeight({ date: '2026-11-21', weightKg: 72.1 })
    expect((await listWeightLogs()).map((l) => l.date)).toEqual(['2026-11-22', '2026-11-21', '2026-11-20'])
  })

  it('replaces the log of a date that already has one', async () => {
    const first = await logWeight({ date: '2026-11-20', weightKg: 72.4 }, new Date(1000))
    const second = await logWeight({ date: '2026-11-20', weightKg: 71.9 }, new Date(2000))
    expect(second).toBe(first)
    expect(await db.bodyWeightLogs.count()).toBe(1)
    expect(await getWeightLogForDate('2026-11-20')).toMatchObject({ weightKg: 71.9, createdAt: 1000, updatedAt: 2000 })
  })

  it('edits the weight but keeps the date', async () => {
    const id = await logWeight({ date: '2026-11-20', weightKg: 72.4 })
    await updateWeight(id, 72.8)
    expect(await db.bodyWeightLogs.get(id)).toMatchObject({ date: '2026-11-20', weightKg: 72.8 })
  })

  it('deletes a log but never the last one', async () => {
    const a = await logWeight({ date: '2026-11-20', weightKg: 72.4 })
    const b = await logWeight({ date: '2026-11-21', weightKg: 72.1 })
    expect(await deleteWeight(a)).toBe(true)
    expect(await deleteWeight(b)).toBe(false)
    expect((await listWeightLogs()).map((l) => l.id)).toEqual([b])
  })

  it('reports a log that no longer exists as not deleted', async () => {
    await logWeight({ date: '2026-11-20', weightKg: 72.4 })
    await logWeight({ date: '2026-11-21', weightKg: 72.1 })
    expect(await deleteWeight('missing')).toBe(false)
    expect(await db.bodyWeightLogs.count()).toBe(2)
  })
})
