// Maintenance calories from the user's own logs (PRD 13.31). Pure functions.
// What was eaten, minus what went into (or came out of) body weight, is what was burned.
import { dayNumber } from './chart.ts'
import { averageLoggedCalories } from './dailyTotals.ts'
import type { DayCalories } from './dailyTotals.ts'

/** Days looked at, up to yesterday: today is usually not fully logged yet. */
export const MAINTENANCE_DAYS = 28
export const MIN_FOOD_DAYS = 14
export const MIN_WEIGH_INS = 4
export const MIN_WEIGHT_SPAN_DAYS = 14

/** Energy in 1 kg of body weight change (the common 7700 kcal rule, an approximation). */
const KCAL_PER_KG = 7700
/** Nobody burns less than at rest for weeks, or over 2.5 times that without extreme sport. */
const MAX_BMR_FACTOR = 2.5

export type MaintenanceEstimate = {
  foodDays: number
  weighIns: number
  /** Days between the first and the last weigh-in. */
  weightSpanDays: number
} & (
  | { status: 'collecting' }
  /** Enough data, but the result cannot be right: most likely food that was not logged. */
  | { status: 'implausible' }
  | { status: 'ready'; kcal: number; avgIntake: number; weightChangePerWeekKg: number }
)

/** kg per day, as the straight line that fits all weigh-ins best (one odd day counts little). */
function weightSlope(weights: readonly { date: string; weightKg: number }[]): number {
  const days = weights.map((w) => dayNumber(w.date))
  const meanDay = days.reduce((a, b) => a + b, 0) / days.length
  const meanKg = weights.reduce((sum, w) => sum + w.weightKg, 0) / weights.length
  let covariance = 0
  let variance = 0
  weights.forEach((w, i) => {
    covariance += (days[i]! - meanDay) * (w.weightKg - meanKg)
    variance += (days[i]! - meanDay) ** 2
  })
  return variance === 0 ? 0 : covariance / variance
}

/** `days` and `weights` cover the same period; `bmr` is the formula's energy at rest. */
export function estimateMaintenance(
  days: readonly DayCalories[],
  weights: readonly { date: string; weightKg: number }[],
  bmr: number,
): MaintenanceEstimate {
  const numbers = weights.map((w) => dayNumber(w.date))
  const progress = {
    foodDays: days.filter((day) => day.calories !== null).length,
    weighIns: weights.length,
    weightSpanDays: numbers.length === 0 ? 0 : Math.max(...numbers) - Math.min(...numbers),
  }
  const avgIntake = averageLoggedCalories(days)
  if (
    avgIntake === null ||
    progress.foodDays < MIN_FOOD_DAYS ||
    progress.weighIns < MIN_WEIGH_INS ||
    progress.weightSpanDays < MIN_WEIGHT_SPAN_DAYS
  ) {
    return { ...progress, status: 'collecting' }
  }
  const slope = weightSlope(weights)
  const kcal = avgIntake - slope * KCAL_PER_KG
  if (kcal < bmr || kcal > bmr * MAX_BMR_FACTOR) return { ...progress, status: 'implausible' }
  return { ...progress, status: 'ready', kcal, avgIntake, weightChangePerWeekKg: slope * 7 }
}
