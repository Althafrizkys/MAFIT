import type { MacroTarget, TargetGoal } from '../domain/targets.ts'
import { targetForDate } from '../domain/targets.ts'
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
