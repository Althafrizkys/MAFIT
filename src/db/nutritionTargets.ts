import { calculateAgeYears } from '../domain/body.ts'
import { caloriesPerDay } from '../domain/dailyTotals.ts'
import { datesBetween } from '../domain/chart.ts'
import { MAINTENANCE_DAYS, estimateMaintenance } from '../domain/maintenance.ts'
import type { MaintenanceEstimate } from '../domain/maintenance.ts'
import { calculateBmr, calculateTdee } from '../domain/nutrition.ts'
import type { MacroTarget, TargetGoal } from '../domain/targets.ts'
import { recommendTarget, targetForDate } from '../domain/targets.ts'
import { addDays } from '../lib/dateNav.ts'
import { db } from './db.ts'
import type { NutritionTarget } from './types.ts'

/**
 * Saves a target effective from `effectiveDate`. Saving again for the same date
 * replaces that day's target; earlier targets (and so past days) are untouched.
 */
export async function saveTarget(
  target: MacroTarget & { goal: TargetGoal },
  effectiveDate: string,
  now: Date = new Date(),
): Promise<void> {
  await db.transaction('rw', db.nutritionTargets, async () => {
    const existing = await db.nutritionTargets.where('effectiveDate').equals(effectiveDate).first()
    await db.nutritionTargets.put({
      ...target,
      id: existing?.id ?? crypto.randomUUID(),
      effectiveDate,
      createdAt: existing?.createdAt ?? now.getTime(),
    })
  })
}

export async function getTargetForDate(date: string): Promise<NutritionTarget | undefined> {
  const candidates = await db.nutritionTargets.where('effectiveDate').belowOrEqual(date).toArray()
  return targetForDate(candidates, date)
}

/** Current recommendation from the profile and the latest weight, or null if either is missing. */
export async function getRecommendation(
  today: Date = new Date(),
): Promise<(MacroTarget & { goal: TargetGoal; bmr: number; tdee: number; weightKg: number }) | null> {
  const profile = await db.profile.get('me')
  const weight = await db.bodyWeightLogs.orderBy('date').last()
  if (!profile || !weight) return null
  const bmr = calculateBmr({
    sex: profile.sex,
    weightKg: weight.weightKg,
    heightCm: profile.heightCm,
    ageYears: calculateAgeYears(profile.dateOfBirth, today),
  })
  const tdee = calculateTdee(bmr, profile.activityLevel)
  const goal = profile.fitnessGoal
  return {
    ...recommendTarget({ tdee, weightKg: weight.weightKg, goal }),
    goal,
    bmr,
    tdee,
    weightKg: weight.weightKg,
  }
}

/** Maintenance from the food and weight logs of the last weeks, up to yesterday (PRD 13.31). */
export async function getMaintenanceEstimate(todayDate: string, bmr: number): Promise<MaintenanceEstimate> {
  const start = addDays(todayDate, -MAINTENANCE_DAYS)
  const end = addDays(todayDate, -1)
  const [entries, weights] = await Promise.all([
    db.foodEntries.where('date').between(start, end, true, true).toArray(),
    db.bodyWeightLogs.where('date').between(start, end, true, true).toArray(),
  ])
  return estimateMaintenance(caloriesPerDay(entries, datesBetween(start, end)), weights, bmr)
}

/**
 * First visit to Nutrition: if no target exists yet, save the recommendation,
 * effective from `todayDate` (docs/phase-1-plan.md, decision C). Never overwrites.
 */
export async function ensureInitialTarget(todayDate: string, now: Date = new Date()): Promise<void> {
  if ((await db.nutritionTargets.count()) > 0) return
  const recommendation = await getRecommendation(now)
  if (!recommendation) return
  const { goal, calorieTarget, proteinGrams, fatGrams } = recommendation
  await saveTarget({ goal, calorieTarget, proteinGrams, fatGrams }, todayDate, now)
}

/**
 * Saves a target from the Targets screen, effective from `todayDate`, and keeps the
 * profile goal in step (the profile goal IS the nutrition goal, phase-1-plan decision B).
 */
export async function applyTarget(
  target: MacroTarget & { goal: TargetGoal },
  todayDate: string,
  now: Date = new Date(),
): Promise<void> {
  await db.transaction('rw', db.nutritionTargets, db.profile, async () => {
    await saveTarget(target, todayDate, now)
    await db.profile.update('me', { fitnessGoal: target.goal, updatedAt: now.getTime() })
  })
}
