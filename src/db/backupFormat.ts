// Backup file format and validation (PRD 9.5; docs/phase-3-plan.md, decisions L and N).
// Pure functions: nothing here touches the database, so a file is fully checked before
// any data is replaced.
import { EQUIPMENT, EXERCISE_TYPES, MUSCLE_GROUPS } from '../domain/exercises.ts'
import { BODY_PARTS } from '../domain/muscles.ts'
import { ACTIVITY_FACTORS } from '../domain/nutrition.ts'
import { GOAL_CALORIE_ADJUSTMENT } from '../domain/targets.ts'
import { isBase64 } from '../lib/base64.ts'
import { isValidDateString, toLocalDateString } from '../lib/date.ts'
import { routineToV6, sessionToV6 } from './upgradeV6.ts'
import { profileToV8, routineToV8, sessionToV8 } from './upgradeV8.ts'
import { exerciseToV9 } from './upgradeV9.ts'
import type {
  BodyMeasurement,
  BodyWeightLog,
  Exercise,
  Food,
  FoodEntry,
  MealCategory,
  MealTemplate,
  NutritionTarget,
  Profile,
  ProgressPhoto,
  Routine,
  Setting,
  WeightGoal,
  WorkoutSession,
} from './types.ts'

export const BACKUP_APP = 'mafit'
/**
 * Layout of the file itself. Bump when the file structure changes.
 * 2 (Phase 5): photos are included, their bytes written as base64 text.
 */
export const FORMAT_VERSION = 2
/** Must equal the highest db.version() in db.ts (checked by a test). */
export const SCHEMA_VERSION = 9

/** Every database table and the schema version that added it. */
export const TABLE_SINCE_VERSION = {
  profile: 1,
  bodyWeightLogs: 1,
  settings: 1,
  foods: 2,
  mealCategories: 2,
  foodEntries: 2,
  nutritionTargets: 2,
  exercises: 3,
  routines: 3,
  workoutSessions: 3,
  bodyMeasurements: 4,
  progressPhotos: 5,
  weightGoals: 5,
  mealTemplates: 7,
} as const

export type TableName = keyof typeof TABLE_SINCE_VERSION
export const TABLE_NAMES = Object.keys(TABLE_SINCE_VERSION) as TableName[]

export type BackupData = {
  profile: BackupProfile[]
  bodyWeightLogs: BodyWeightLog[]
  settings: Setting[]
  foods: Food[]
  mealCategories: MealCategory[]
  foodEntries: FoodEntry[]
  nutritionTargets: NutritionTarget[]
  exercises: Exercise[]
  routines: Routine[]
  workoutSessions: WorkoutSession[]
  bodyMeasurements: BodyMeasurement[]
  progressPhotos: BackupPhoto[]
  weightGoals: WeightGoal[]
  mealTemplates: MealTemplate[]
}

/** The profile as written in the file: its photo as base64 text. */
export type BackupProfile = Omit<Profile, 'photo'> & { photo: string | null }

/** A photo as written in the file: the image bytes as base64 text. */
export type BackupPhoto = Omit<ProgressPhoto, 'image' | 'thumbnail'> & { image: string; thumbnail: string }

export type Backup = {
  app: typeof BACKUP_APP
  formatVersion: number
  schemaVersion: number
  /** ISO 8601 timestamp. */
  exportedAt: string
  data: BackupData
}

export type BackupProblem =
  | { kind: 'notJson' }
  | { kind: 'notBackup' }
  | { kind: 'newerVersion' }
  /** `detail` names where the file is wrong, e.g. "foods[3].calories". */
  | { kind: 'invalid'; detail: string }

export type ParseResult = { ok: true; backup: Backup } | { ok: false; problem: BackupProblem }

// ---- Record shapes ----

type Spec =
  | 'string'
  | 'number'
  | 'boolean'
  /** 'YYYY-MM-DD' */
  | 'date'
  /** Non-empty base64 text (photo bytes). */
  | 'base64'
  | { oneOf: readonly string[] }
  | { nullable: Spec }
  | { anyOf: Spec[] }
  | { arrayOf: Spec }
  | { fields: Record<string, Spec> }

