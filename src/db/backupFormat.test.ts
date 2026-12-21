import { describe, expect, it } from 'vitest'
import { backupFileName, FORMAT_VERSION, parseBackup, SCHEMA_VERSION, summarizeBackup } from './backupFormat.ts'
import type { BackupProblem } from './backupFormat.ts'

const T = 1_763_900_000_000

function session(id: string, status: 'active' | 'finished') {
  return {
    id,
    routineId: null,
    dayId: null,
    title: 'Workout',
    routineName: null,
    date: '2026-11-22',
    startedAt: T,
    endedAt: status === 'finished' ? T + 3_600_000 : null,
    status,
    exerciseIds: ['x1'],
    exercises: [
      {
        id: 'se1',
        exerciseId: 'x1',
        name: 'Bench Press',
        type: 'weighted',
        restSeconds: 90,
        targetSets: null,
        targetReps: null,
        targetWeightKg: null,
        sets: [
          { id: 's1', weightKg: 60, reps: 8, done: true, isWarmup: false, rir: null, rpe: null, notes: '' },
        ],
      },
    ],
    restTimer: status === 'active' ? { status: 'paused', remainingMs: 30_000, durationMs: 90_000 } : null,
    createdAt: T,
    updatedAt: T,
  }
}

/** A small but complete schema v3 backup. */
function validBackup() {
  return {
    app: 'mafit',
    formatVersion: 1,
    schemaVersion: 3,
    exportedAt: '2026-11-23T10:00:00.000Z',
    data: {
      profile: [
        {
          id: 'me',
          name: 'Mars',
          sex: 'male',
          dateOfBirth: '2000-01-01',
          heightCm: 175,
          activityLevel: 'moderatelyActive',
          fitnessGoal: 'cutting',
          createdAt: T,
          updatedAt: T,
        },
      ],
      bodyWeightLogs: [
        { id: 'w1', date: '2026-11-20', weightKg: 72.4, createdAt: T, updatedAt: T },
        { id: 'w2', date: '2026-11-21', weightKg: 72.1, createdAt: T, updatedAt: T },
      ],
      settings: [{ key: 'weightUnit', value: 'kg' }],
      foods: [
        {
          id: 'f1',
          name: 'Telur rebus',
          servingSize: 1,
          servingUnit: 'butir',
          calories: 77,
          protein: 6.3,
          carbs: 0.6,
          fat: 5.3,
          createdAt: T,
          updatedAt: T,
          deletedAt: null,
        },
      ],
      mealCategories: [
        { id: 'c1', name: 'Breakfast', order: 0, time: '07:00', createdAt: T, updatedAt: T, deletedAt: null },
      ],
      foodEntries: [
        {
          id: 'e1',
          date: '2026-11-21',
          categoryId: 'c1',
          foodId: 'f1',
          servings: 2,
          snapshot: {
            foodName: 'Telur rebus',
            servingSize: 1,
            servingUnit: 'butir',
            calories: 77,
            protein: 6.3,
            carbs: 0.6,
            fat: 5.3,
          },
          createdAt: T,
          updatedAt: T,
        },
      ],
      nutritionTargets: [
        {
          id: 't1',
          effectiveDate: '2026-11-20',
          goal: 'cutting',
          calorieTarget: 2100,
          proteinGrams: 145,
          fatGrams: 58,
          createdAt: T,
        },
      ],
      exercises: [
        {
          id: 'x1',
          name: 'Bench Press',
          muscleGroup: 'chest',
          equipment: 'barbell',
          type: 'weighted',
          builtInKey: 'bench-press' as string | null,
          createdAt: T,
          updatedAt: T,
          deletedAt: null,
        },
      ],
      routines: [
        {
          id: 'r1',
          name: 'PPL',
          scheduleMode: 'weekly',
          isActive: true,
          days: [
            {
              id: 'd1',
              name: 'Push',
              isRest: false,
              exercises: [
                { id: 're1', exerciseId: 'x1', targetSets: 3, targetReps: 8, targetWeightKg: 60, restSeconds: 120 },
              ],
            },
          ],
          weekdays: ['d1', null, null, null, null, null, null],
          nextDayIndex: 0,
          createdAt: T,
          updatedAt: T,
          deletedAt: null,
        },
      ],
      workoutSessions: [session('ws1', 'finished'), session('ws2', 'active')],
    },
  }
}

