import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION } from './backupFormat.ts'
import { BUILT_IN_EXERCISES } from './builtInExercises.ts'
import { db } from './db.ts'

// Phones may still hold an older database. Opening it with the current app must keep
// every record and add the newer tables.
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
    expect(db.verno).toBe(SCHEMA_VERSION)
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

describe('upgrade from schema v3 to v5', () => {
  it('keeps workout data and adds the newer tables', async () => {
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
    old.version(3).stores({
      exercises: 'id, name, &builtInKey',
      routines: 'id',
      workoutSessions: 'id, startedAt, status, *exerciseIds',
    })
    await old.open()
    await old.table('profile').put({ id: 'me', name: 'Mars' })
    await old.table('routines').put({ id: 'r1', name: 'PPL' })
    await old.table('workoutSessions').put({ id: 's1', startedAt: 1, status: 'finished', exerciseIds: [] })
    old.close()

    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    expect((await db.profile.get('me'))?.name).toBe('Mars')
    expect(await db.routines.count()).toBe(1)
    expect(await db.workoutSessions.count()).toBe(1)
    expect(await db.bodyMeasurements.count()).toBe(0)
    expect(await db.progressPhotos.count()).toBe(0)
    expect(await db.weightGoals.count()).toBe(0)
  })
})

describe('upgrade from schema v5 to v6', () => {
  it('keeps workouts and routines and adds empty duration and distance fields', async () => {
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
    old.version(3).stores({
      exercises: 'id, name, &builtInKey',
      routines: 'id',
      workoutSessions: 'id, startedAt, status, *exerciseIds',
    })
    old.version(4).stores({ bodyMeasurements: 'id, &date' })
    old.version(5).stores({ progressPhotos: 'id, date', weightGoals: 'id, &effectiveDate' })
    await old.open()
    const row = { id: 'row1', exerciseId: 'e1', targetSets: 3, targetReps: 8, targetWeightKg: 60, restSeconds: 90 }
    await old.table('routines').put({ id: 'r1', name: 'PPL', days: [{ id: 'd1', name: 'Push', isRest: false, exercises: [row] }] })
    const set = { id: 's1', weightKg: 60, reps: 8, done: true, isWarmup: false, rir: null, rpe: null, notes: '' }
    await old.table('workoutSessions').put({
      id: 'w1',
      startedAt: 1,
      status: 'finished',
      exerciseIds: ['e1'],
      exercises: [{ id: 'x1', exerciseId: 'e1', name: 'Bench', type: 'weighted', targetSets: 3, sets: [set] }],
    })
    old.close()

    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    const routine = await db.routines.get('r1')
    expect(routine?.days[0]?.exercises[0]).toEqual({ ...row, targetDurationSeconds: null, targetDistanceM: null, supersetId: null })
    const session = await db.workoutSessions.get('w1')
    expect(session?.exercises[0]).toMatchObject({ name: 'Bench', targetSets: 3, targetDurationSeconds: null, targetDistanceM: null })
    expect(session?.exercises[0]?.sets[0]).toEqual({ ...set, durationSeconds: null, distanceM: null, isDrop: false })
    expect(session?.exerciseIds).toEqual(['e1'])
  })
})

