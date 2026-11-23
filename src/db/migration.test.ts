import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from './builtInExercises.ts'
import { db } from './db.ts'

// The phone already holds a version 2 database (Phase 1). Opening it with the current
// app (version 3) must keep every record and add the workout tables.
describe('upgrade from schema v2 to v3', () => {
  it('keeps existing data and adds the workout tables', async () => {
    await db.delete()
    db.close()

    const old = new Dexie('mafit')
    old.version(1).stores({ profile: 'id', bodyWeightLogs: 'id, &date', settings: 'key' })
    old.version(2).stores({
      foods: 'id, name',
      mealCategories: 'id, order',
      foodEntries: 'id, date, foodId, categoryId',
      nutritionTargets: 'id, &effectiveDate',
    })
    await old.open()
    await old.table('profile').put({ id: 'me', name: 'Mars' })
    await old.table('bodyWeightLogs').put({ id: 'w1', date: '2026-11-18', weightKg: 72 })
    await old.table('foods').put({ id: 'f1', name: 'Boiled egg', deletedAt: null })
    await old.table('mealCategories').put({ id: 'c1', name: 'Breakfast', order: 0, deletedAt: null })
    await old.table('foodEntries').put({ id: 'e1', date: '2026-11-20', foodId: 'f1', categoryId: 'c1' })
    await old.table('nutritionTargets').put({ id: 't1', effectiveDate: '2026-11-20', calorieTarget: 2654 })
    old.close()

    await db.open()
    expect(db.verno).toBe(3)
    expect((await db.profile.get('me'))?.name).toBe('Mars')
    expect(await db.bodyWeightLogs.count()).toBe(1)
    expect(await db.foods.count()).toBe(1)
    expect(await db.foodEntries.count()).toBe(1)
    expect(await db.nutritionTargets.count()).toBe(1)
    // Existing categories are kept and the defaults are not added on top of them.
    expect((await db.mealCategories.toArray()).map((c) => c.name)).toEqual(['Breakfast'])
    expect(await db.exercises.count()).toBe(BUILT_IN_EXERCISES.length)
    expect(await db.routines.count()).toBe(0)
    expect(await db.workoutSessions.count()).toBe(0)
  })
})