type Fixture = ReturnType<typeof validBackup>

function problemOf(value: unknown): BackupProblem | null {
  const result = parseBackup(typeof value === 'string' ? value : JSON.stringify(value))
  return result.ok ? null : result.problem
}

function withData(change: (data: Fixture['data']) => void): Fixture {
  const backup = validBackup()
  change(backup.data)
  return backup
}

describe('parseBackup', () => {
  it('accepts a complete backup', () => {
    const result = parseBackup(JSON.stringify(validBackup()))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.backup.data.foods[0]!.name).toBe('Telur rebus')
  })

  it('rejects text that is not JSON', () => {
    expect(problemOf('not json {')).toEqual({ kind: 'notJson' })
  })

  it('rejects JSON that is not a MAFIT backup', () => {
    expect(problemOf({ hello: 'world' })).toEqual({ kind: 'notBackup' })
    expect(problemOf([1, 2, 3])).toEqual({ kind: 'notBackup' })
  })

  it('rejects a backup from a newer app version', () => {
    expect(problemOf({ ...validBackup(), schemaVersion: SCHEMA_VERSION + 1 })).toEqual({ kind: 'newerVersion' })
    expect(problemOf({ ...validBackup(), formatVersion: FORMAT_VERSION + 1 })).toEqual({ kind: 'newerVersion' })
  })

  it('treats tables added after an older backup was made as empty', () => {
    const { profile, bodyWeightLogs, settings } = validBackup().data
    const v1 = { ...validBackup(), schemaVersion: 1, data: { profile, bodyWeightLogs, settings } }
    const result = parseBackup(JSON.stringify(v1))
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.backup.data.foods).toEqual([])
      expect(result.backup.data.workoutSessions).toEqual([])
      expect(result.backup.data.bodyWeightLogs).toHaveLength(2)
    }
  })

  it('rejects a backup missing a table its version should have', () => {
    expect(problemOf(withData((d) => delete (d as Partial<Fixture['data']>).routines))).toEqual({
      kind: 'invalid',
      detail: 'routines',
    })
  })

  it('names the wrong field, also inside nested lists', () => {
    expect(problemOf(withData((d) => ((d.foods[0] as Record<string, unknown>).calories = '77')))).toEqual({
      kind: 'invalid',
      detail: 'foods[0].calories',
    })
    expect(
      problemOf(withData((d) => ((d.workoutSessions[0]!.exercises[0]!.sets[0] as Record<string, unknown>).reps = 'eight'))),
    ).toEqual({ kind: 'invalid', detail: 'workoutSessions[0].exercises[0].sets[0].reps' })
    expect(problemOf(withData((d) => (d.bodyWeightLogs[0]!.date = '2026-02-30')))).toEqual({
      kind: 'invalid',
      detail: 'bodyWeightLogs[0].date',
    })
  })

  it('rejects numbers that were lost in the file (NaN is written as null)', () => {
    const text = JSON.stringify(withData((d) => (d.bodyWeightLogs[0]!.weightKg = Number.NaN)))
    expect(problemOf(text)).toEqual({ kind: 'invalid', detail: 'bodyWeightLogs[0].weightKg' })
  })

  it('rejects duplicate ids and duplicate unique values', () => {
    expect(problemOf(withData((d) => (d.foods = [d.foods[0]!, { ...d.foods[0]! }])))).toEqual({
      kind: 'invalid',
      detail: 'foods: duplicate id "f1"',
    })
    expect(problemOf(withData((d) => (d.bodyWeightLogs[1]!.date = '2026-11-20')))).toEqual({
      kind: 'invalid',
      detail: 'bodyWeightLogs: duplicate date "2026-11-20"',
    })
  })

  it('allows many custom exercises without a built-in key', () => {
    const backup = withData((d) => {
      const custom = { ...d.exercises[0]!, builtInKey: null }
      d.exercises = [{ ...custom, id: 'c1' }, { ...custom, id: 'c2' }]
    })
    expect(problemOf(backup)).toBeNull()
  })

  it('needs exactly one profile and at most one active workout', () => {
    expect(problemOf(withData((d) => (d.profile = [])))).toEqual({ kind: 'invalid', detail: 'profile' })
    expect(
      problemOf(withData((d) => d.workoutSessions.push(session('ws3', 'active')))),
    ).toEqual({ kind: 'invalid', detail: 'workoutSessions: more than one active workout' })
  })

  it('checks the rest timer shape', () => {
    const backup = withData((d) => {
      d.workoutSessions[1]!.restTimer = { status: 'running', remainingMs: 1, durationMs: 90_000 }
    })
    expect(problemOf(backup)).toEqual({ kind: 'invalid', detail: 'workoutSessions[1].restTimer' })
  })
})

