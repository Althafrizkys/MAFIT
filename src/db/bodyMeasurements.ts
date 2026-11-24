// Body measurements (PRD 8.2; docs/phase-4-plan.md, decisions H and I). Same pattern as
// the weight log: one record per date, hard delete.
import { db } from './db.ts'
import type { BodyMeasurement } from './types.ts'

export type MeasurementValues = Pick<BodyMeasurement, 'bodyFatPercent' | 'waistCm' | 'chestCm' | 'armCm' | 'thighCm'>
export const MEASUREMENT_FIELDS = ['bodyFatPercent', 'waistCm', 'chestCm', 'armCm', 'thighCm'] as const
export type MeasurementField = (typeof MEASUREMENT_FIELDS)[number]

/** All records, newest date first. */
export async function listMeasurements(): Promise<BodyMeasurement[]> {
  return db.bodyMeasurements.orderBy('date').reverse().toArray()
}

export async function getMeasurementForDate(date: string): Promise<BodyMeasurement | undefined> {
  return db.bodyMeasurements.where('date').equals(date).first()
}

/** Saves the values for a date. A date that already has a record gets it replaced. */
export async function logMeasurement(date: string, values: MeasurementValues, now: Date = new Date()): Promise<string> {
  const timestamp = now.getTime()
  return db.transaction('rw', db.bodyMeasurements, async () => {
    const existing = await getMeasurementForDate(date)
    const id = existing?.id ?? crypto.randomUUID()
    await db.bodyMeasurements.put({
      ...pick(values),
      id,
      date,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    })
    return id
  })
}

/** Changes the values only; the date stays. */
export async function updateMeasurement(id: string, values: MeasurementValues, now: Date = new Date()): Promise<void> {
  await db.bodyMeasurements.update(id, { ...pick(values), updatedAt: now.getTime() })
}

export async function deleteMeasurement(id: string): Promise<void> {
  await db.bodyMeasurements.delete(id)
}

export type LatestValue = { value: number; date: string }

/** For each field, the newest record that has it filled in (records are newest first). */
export function latestValues(records: readonly BodyMeasurement[]): Partial<Record<MeasurementField, LatestValue>> {
  const latest: Partial<Record<MeasurementField, LatestValue>> = {}
  for (const record of records) {
    for (const field of MEASUREMENT_FIELDS) {
      const value = record[field]
      if (value !== null && latest[field] === undefined) latest[field] = { value, date: record.date }
    }
  }
  return latest
}

function pick(values: MeasurementValues): MeasurementValues {
  const { bodyFatPercent, waistCm, chestCm, armCm, thighCm } = values
  return { bodyFatPercent, waistCm, chestCm, armCm, thighCm }
}
