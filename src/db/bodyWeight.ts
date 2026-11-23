// Body weight log (PRD 8.1; docs/phase-3-plan.md, decisions A–E).
// The log is the ONLY source of body weight: BMR, BMI and target recommendations read
// the latest entry.
import { db } from './db.ts'
import type { BodyWeightLog } from './types.ts'

/** All logs, newest date first. */
export async function listWeightLogs(): Promise<BodyWeightLog[]> {
  return db.bodyWeightLogs.orderBy('date').reverse().toArray()
}

export async function getWeightLogForDate(date: string): Promise<BodyWeightLog | undefined> {
  return db.bodyWeightLogs.where('date').equals(date).first()
}

/** Logs a weight for a date. A date that already has a log gets that log replaced (one per date). */
export async function logWeight(input: { date: string; weightKg: number }, now: Date = new Date()): Promise<string> {
  const timestamp = now.getTime()
  return db.transaction('rw', db.bodyWeightLogs, async () => {
    const existing = await getWeightLogForDate(input.date)
    const id = existing?.id ?? crypto.randomUUID()
    await db.bodyWeightLogs.put({
      id,
      date: input.date,
      weightKg: input.weightKg,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    })
    return id
  })
}

/** Changes the weight only: the date of a log stays the same (decision C). */
export async function updateWeight(id: string, weightKg: number, now: Date = new Date()): Promise<void> {
  await db.bodyWeightLogs.update(id, { weightKg, updatedAt: now.getTime() })
}

/**
 * Hard delete. The last remaining log is kept, because BMR, BMI and the target
 * recommendation need a weight (decision D). Returns false when nothing was deleted.
 */
export async function deleteWeight(id: string): Promise<boolean> {
  return db.transaction('rw', db.bodyWeightLogs, async () => {
    if ((await db.bodyWeightLogs.count()) <= 1) return false
    if (!(await db.bodyWeightLogs.get(id))) return false
    await db.bodyWeightLogs.delete(id)
    return true
  })
}
