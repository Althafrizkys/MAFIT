import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import { BUILT_IN_EXERCISES } from './builtInExercises.ts'
import { routineToV6, sessionToV6 } from './upgradeV6.ts'
import { profileToV8, routineToV8, sessionToV8 } from './upgradeV8.ts'
import { exerciseToV9 } from './upgradeV9.ts'
import type {
  BodyMeasurement,
  ProgressPhoto,
  WeightGoal,
  BodyWeightLog,
  Exercise,
  Food,
  FoodEntry,
  MealCategory,
  MealTemplate,
  NutritionTarget,
  Profile,
  Routine,
  Setting,
  WorkoutSession,
} from './types.ts'

export type MafitDb = Dexie & {
  profile: EntityTable<Profile, 'id'>
  bodyWeightLogs: EntityTable<BodyWeightLog, 'id'>
  settings: EntityTable<Setting, 'key'>
  foods: EntityTable<Food, 'id'>
  mealCategories: EntityTable<MealCategory, 'id'>
  foodEntries: EntityTable<FoodEntry, 'id'>
  nutritionTargets: EntityTable<NutritionTarget, 'id'>
  exercises: EntityTable<Exercise, 'id'>
  routines: EntityTable<Routine, 'id'>
  workoutSessions: EntityTable<WorkoutSession, 'id'>
  bodyMeasurements: EntityTable<BodyMeasurement, 'id'>
  progressPhotos: EntityTable<ProgressPhoto, 'id'>
  weightGoals: EntityTable<WeightGoal, 'id'>
  mealTemplates: EntityTable<MealTemplate, 'id'>
}

// The database name must never change: data lives under it on the user's device.
export const db = new Dexie('mafit') as MafitDb

// Version 1. Adding tables later = a new db.version(n) block (see the schema doc, section 3).
db.version(1).stores({
  profile: 'id',
  bodyWeightLogs: 'id, &date',
  settings: 'key',
})

// Version 2: Nutrition (Phase 1). Only adds tables, so no upgrade function is needed.
db.version(2).stores({
  foods: 'id, name',
  mealCategories: 'id, order',
  foodEntries: 'id, date, foodId, categoryId',
  nutritionTargets: 'id, &effectiveDate',
})

// Version 3: Workout (Phase 2). Only adds tables, so no upgrade function is needed.
// `*exerciseIds` is a multi-entry index: one entry per exercise in a session.
db.version(3).stores({
  exercises: 'id, name, &builtInKey',
  routines: 'id',
  workoutSessions: 'id, startedAt, status, *exerciseIds',
})

// Version 4: body measurements (Phase 4). Only adds a table, so no upgrade function is needed.
db.version(4).stores({
  bodyMeasurements: 'id, &date',
})

// Version 5: progress photos and weight goals (Phase 5). Only adds tables.
db.version(5).stores({
  progressPhotos: 'id, date',
  weightGoals: 'id, &effectiveDate',
})

// Version 6: timed and cardio exercises (docs/exercise-types-plan.md). No new tables or
// indexes; existing routine rows, session exercises and sets get the new fields as null.
db.version(6)
  .stores({})
  .upgrade(async (tx) => {
    await tx.table('routines').toCollection().modify((routine: Record<string, unknown>, ref) => {
      ref.value = routineToV6(routine)
    })
    await tx.table('workoutSessions').toCollection().modify((session: Record<string, unknown>, ref) => {
      ref.value = sessionToV6(session)
    })
  })

// Version 7: meal templates (docs/meal-templates-plan.md). Only adds a table.
db.version(7).stores({
  mealTemplates: 'id',
})

// Version 8: drop sets, supersets and the profile photo (docs/drop-set-superset-plan.md).
// No new tables or indexes; existing records get the new fields as "none".
db.version(8)
  .stores({})
  .upgrade(async (tx) => {
    for (const [table, upgrade] of [
      ['profile', profileToV8],
      ['routines', routineToV8],
      ['workoutSessions', sessionToV8],
    ] as const) {
      await tx.table(table).toCollection().modify((record: Record<string, unknown>, ref) => {
        ref.value = upgrade(record)
      })
    }
  })

// Version 9: secondary muscles for own exercises (PRD 13.33). No new tables or indexes;
// existing exercises get an empty list, so past weeks count exactly as before.
db.version(9)
  .stores({})
  .upgrade(async (tx) => {
    await tx.table('exercises').toCollection().modify((exercise: Record<string, unknown>, ref) => {
      ref.value = exerciseToV9(exercise)
    })
  })

// Default meal categories, created once on a fresh or upgraded database.
// Deleting is soft, so the table is never empty again and they are not re-created.
export const DEFAULT_CATEGORY_NAMES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const

// Sticky (third argument): runs on EVERY open, not only the first one.
// Uses the connection Dexie passes in, which is usable while the open is still running.
db.on(
  'ready',
  async (readyDb) => {
    const categories = readyDb.table<MealCategory, string>('mealCategories')
    await readyDb.transaction('rw', categories, async () => {
      if ((await categories.count()) > 0) return
      const now = Date.now()
      await categories.bulkAdd(
        DEFAULT_CATEGORY_NAMES.map((name, order) => ({
          id: crypto.randomUUID(),
          name,
          order,
          time: null,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        })),
      )
    })
  },
  true,
)

// Built-in exercises: adds any from BUILT_IN_EXERCISES that are not stored yet (also
// new ones in later app versions). Hidden built-ins keep their record, so they are not
// re-added. Sticky, like the categories above.
db.on(
  'ready',
  async (readyDb) => {
    const exercises = readyDb.table<Exercise, string>('exercises')
    await readyDb.transaction('rw', exercises, async () => {
      const keys = BUILT_IN_EXERCISES.map((e) => e.key)
      const stored = await exercises.where('builtInKey').anyOf(keys).toArray()
      const storedKeys = new Set(stored.map((e) => e.builtInKey))
      const missing = BUILT_IN_EXERCISES.filter((e) => !storedKeys.has(e.key))
      if (missing.length === 0) return
      const now = Date.now()
      await exercises.bulkAdd(
        missing.map(({ key, name, muscleGroup, equipment, type }) => ({
          id: crypto.randomUUID(),
          name,
          muscleGroup,
          equipment,
          type,
          secondaryMuscles: [],
          builtInKey: key,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        })),
      )
    })
  },
  true,
)