describe('schema v4 (body measurements)', () => {
  it('reads measurements and gives older backups an empty table', () => {
    const v3 = parseBackup(JSON.stringify(validBackup()))
    expect(v3.ok && v3.backup.data.bodyMeasurements).toEqual([])

    const measurement = {
      id: 'm1',
      date: '2026-11-20',
      bodyFatPercent: 18.5,
      waistCm: 82,
      chestCm: null,
      armCm: null,
      thighCm: null,
      createdAt: T,
      updatedAt: T,
    }
    const v4 = { ...validBackup(), schemaVersion: 4, data: { ...validBackup().data, bodyMeasurements: [measurement] } }
    const result = parseBackup(JSON.stringify(v4))
    expect(result.ok && result.backup.data.bodyMeasurements).toEqual([measurement])

    const broken = { ...v4, data: { ...v4.data, bodyMeasurements: [{ ...measurement, waistCm: '82' }] } }
    expect(parseBackup(JSON.stringify(broken))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'bodyMeasurements[0].waistCm' },
    })
  })
})

describe('format v2 / schema v5 (photos and weight goals)', () => {
  const photo = {
    id: 'p1',
    date: '2026-11-20',
    label: 'front',
    image: 'aGVsbG8=',
    thumbnail: 'aGk=',
    width: 1200,
    height: 1600,
    createdAt: T,
  }
  const goal = { id: 'g1', effectiveDate: '2026-11-20', targetWeightKg: 68, startWeightKg: 72.4, createdAt: T }
  const v5 = () => ({
    ...validBackup(),
    formatVersion: 2,
    schemaVersion: 5,
    data: { ...validBackup().data, bodyMeasurements: [], progressPhotos: [photo], weightGoals: [goal] },
  })

  it('reads photos and goals', () => {
    const result = parseBackup(JSON.stringify(v5()))
    expect(result.ok && result.backup.data.progressPhotos).toEqual([photo])
    expect(result.ok && result.backup.data.weightGoals).toEqual([goal])
    expect(result.ok && summarizeBackup(result.backup).photos).toBe(1)
  })

  it('rejects photo bytes that are not base64 and duplicate goal dates', () => {
    const bad = v5()
    bad.data.progressPhotos = [{ ...photo, image: 'not base64!' }]
    expect(parseBackup(JSON.stringify(bad))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'progressPhotos[0].image' },
    })
    const twice = v5()
    twice.data.weightGoals = [goal, { ...goal, id: 'g2' }]
    expect(parseBackup(JSON.stringify(twice))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'weightGoals: duplicate effectiveDate "2026-11-20"' },
    })
  })
})

describe('summarizeBackup', () => {
  it('counts finished workouts, food entries and weight logs', () => {
    const result = parseBackup(JSON.stringify(validBackup()))
    if (!result.ok) throw new Error('fixture should be valid')
    expect(summarizeBackup(result.backup)).toEqual({
      exportedAt: Date.parse('2026-11-23T10:00:00.000Z'),
      workouts: 1,
      foodEntries: 1,
      weightLogs: 2,
      photos: 0,
    })
  })
})

describe('backupFileName', () => {
  it('uses the local date', () => {
    expect(backupFileName(new Date(2026, 10, 23, 23, 30))).toBe('mafit-backup-2026-11-23.json')
  })
})

