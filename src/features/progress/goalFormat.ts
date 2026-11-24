import type { BodyWeightLog, WeightGoal } from '../../db/types.ts'
import { goalProgress } from '../../domain/goal.ts'
import type { GoalProgress } from '../../domain/goal.ts'

/** Whole percent, with a real minus sign: "23%", "−13%". */
export function formatPercent(percent: number): string {
  const rounded = Math.round(percent)
  return rounded < 0 ? `−${Math.abs(rounded)}%` : `${rounded}%`
}

/** Progress of a goal, with the latest weight log as the current weight (S5). */
export function progressFor(goal: WeightGoal, latest: BodyWeightLog): GoalProgress | null {
  return goalProgress({
    startWeightKg: goal.startWeightKg,
    currentWeightKg: latest.weightKg,
    targetWeightKg: goal.targetWeightKg,
  })
}
