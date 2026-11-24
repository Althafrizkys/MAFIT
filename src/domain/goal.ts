// Fitness goal progress (PRD 8.6; docs/phase-5-plan.md, Q6 and S5). Pure functions.

export type GoalProgress = {
  /** current − start: negative = lost weight. */
  changeKg: number
  /** Share of the way from start to target, in percent. Not clamped: below 0 = moved away, above 100 = past the target. */
  percent: number
  /** For the bar only: percent clamped to 0..1. */
  fraction: number
  reached: boolean
}

/**
 * Progress = (start − current) / (start − target). Works for losing and gaining.
 * Null when start equals target (the form never saves that, S2).
 */
export function goalProgress(input: {
  startWeightKg: number
  currentWeightKg: number
  targetWeightKg: number
}): GoalProgress | null {
  const { startWeightKg, currentWeightKg, targetWeightKg } = input
  const distance = startWeightKg - targetWeightKg
  if (distance === 0) return null
  const share = (startWeightKg - currentWeightKg) / distance
  return {
    changeKg: currentWeightKg - startWeightKg,
    percent: share * 100,
    fraction: Math.min(1, Math.max(0, share)),
    reached: share >= 1,
  }
}