describe('upgrade from schema v6 to v7', () => {
  it('keeps every existing record unchanged and adds an empty template table', async () => {
    // Start from the current schema without the v7 table, which is exactly schema v6.
    await db.delete()
    db.close()
    const old = new Dexie('mafit')
    old.version(6).stores({
      profile: 'id',
      bodyWeightLogs: 'id, &date',
      settings: 'key',
      foods: 'id, name',
      mealCategories: 'id, order',
      foodEntries: 'id, date, foodId, categoryId',
      nutritionTargets: 'id, &effectiveDate',
      exercises: 'id, name, &builtInKey',
      routines: 'id',
      workoutSessions: 'id, startedAt, status, *exerciseIds',
      bodyMeasurements: 'id, &date',
      progressPhotos: 'id, date',
      weightGoals: 'id, &effectiveDate',
    })
    await old.open()
    const records: Record<string, Record<string, unknown>> = {
      profile: { id: 'me', name: 'Mars' },
      bodyWeightLogs: { id: 'w1', date: '2026-12-01', weightKg: 72 },
      settings: { key: 'language', value: 'id' },
      foods: { id: 'f1', name: 'Telur', deletedAt: null },
      mealCategories: { id: 'c1', name: 'Sarapan', order: 0, deletedAt: null },
      foodEntries: { id: 'e1', date: '2026-12-01', foodId: 'f1', categoryId: 'c1', servings: 2 },
      nutritionTargets: { id: 't1', effectiveDate: '2026-12-01', calorieTarget: 2100 },
      routines: { id: 'r1', name: 'PPL', days: [] },
      workoutSessions: { id: 's1', startedAt: 1, status: 'finished', exerciseIds: ['e1'], exercises: [] },
      bodyMeasurements: { id: 'b1', date: '2026-12-01', waistCm: 82 },
      progressPhotos: { id: 'p1', date: '2026-12-01', label: 'front' },
      weightGoals: { id: 'g1', effectiveDate: '2026-12-01', targetWeightKg: 68 },
    }
    for (const [table, record] of Object.entries(records)) await old.table(table).add(record)
    old.close()

    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    // Version 8 runs too: the profile gets an empty photo.
    records.profile = { ...records.profile, photo: null }
    for (const [table, record] of Object.entries(records)) {
      expect(await db.table(table).toArray(), table).toEqual([record])
    }
    expect(await db.exercises.count()).toBe(BUILT_IN_EXERCISES.length)
    expect(await db.mealTemplates.count()).toBe(0)
  })
})

describe('upgrade from schema v7 to v8', () => {
  it('adds empty drop set, superset and photo fields and keeps every value', async () => {
    await db.delete()
    db.close()
    const old = new Dexie('mafit')
    old.version(7).stores({
      profile: 'id',
      routines: 'id',
      workoutSessions: 'id, startedAt, status, *exerciseIds',
    })
    await old.open()
    const profile = { id: 'me', name: 'Mars', heightCm: 170 }
    const row = { id: 'row1', exerciseId: 'e1', targetSets: 3, targetDurationSeconds: null, targetDistanceM: null }
    const set = { id: 's1', weightKg: 60, reps: 8, done: true, isWarmup: true, durationSeconds: null, distanceM: null }
    const session = {
      id: 'w1',
      startedAt: 1,
      status: 'finished',
      exerciseIds: ['e1'],
      exercises: [{ id: 'x1', exerciseId: 'e1', name: 'Bench', type: 'weighted', sets: [set] }],
    }
    await old.table('profile').put(profile)
    await old.table('routines').put({ id: 'r1', name: 'PPL', days: [{ id: 'd1', isRest: false, exercises: [row] }] })
    await old.table('workoutSessions').put(session)
    old.close()

    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    expect(await db.profile.get('me')).toEqual({ ...profile, photo: null })
    expect(await db.routines.get('r1')).toEqual({
      id: 'r1',
      name: 'PPL',
      days: [{ id: 'd1', isRest: false, exercises: [{ ...row, supersetId: null }] }],
    })
    expect(await db.workoutSessions.get('w1')).toEqual({
      ...session,
      exercises: [{ ...session.exercises[0]!, supersetId: null, sets: [{ ...set, isDrop: false }] }],
    })
  })
})

describe('upgrade from schema v8 to v9', () => {
  it('gives every exercise an empty secondary muscle list and keeps every value', async () => {
    await db.delete()
    db.close()
    const old = new Dexie('mafit')
    old.version(8).stores({
      exercises: 'id, name, &builtInKey',
      workoutSessions: 'id, startedAt, status, *exerciseIds',
    })
    await old.open()
    const own = {
      id: 'e1',
      name: 'Sled push',
      muscleGroup: 'quads',
      equipment: 'other',
      type: 'weighted',
      builtInKey: null,
      createdAt: 1,
      updatedAt: 1,
      deletedAt: 5,
    }
    const session = { id: 'w1', startedAt: 1, status: 'finished', exerciseIds: ['e1'], exercises: [] }
    await old.table('exercises').put(own)
    await old.table('workoutSessions').put(session)
    old.close()

    await db.open()
    expect(db.verno).toBe(SCHEMA_VERSION)
    expect(await db.exercises.get('e1')).toEqual({ ...own, secondaryMuscles: [] })
    expect(await db.workoutSessions.get('w1')).toEqual(session)
    const builtIns = await db.exercises.where('builtInKey').notEqual('').toArray()
    expect(builtIns.length).toBe(BUILT_IN_EXERCISES.length)
    expect(builtIns.every((e) => Array.isArray(e.secondaryMuscles))).toBe(true)
  })
})
