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
