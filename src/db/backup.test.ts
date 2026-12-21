import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { addDay, addExerciseRow } from '../domain/routineEdit.ts'
import { addSet, toggleSetDone, updateSet } from '../domain/sessionEdit.ts'
import { createBackup, deleteAllData, getLastExportAt, markExported, restoreBackup } from './backup.ts'
import { parseBackup, SCHEMA_VERSION, TABLE_NAMES } from './backupFormat.ts'
import type { Backup } from './backupFormat.ts'
import { db } from './db.ts'
import { createExercise, setExerciseHidden } from './exercises.ts'
import { addEntry } from './foodEntries.ts'
import { createFood, deleteFood } from './foods.ts'
import { createCategory } from './mealCategories.ts'
import { createTemplate } from './mealTemplates.ts'
import { saveTarget } from './nutritionTargets.ts'
import { logMeasurement } from './bodyMeasurements.ts'
import { saveOnboarding } from './onboarding.ts'
import { createRoutine, updateRoutine } from './routines.ts'
import { setProfilePhoto } from './profile.ts'
import { finishSession, startSession, toSessionExercise, updateSession } from './sessions.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

/** Fills every table through the app's own functions, like real use would. */
async function fillDatabase() {
  await saveOnboarding({
    name: 'Mars',
    sex: 'male',
    dateOfBirth: '2000-01-01',
    heightCm: 175,
    activityLevel: 'moderatelyActive',
    fitnessGoal: 'cutting',
    weightKg: 72.4,
  })
  await saveTarget({ goal: 'cutting', calorieTarget: 2100, proteinGrams: 145, fatGrams: 58 }, '2026-11-20')
  await logMeasurement('2026-11-20', { bodyFatPercent: 18.5, waistCm: 82, chestCm: null, armCm: 35.5, thighCm: null })
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x01, 0x02, 0xff, 0xd9])
  await db.progressPhotos.add({
    id: 'photo1',
    date: '2026-11-20',
    label: 'front',
    image: bytes.buffer.slice(0),
    thumbnail: bytes.buffer.slice(0, 4),
    width: 1200,
    height: 1600,
    createdAt: 1,
  })
  await setProfilePhoto(bytes.buffer.slice(0, 3))
  await db.weightGoals.add({ id: 'goal1', effectiveDate: '2026-11-20', targetWeightKg: 68, startWeightKg: 72.4, createdAt: 1 })

  const foodId = await createFood({
    name: 'Telur rebus',
    servingSize: 1,
    servingUnit: 'butir',
    calories: 77,
    protein: 6.3,
    carbs: 0.6,
    fat: 5.3,
  })
  const categoryId = await createCategory({ name: 'Pre Workout', time: '16:30' })
  await addEntry({ date: '2026-11-21', categoryId, food: (await db.foods.get(foodId))!, servings: 1.5 })
  await createTemplate('Sarapan biasa', await db.foodEntries.toArray())
  await deleteFood(foodId)

  const bench = (await db.exercises.where('builtInKey').equals('bench-press').first())!
  await setExerciseHidden((await db.exercises.where('builtInKey').equals('dumbbell-fly').first())!.id, true)
  const ownId = await createExercise({
    name: 'Sled push',
    muscleGroup: 'quads',
    equipment: 'other',
    type: 'weighted',
    secondaryMuscles: ['glutes', 'calves'],
  })

  const routineId = await createRoutine('PPL')
  await updateRoutine(routineId, (r) =>
    addExerciseRow(addDay(r, { id: 'push', name: 'Push', isRest: false, exercises: [] }), 'push', {
      id: 'row1',
      exerciseId: bench.id,
      targetSets: 3,
      targetReps: 8,
      targetWeightKg: 60,
      restSeconds: 120,
      targetDurationSeconds: null,
      targetDistanceM: null,
      supersetId: null,
    }),
  )
  const routine = (await db.routines.get(routineId))!

  const finishedId = await startSession({ title: 'Push', routine, day: routine.days[0]! })
  await updateSession(finishedId, (s) => {
    const exerciseId = s.exercises[0]!.id
    let next = updateSet(s, exerciseId, s.exercises[0]!.sets[0]!.id, { weightKg: 60, reps: 8, rpe: 8 })
    next = toggleSetDone(next, exerciseId, next.exercises[0]!.sets[0]!.id, Date.now())
    return addSet(next, exerciseId, 'extra-set')
  })
  await finishSession(finishedId)

  const own = (await db.exercises.get(ownId))!
  const activeId = await startSession({ title: 'Empty workout' })
  await updateSession(activeId, (s) => ({ ...s, exercises: [toSessionExercise(own)] }))
}