const nullable = (spec: Spec): Spec => ({ nullable: spec })
const timestamps = { createdAt: 'number', updatedAt: 'number' } as const

const SERVING: Record<string, Spec> = {
  servingSize: 'number',
  servingUnit: 'string',
  calories: 'number',
  protein: 'number',
  carbs: 'number',
  fat: 'number',
}

const RECORD_SPECS: Record<TableName, Record<string, Spec>> = {
  profile: {
    id: { oneOf: ['me'] },
    name: 'string',
    sex: { oneOf: ['male', 'female'] },
    dateOfBirth: 'date',
    heightCm: 'number',
    activityLevel: { oneOf: Object.keys(ACTIVITY_FACTORS) },
    fitnessGoal: { oneOf: Object.keys(GOAL_CALORIE_ADJUSTMENT) },
    photo: nullable('base64'),
    ...timestamps,
  },
  bodyWeightLogs: { id: 'string', date: 'date', weightKg: 'number', ...timestamps },
  settings: { key: 'string', value: 'string' },
  foods: { id: 'string', name: 'string', ...SERVING, ...timestamps, deletedAt: nullable('number') },
  mealCategories: {
    id: 'string',
    name: 'string',
    order: 'number',
    time: nullable('string'),
    ...timestamps,
    deletedAt: nullable('number'),
  },
  foodEntries: {
    id: 'string',
    date: 'date',
    categoryId: 'string',
    foodId: 'string',
    servings: 'number',
    snapshot: { fields: { ...SERVING, foodName: 'string' } },
    ...timestamps,
  },
  nutritionTargets: {
    id: 'string',
    effectiveDate: 'date',
    goal: { oneOf: Object.keys(GOAL_CALORIE_ADJUSTMENT) },
    calorieTarget: 'number',
    proteinGrams: 'number',
    fatGrams: 'number',
    createdAt: 'number',
  },
  exercises: {
    id: 'string',
    name: 'string',
    muscleGroup: { oneOf: MUSCLE_GROUPS },
    equipment: { oneOf: EQUIPMENT },
    type: { oneOf: EXERCISE_TYPES },
    secondaryMuscles: { arrayOf: { oneOf: BODY_PARTS } },
    builtInKey: nullable('string'),
    ...timestamps,
    deletedAt: nullable('number'),
  },
  routines: {
    id: 'string',
    name: 'string',
    scheduleMode: { oneOf: ['weekly', 'rotation'] },
    isActive: 'boolean',
    days: {
      arrayOf: {
        fields: {
          id: 'string',
          name: 'string',
          isRest: 'boolean',
          exercises: {
            arrayOf: {
              fields: {
                id: 'string',
                exerciseId: 'string',
                targetSets: 'number',
                targetReps: 'number',
                targetWeightKg: nullable('number'),
                restSeconds: 'number',
                targetDurationSeconds: nullable('number'),
                targetDistanceM: nullable('number'),
                supersetId: nullable('string'),
              },
            },
          },
        },
      },
    },
    weekdays: { arrayOf: nullable('string') },
    nextDayIndex: 'number',
    ...timestamps,
    deletedAt: nullable('number'),
  },
  workoutSessions: {
    id: 'string',
    routineId: nullable('string'),
    dayId: nullable('string'),
    title: 'string',
    routineName: nullable('string'),
    date: 'date',
    startedAt: 'number',
    endedAt: nullable('number'),
    status: { oneOf: ['active', 'finished'] },
    exerciseIds: { arrayOf: 'string' },
    exercises: {
      arrayOf: {
        fields: {
          id: 'string',
          exerciseId: 'string',
          name: 'string',
          type: { oneOf: EXERCISE_TYPES },
          restSeconds: 'number',
          targetSets: nullable('number'),
          targetReps: nullable('number'),
          targetWeightKg: nullable('number'),
          targetDurationSeconds: nullable('number'),
          targetDistanceM: nullable('number'),
          supersetId: nullable('string'),
          sets: {
            arrayOf: {
              fields: {
                id: 'string',
                weightKg: nullable('number'),
                reps: nullable('number'),
                done: 'boolean',
                isWarmup: 'boolean',
                isDrop: 'boolean',
                rir: nullable('number'),
                rpe: nullable('number'),
                notes: 'string',
                durationSeconds: nullable('number'),
                distanceM: nullable('number'),
              },
            },
          },
        },
      },
    },
    restTimer: nullable({
      anyOf: [
        { fields: { status: { oneOf: ['running'] }, endsAt: 'number', durationMs: 'number' } },
        { fields: { status: { oneOf: ['paused'] }, remainingMs: 'number', durationMs: 'number' } },
      ],
    }),
    ...timestamps,
  },
  bodyMeasurements: {
    id: 'string',
    date: 'date',
    bodyFatPercent: nullable('number'),
    waistCm: nullable('number'),
    chestCm: nullable('number'),
    armCm: nullable('number'),
    thighCm: nullable('number'),
    ...timestamps,
  },
  progressPhotos: {
    id: 'string',
    date: 'date',
    label: nullable({ oneOf: ['front', 'side', 'back'] }),
    image: 'base64',
    thumbnail: 'base64',
    width: 'number',
    height: 'number',
    createdAt: 'number',
  },
  weightGoals: {
    id: 'string',
    effectiveDate: 'date',
    targetWeightKg: 'number',
    startWeightKg: 'number',
    createdAt: 'number',
  },
  mealTemplates: {
    id: 'string',
    name: 'string',
    items: {
      arrayOf: {
        fields: {
          id: 'string',
          foodId: 'string',
          servings: 'number',
          snapshot: { fields: { ...SERVING, foodName: 'string' } },
        },
      },
    },
    ...timestamps,
  },
}

