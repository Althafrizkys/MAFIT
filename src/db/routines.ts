import { nextRotationIndex, normalizeIndex } from '../domain/schedule.ts'
import { WEEKDAY_COUNT } from '../domain/routineEdit.ts'
import { db } from './db.ts'
import type { Routine } from './types.ts'

/** Routines that are not deleted, oldest first. */
export async function listRoutines(): Promise<Routine[]> {
  const all = await db.routines.toArray()
  return all.filter((r) => r.deletedAt === null).sort((a, b) => a.createdAt - b.createdAt)
}

export async function getActiveRoutine(): Promise<Routine | undefined> {
  return (await listRoutines()).find((r) => r.isActive)
}

/** Creates an empty weekly routine. The first routine becomes the active one. */
export async function createRoutine(name: string, now: Date = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  const timestamp = now.getTime()
  await db.transaction('rw', db.routines, async () => {
    const hasActive = (await listRoutines()).some((r) => r.isActive)
    await db.routines.add({
      id,
      name,
      scheduleMode: 'weekly',
      isActive: !hasActive,
      days: [],
      weekdays: Array.from({ length: WEEKDAY_COUNT }, () => null),
      nextDayIndex: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      deletedAt: null,
    })
  })
  return id
}

/**
 * Applies `update` to the stored routine inside one transaction, so edits made in quick
 * succession are applied one after another on fresh data and never overwrite each other.
 */
export async function updateRoutine(
  id: string,
  update: (routine: Routine) => Routine,
  now: number = Date.now(),
): Promise<void> {
  await db.transaction('rw', db.routines, async () => {
    const routine = await db.routines.get(id)
    if (!routine || routine.deletedAt !== null) return
    await db.routines.put({ ...update(routine), id: routine.id, updatedAt: now })
  })
}

/** Makes one routine active and every other routine inactive. */
export async function setActiveRoutine(id: string, now: number = Date.now()): Promise<void> {
  await db.transaction('rw', db.routines, async () => {
    for (const routine of await listRoutines()) {
      const isActive = routine.id === id
      if (routine.isActive !== isActive) {
        await db.routines.update(routine.id, { isActive, updatedAt: now })
      }
    }
  })
}

/**
 * Soft delete: past workouts keep their copied names. Deleting the active routine makes the
 * oldest remaining routine active, so Training always shows a plan while one exists.
 */
export async function deleteRoutine(id: string, now: number = Date.now()): Promise<void> {
  await db.transaction('rw', db.routines, async () => {
    const routine = await db.routines.get(id)
    if (!routine || routine.deletedAt !== null) return
    await db.routines.update(id, { deletedAt: now, isActive: false, updatedAt: now })
    if (!routine.isActive) return
    const [next] = await listRoutines()
    if (next) await db.routines.update(next.id, { isActive: true, updatedAt: now })
  })
}

/** Rotation mode: skips past the current rest day to the next day. */
export async function markRestDayDone(id: string, now: number = Date.now()): Promise<void> {
  await updateRoutine(
    id,
    (routine) =>
      routine.scheduleMode === 'rotation'
        ? {
            ...routine,
            nextDayIndex: nextRotationIndex(
              normalizeIndex(routine.nextDayIndex, routine.days.length),
              routine.days.length,
            ),
          }
        : routine,
    now,
  )
}
