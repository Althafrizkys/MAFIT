// Target weight (PRD 8.6; docs/phase-5-plan.md, Q6 and S1–S4). Same pattern as nutrition
// targets: a goal applies from its effectiveDate until the next one, and history is kept.
import { targetForDate } from '../domain/targets.ts'
import { db } from './db.ts'
import type { WeightGoal } from './types.ts'

/**
 * Saves a target weight effective from `effectiveDate`. The start weight is the latest
 * logged weight right now. Saving again on the same date replaces that day's goal (S3);
 * goals of other dates stay as history. Throws when no weight is logged.
 */
export async function saveWeightGoal(
  targetWeightKg: number,
  effectiveDate: string,
  now: Date = new Date(),
): Promise<WeightGoal> {
  return db.transaction('rw', db.weightGoals, db.bodyWeightLogs, async () => {
    const latest = await db.bodyWeightLogs.orderBy('date').last()
    if (!latest) throw new Error('No weight logged')
    const existing = await db.weightGoals.where('effectiveDate').equals(effectiveDate).first()
    const goal: WeightGoal = {
      id: existing?.id ?? crypto.randomUUID(),
      effectiveDate,
      targetWeightKg,
      startWeightKg: latest.weightKg,
      createdAt: existing?.createdAt ?? now.getTime(),
    }
    await db.weightGoals.put(goal)
    return goal
  })
}

/** The goal in force on `date`, or undefined when none was set yet. */
export async function getWeightGoalForDate(date: string): Promise<WeightGoal | undefined> {
  const candidates = await db.weightGoals.where('effectiveDate').belowOrEqual(date).toArray()
  return targetForDate(candidates, date)
}