/** All records of all tables (each table in primary-key order). */
async function snapshot() {
  return (await createBackup()).data
}

describe('backup tables', () => {
  it('covers every table of the current schema', async () => {
    expect(db.verno).toBe(SCHEMA_VERSION)
    expect(db.tables.map((t) => t.name).sort()).toEqual([...TABLE_NAMES].sort())
  })
})

describe('export and import', () => {
  it('restores exactly what was exported (round trip through the file text)', async () => {
    await fillDatabase()
    const before = await snapshot()
    const text = JSON.stringify(await createBackup())

    // Change things after the export: these changes must disappear on import.
    // A fixed past date: onboarding already logged a weight for today (unique date index).
    await db.bodyWeightLogs.add({ id: 'later', date: '2020-01-01', weightKg: 71, createdAt: 1, updatedAt: 1 })
    await db.workoutSessions.clear()

    const parsed = parseBackup(text)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    await restoreBackup(parsed.backup)

    expect(await snapshot()).toEqual({
      ...before,
      // The only addition: "last backup" becomes the backup's own time.
      settings: expect.arrayContaining(before.settings),
    })
    expect(await db.bodyWeightLogs.get('later')).toBeUndefined()
    expect(await getLastExportAt()).toBe(Date.parse(parsed.backup.exportedAt))
    // Photo bytes come back exactly, as bytes again (not base64 text).
    const photo = await db.progressPhotos.get('photo1')
    expect(photo?.image).toBeInstanceOf(ArrayBuffer)
    expect([...new Uint8Array((await db.profile.get('me'))!.photo!)]).toEqual([0xff, 0xd8, 0xff])
    expect([...new Uint8Array(photo!.image)]).toEqual([0xff, 0xd8, 0xff, 0x00, 0x01, 0x02, 0xff, 0xd9])
  })

  it('an online backup restores everything but keeps the progress photos on the device', async () => {
    await fillDatabase()
    const backup = await createBackup()
    const online: Backup = { ...backup, data: { ...backup.data, progressPhotos: [] } }
    await db.workoutSessions.clear()
    await restoreBackup(online, { keepProgressPhotos: true })
    expect(await db.progressPhotos.get('photo1')).toBeDefined()
    expect(await db.workoutSessions.count()).toBe(backup.data.workoutSessions.length)
  })

  it('keeps the current data when the restore fails half way', async () => {
    await fillDatabase()
    const before = await snapshot()
    const backup = await createBackup()
    // Skips parseBackup on purpose: a duplicate date breaks the unique index mid-restore.
    const broken: Backup = {
      ...backup,
      data: {
        ...backup.data,
        bodyWeightLogs: [
          { id: 'a', date: '2026-11-01', weightKg: 70, createdAt: 1, updatedAt: 1 },
          { id: 'b', date: '2026-11-01', weightKg: 71, createdAt: 1, updatedAt: 1 },
        ],
      },
    }
    await expect(restoreBackup(broken)).rejects.toThrow()
    expect(await snapshot()).toEqual(before)
  })
})

describe('deleteAllData', () => {
  it('empties every table', async () => {
    await fillDatabase()
    await deleteAllData()
    for (const table of db.tables) expect(await table.count()).toBe(0)
  })
})

describe('last export time', () => {
  it('is null until something was exported', async () => {
    expect(await getLastExportAt()).toBeNull()
    await markExported(new Date(1_763_900_000_000))
    expect(await getLastExportAt()).toBe(1_763_900_000_000)
  })
})
