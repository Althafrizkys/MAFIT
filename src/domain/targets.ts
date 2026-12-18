// Nutrition targets (PRD 5.7, 11.3, 11.4; decisions in docs/phase-1-plan.md).
// Pure functions: no UI, no database.
import { calculateCarbGrams } from './nutrition.ts'

export type TargetGoal = 'cutting' | 'maintenance' | 'bulking' | 'custom'

/** Calorie change relative to TDEE. 'custom' starts from maintenance and is edited by hand. */
export const GOAL_CALORIE_ADJUSTMENT: Record<TargetGoal, number> = {
  cutting: -0.2,
  maintenance: 0,
  bulking: 0.1,
  custom: 0,
}

/**
 * Recommended grams per kg of body weight (PRD 11.4, 13.24). Cutting: more protein to keep
 * muscle, less fat to leave room for carbs. Bulking: the reverse. Carbs fill the rest.
 */
export const GOAL_GRAMS_PER_KG: Record<TargetGoal, { protein: number; fat: number }> = {
  cutting: { protein: 2.2, fat: 0.7 },
  maintenance: { protein: 2, fat: 0.8 },
  bulking: { protein: 1.8, fat: 1 },
  custom: { protein: 2, fat: 0.8 },
}

export type MacroTarget = {
  calorieTarget: number
  proteinGrams: number
  fatGrams: number
}

/** Recommended target, rounded to whole kcal and whole grams (targets, not measurements). */
export function recommendTarget(input: {
  tdee: number
  weightKg: number
  goal: TargetGoal
}): MacroTarget {
  const { tdee, weightKg, goal } = input
  if (!(tdee > 0) || !(weightKg > 0)) {
    throw new RangeError('tdee and weightKg must be positive numbers')
  }
  return {
    calorieTarget: Math.round(tdee * (1 + GOAL_CALORIE_ADJUSTMENT[goal])),
    proteinGrams: Math.round(weightKg * GOAL_GRAMS_PER_KG[goal].protein),
    fatGrams: Math.round(weightKg * GOAL_GRAMS_PER_KG[goal].fat),
  }
}

export type TargetCheck = {
  carbGrams: number
  /** Calorie target is below BMR: show a warning, never block. */
  belowBmr: boolean
  /** Protein + fat alone exceed the calorie target by this many kcal (0 = fine). */
  overBudgetKcal: number
}

export function checkTarget(target: MacroTarget, bmr: number): TargetCheck {
  const { carbGrams, overBudgetKcal } = calculateCarbGrams({
    calorieTarget: target.calorieTarget,
    proteinGrams: target.proteinGrams,
    fatGrams: target.fatGrams,
  })
  return { carbGrams, belowBmr: target.calorieTarget < bmr, overBudgetKcal }
}

/**
 * The target in force on `date`: the one with the latest effectiveDate on or
 * before it. Dates are 'YYYY-MM-DD', so string comparison is date order.
 */
export function targetForDate<T extends { effectiveDate: string }>(
  targets: readonly T[],
  date: string,
): T | undefined {
  let best: T | undefined
  for (const target of targets) {
    if (target.effectiveDate <= date && (!best || target.effectiveDate > best.effectiveDate)) {
      best = target
    }
  }
  return best
}