/** Primary key of each table: `settings` uses `key`, all others `id`. */
const primaryKey = (table: TableName) => (table === 'settings' ? 'key' : 'id')

/** Unique indexes from db.ts. Records without a value (null) are not indexed. */
const UNIQUE_FIELDS: Partial<Record<TableName, string[]>> = {
  bodyWeightLogs: ['date'],
  nutritionTargets: ['effectiveDate'],
  exercises: ['builtInKey'],
  bodyMeasurements: ['date'],
  weightGoals: ['effectiveDate'],
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Returns the path of the first wrong value, or null when `value` matches `spec`. */
function check(value: unknown, spec: Spec, path: string): string | null {
  if (typeof spec === 'string') {
    switch (spec) {
      case 'string':
        return typeof value === 'string' ? null : path
      case 'number':
        return typeof value === 'number' && Number.isFinite(value) ? null : path
      case 'boolean':
        return typeof value === 'boolean' ? null : path
      case 'date':
        return typeof value === 'string' && isValidDateString(value) ? null : path
      case 'base64':
        return typeof value === 'string' && value.length > 0 && isBase64(value) ? null : path
    }
  }
  if ('nullable' in spec) return value === null ? null : check(value, spec.nullable, path)
  if ('anyOf' in spec) return spec.anyOf.some((option) => check(value, option, path) === null) ? null : path
  if ('oneOf' in spec) return typeof value === 'string' && spec.oneOf.includes(value) ? null : path
  if ('arrayOf' in spec) {
    if (!Array.isArray(value)) return path
    for (let i = 0; i < value.length; i++) {
      const problem = check(value[i], spec.arrayOf, `${path}[${i}]`)
      if (problem) return problem
    }
    return null
  }
  if (!isObject(value)) return path
  for (const [key, fieldSpec] of Object.entries(spec.fields)) {
    const problem = check(value[key], fieldSpec, `${path}.${key}`)
    if (problem) return problem
  }
  return null
}

/** Duplicate primary keys and unique-index values, or null when there are none. */
function findDuplicate(table: TableName, records: Record<string, unknown>[]): string | null {
  for (const field of [primaryKey(table), ...(UNIQUE_FIELDS[table] ?? [])]) {
    const seen = new Set<unknown>()
    for (const record of records) {
      const value = record[field]
      if (value === null || value === undefined) continue
      if (seen.has(value)) return `${table}: duplicate ${field} "${String(value)}"`
      seen.add(value)
    }
  }
  return null
}

/**
 * Brings records from an older schema up to the current shape before they are checked,
 * the same way the database upgrades do (schema v6: duration and distance fields;
 * v8: drop sets, supersets and the profile photo; v9: secondary muscles of exercises).
 */
function upgradeRecords(table: TableName, records: unknown, schemaVersion: number): unknown {
  if (!Array.isArray(records)) return records
  const steps: ((record: Record<string, unknown>) => Record<string, unknown>)[] = []
  if (schemaVersion < 6 && table === 'routines') steps.push(routineToV6)
  if (schemaVersion < 6 && table === 'workoutSessions') steps.push(sessionToV6)
  if (schemaVersion < 8 && table === 'routines') steps.push(routineToV8)
  if (schemaVersion < 8 && table === 'workoutSessions') steps.push(sessionToV8)
  if (schemaVersion < 8 && table === 'profile') steps.push(profileToV8)
  if (schemaVersion < 9 && table === 'exercises') steps.push(exerciseToV9)
  if (steps.length === 0) return records
  return records.map((record: unknown) => (isObject(record) ? steps.reduce((r, step) => step(r), record) : record))
}

const invalid = (detail: string): ParseResult => ({ ok: false, problem: { kind: 'invalid', detail } })

const isWholeNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1

/** Reads and fully checks a backup file's text. Never touches the database. */
export function parseBackup(text: string): ParseResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, problem: { kind: 'notJson' } }
  }
  if (!isObject(json) || json.app !== BACKUP_APP) return { ok: false, problem: { kind: 'notBackup' } }

  const { formatVersion, schemaVersion, exportedAt, data } = json
  if (!isWholeNumber(formatVersion)) return invalid('formatVersion')
  if (!isWholeNumber(schemaVersion)) return invalid('schemaVersion')
  if (formatVersion > FORMAT_VERSION || schemaVersion > SCHEMA_VERSION) {
    return { ok: false, problem: { kind: 'newerVersion' } }
  }
  if (typeof exportedAt !== 'string' || Number.isNaN(Date.parse(exportedAt))) return invalid('exportedAt')
  if (!isObject(data)) return invalid('data')

  const tables = {} as Record<TableName, Record<string, unknown>[]>
  for (const table of TABLE_NAMES) {
    const records = upgradeRecords(table, data[table], schemaVersion)
    // A table added after the backup's schema version is simply empty.
    if (records === undefined && TABLE_SINCE_VERSION[table] > schemaVersion) {
      tables[table] = []
      continue
    }
    const problem = check(records, { arrayOf: { fields: RECORD_SPECS[table] } }, table)
    if (problem) return invalid(problem)
    tables[table] = records as Record<string, unknown>[]
    const duplicate = findDuplicate(table, tables[table])
    if (duplicate) return invalid(duplicate)
  }

  if (tables.profile.length !== 1) return invalid('profile')
  if (tables.workoutSessions.filter((s) => s.status === 'active').length > 1) {
    return invalid('workoutSessions: more than one active workout')
  }

  return {
    ok: true,
    backup: { app: BACKUP_APP, formatVersion, schemaVersion, exportedAt, data: tables as unknown as BackupData },
  }
}

export type BackupSummary = {
  exportedAt: number
  workouts: number
  foodEntries: number
  weightLogs: number
  photos: number
}

/** What the import screen shows before the user confirms (decision N). */
export function summarizeBackup(backup: Backup): BackupSummary {
  return {
    exportedAt: Date.parse(backup.exportedAt),
    workouts: backup.data.workoutSessions.filter((s) => s.status === 'finished').length,
    foodEntries: backup.data.foodEntries.length,
    weightLogs: backup.data.bodyWeightLogs.length,
    photos: backup.data.progressPhotos.length,
  }
}

/** "mafit-backup-2026-11-23.json" (local date). */
export function backupFileName(now: Date): string {
  return `mafit-backup-${toLocalDateString(now)}.json`
}
