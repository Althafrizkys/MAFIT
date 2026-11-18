import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type {
  BodyWeightLog,
  Food,
  FoodEntry,
  MealCategory,
  NutritionTarget,
  Profile,
  Setting,
} from './types.ts'

export type MafitDb = Dexie & {
  profile: EntityTable<Profile, 'id'>
  bodyWeightLogs: EntityTable<BodyWeightLog, 'id'>
  settings: EntityTable<Setting, 'key'>
  foods: EntityTable<Food, 'id'>
  mealCategories: EntityTable<MealCategory, 'id'>
  foodEntries: EntityTable<FoodEntry, 'id'>
  nutritionTargets: EntityTable<NutritionTarget, 'id'>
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
