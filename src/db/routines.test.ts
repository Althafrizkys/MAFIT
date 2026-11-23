import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { addDay } from '../domain/routineEdit.ts'
import { db } from './db.ts'
import {
  createRoutine,
  deleteRoutine,
  getActiveRoutine,
  listRoutines,
  markRestDayDone,
  setActiveRoutine,
  updateRoutine,
} from './routines.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('routines', () => {
  it('the first routine becomes active, later ones do not', async () => {
    const first = await createRoutine('PPL', new Date(1))
    const second = await createRoutine('Upper/Lower', new Date(2))
    expect((await getActiveRoutine())?.id).toBe(first)
    expect((await listRoutines()).map((r) => r.id)).toEqual([first, second])
    const created = await db.routines.get(second)
    expect(created).toMatchObject({ scheduleMode: 'weekly', isActive: false, days: [], nextDayIndex: 0 })
    expect(created?.weekdays).toEqual([null, null, null, null, null, null, null])
  })

  it('only one routine is active', async () => {
    const a = await createRoutine('A')
    const b = await createRoutine('B')
    await setActiveRoutine(b)
    expect((await listRoutines()).filter((r) => r.isActive).map((r) => r.id)).toEqual([b])
    await setActiveRoutine(a)
    expect((await getActiveRoutine())?.id).toBe(a)
  })

  it('quick successive edits all land', async () => {
    const id = await createRoutine('A')
    await Promise.all([
      updateRoutine(id, (r) => addDay(r, { id: 'd1', name: 'Push', isRest: false, exercises: [] })),
      updateRoutine(id, (r) => addDay(r, { id: 'd2', name: 'Pull', isRest: false, exercises: [] })),
      updateRoutine(id, (r) => ({ ...r, name: 'PPL' })),
    ])
    const routine = await db.routines.get(id)
    expect(routine?.days.map((d) => d.id)).toEqual(['d1', 'd2'])
    expect(routine?.name).toBe('PPL')
  })

  it('deleting hides it and clears active', async () => {
    const id = await createRoutine('A')
    await deleteRoutine(id)
    expect(await listRoutines()).toEqual([])
    expect(await getActiveRoutine()).toBeUndefined()
    await updateRoutine(id, (r) => ({ ...r, name: 'ignored' }))
    expect((await db.routines.get(id))?.name).toBe('A')
  })

  it('deleting the active routine activates the oldest remaining one', async () => {
    const a = await createRoutine('A', new Date(1))
    const b = await createRoutine('B', new Date(2))
    const c = await createRoutine('C', new Date(3))
    await setActiveRoutine(c)
    await deleteRoutine(c)
    expect((await getActiveRoutine())?.id).toBe(a)
    await deleteRoutine(b) // not active: nothing else changes
    expect((await getActiveRoutine())?.id).toBe(a)
  })

  it('rest done moves a rotation to the next day, wrapping', async () => {
    const id = await createRoutine('A')
    await updateRoutine(id, (r) => ({
      ...r,
      scheduleMode: 'rotation',
      days: [
        { id: 'push', name: 'Push', isRest: false, exercises: [] },
        { id: 'rest', name: 'Rest', isRest: true, exercises: [] },
      ],
      nextDayIndex: 1,
    }))
    await markRestDayDone(id)
    expect((await db.routines.get(id))?.nextDayIndex).toBe(0)
  })
})
