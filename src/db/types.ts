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
