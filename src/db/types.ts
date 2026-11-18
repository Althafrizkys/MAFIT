// Database record types, schema v1 (docs/db-schema-v1-proposal.md).
import type { ActivityLevel, Sex } from '../domain/nutrition.ts'

export type FitnessGoal = 'cutting' | 'maintenance' | 'bulking' | 'custom'

export type Profile = {
  id: 'me'
  name: string
  sex: Sex
  /** 'YYYY-MM-DD' */
  dateOfBirth: string
  heightCm: number
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
  createdAt: number
  updatedAt: number
}

export type BodyWeightLog = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. One log per date (unique index). */
  date: string
  /** Always kg, never rounded. */
  weightKg: number
  createdAt: number
  updatedAt: number
}

export type Setting = {
  key: string
  value: string
}

// ---- Schema v2: Nutrition (docs/phase-1-plan.md, section 3) ----

/** Nutrition values for ONE serving of a food. */
export type ServingNutrition = {
  servingSize: number
  servingUnit: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export type Food = ServingNutrition & {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  /** Soft delete: entries keep referring to it. null = active. */
  deletedAt: number | null
}

export type MealCategory = {
  id: string
  name: string
  order: number
  /** Optional 'HH:MM'. */
  time: string | null
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export type FoodEntry = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. */
  date: string
  categoryId: string
  foodId: string
  /** Number of servings, may be a decimal (1.5). */
  servings: number
  /** Copy of the food at logging time: later edits never change history. */
  snapshot: ServingNutrition & { foodName: string }
  createdAt: number
  updatedAt: number
}

export type NutritionTarget = {
  id: string
  /** Applies from this date until the next target. Unique. */
  effectiveDate: string
  goal: FitnessGoal
  calorieTarget: number
  proteinGrams: number
  fatGrams: number
  createdAt: number
}