describe('schema v6 fields (timed and cardio)', () => {
  it('fills duration and distance with null in a backup from before schema v6', () => {
    const result = parseBackup(JSON.stringify(validBackup()))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const exercise = result.backup.data.workoutSessions[0]!.exercises[0]!
    expect(exercise).toMatchObject({ targetDurationSeconds: null, targetDistanceM: null })
    expect(exercise.sets[0]).toMatchObject({ weightKg: 60, reps: 8, durationSeconds: null, distanceM: null })
  })

  it('requires the fields in a schema v6 backup', () => {
    expect(problemOf({ ...validBackup(), schemaVersion: 6 })).toMatchObject({ kind: 'invalid' })
  })

  it('accepts a cardio set in a schema v6 backup', () => {
    const backup = validBackup()
    const finished = session('s9', 'finished')
    const cardio = { ...finished, exercises: finished.exercises.map((e) => ({
      ...e,
      type: 'cardio',
      targetDurationSeconds: 1800,
      targetDistanceM: 5000,
      sets: e.sets.map((s) => ({ ...s, weightKg: null, reps: null, durationSeconds: 1800, distanceM: 5000 })),
    })) }
    const result = parseBackup(
      JSON.stringify({
        ...backup,
        schemaVersion: 6,
        data: {
          ...backup.data,
          routines: [],
          workoutSessions: [cardio],
          bodyMeasurements: [],
          progressPhotos: [],
          weightGoals: [],
        },
      }),
    )
    expect(result).toMatchObject({ ok: true })
  })
})

describe('schema v7 (meal templates)', () => {
  const snapshot = { foodName: 'Telur', servingSize: 1, servingUnit: 'butir', calories: 77, protein: 6.3, carbs: 0.6, fat: 5.3 }
  const template = {
    id: 'm1',
    name: 'Sarapan biasa',
    items: [{ id: 'i1', foodId: 'f1', servings: 2, snapshot }],
    createdAt: T,
    updatedAt: T,
  }
  const v7 = (mealTemplates: unknown) => {
    // An old backup read by the app has every table in its current shape.
    const old = parseBackup(JSON.stringify(validBackup()))
    if (!old.ok) throw new Error('fixture should be valid')
    return JSON.stringify({ ...old.backup, schemaVersion: 7, data: { ...old.backup.data, mealTemplates } })
  }

  it('reads an older backup with no templates', () => {
    const result = parseBackup(JSON.stringify(validBackup()))
    expect(result.ok && result.backup.data.mealTemplates).toEqual([])
  })

  it('reads templates and names the field that is wrong', () => {
    const result = parseBackup(v7([template]))
    expect(result.ok && result.backup.data.mealTemplates).toEqual([template])
    expect(parseBackup(v7([{ ...template, items: [{ ...template.items[0], servings: '2' }] }]))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'mealTemplates[0].items[0].servings' },
    })
    expect(parseBackup(v7(undefined))).toMatchObject({ ok: false, problem: { kind: 'invalid' } })
  })
})

describe('schema v9 (secondary muscles)', () => {
  const v9 = (change: (exercise: Record<string, unknown>) => void) => {
    const old = parseBackup(JSON.stringify(validBackup()))
    if (!old.ok) throw new Error('fixture should be valid')
    const exercise: Record<string, unknown> = { ...old.backup.data.exercises[0]!, builtInKey: null }
    change(exercise)
    return JSON.stringify({ ...old.backup, schemaVersion: 9, data: { ...old.backup.data, exercises: [exercise] } })
  }

  it('gives exercises in an older backup an empty list', () => {
    const result = parseBackup(JSON.stringify(validBackup()))
    expect(result.ok && result.backup.data.exercises.map((e) => e.secondaryMuscles)).toEqual([[]])
  })

  it('reads the list and rejects one that is missing or names no place on the body', () => {
    const result = parseBackup(v9((e) => (e.secondaryMuscles = ['triceps', 'shoulders'])))
    expect(result.ok && result.backup.data.exercises[0]!.secondaryMuscles).toEqual(['triceps', 'shoulders'])
    expect(parseBackup(v9((e) => delete e.secondaryMuscles))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'exercises[0].secondaryMuscles' },
    })
    expect(parseBackup(v9((e) => (e.secondaryMuscles = ['fullBody'])))).toEqual({
      ok: false,
      problem: { kind: 'invalid', detail: 'exercises[0].secondaryMuscles[0]' },
    })
  })
})
