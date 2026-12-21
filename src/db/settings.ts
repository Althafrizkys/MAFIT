import { deviceLocale, isLocale } from '../i18n/index.ts'
import type { Locale } from '../i18n/index.ts'
import { DEFAULT_UNITS } from '../lib/units.ts'
import type { HeightUnit, Units, WeightUnit } from '../lib/units.ts'
import { BAR_WEIGHTS } from '../domain/plates.ts'
import { db } from './db.ts'

/** Keeps the screen on while a workout is active: 'on' (default) or 'off'. */
export const SETTING_WORKOUT_WAKE_LOCK = 'workoutWakeLock'

/** When data was last exported (ms since epoch, as text). Absent = never. */
export const SETTING_LAST_EXPORT_AT = 'lastExportAt'

export async function getSetting(key: string): Promise<string | undefined> {
  return (await db.settings.get(key))?.value
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}

/** Unit preferences (PRD 9.4). Written at onboarding; missing or unknown values mean kg / cm. */
export const SETTING_WEIGHT_UNIT = 'weightUnit'
export const SETTING_HEIGHT_UNIT = 'heightUnit'

export async function getUnits(): Promise<Units> {
  const [weight, height] = await Promise.all([getSetting(SETTING_WEIGHT_UNIT), getSetting(SETTING_HEIGHT_UNIT)])
  return {
    weight: weight === 'lb' ? 'lb' : DEFAULT_UNITS.weight,
    height: height === 'ftin' ? 'ftin' : DEFAULT_UNITS.height,
  }
}

export async function setWeightUnit(unit: WeightUnit): Promise<void> {
  await setSetting(SETTING_WEIGHT_UNIT, unit)
}

export async function setHeightUnit(unit: HeightUnit): Promise<void> {
  await setSetting(SETTING_HEIGHT_UNIT, unit)
}

/** UI language (PRD 1.5; docs/phase-5-plan.md, decision B). Missing = the device language. */
export const SETTING_LANGUAGE = 'language'

export async function getLanguage(): Promise<Locale> {
  const value = await getSetting(SETTING_LANGUAGE)
  return isLocale(value) ? value : deviceLocale()
}

export async function setLanguage(locale: Locale): Promise<void> {
  await setSetting(SETTING_LANGUAGE, locale)
}

/** The barbell for the plate calculator (PRD 13.30), one per unit: 20 kg and 45 lb by default. */
const barKey = (unit: WeightUnit) => `barWeight.${unit}`

export async function getBarWeight(unit: WeightUnit): Promise<number> {
  const saved = Number(await getSetting(barKey(unit)))
  return BAR_WEIGHTS[unit].includes(saved) ? saved : BAR_WEIGHTS[unit][0]!
}

export async function setBarWeight(unit: WeightUnit, weight: number): Promise<void> {
  await setSetting(barKey(unit), String(weight))
}

/** Which maintenance the Targets screen starts from (PRD 13.31): the formula or the own logs. */
export type MaintenanceBasis = 'formula' | 'logs'
const SETTING_MAINTENANCE_BASIS = 'maintenanceBasis'

export async function getMaintenanceBasis(): Promise<MaintenanceBasis> {
  return (await getSetting(SETTING_MAINTENANCE_BASIS)) === 'logs' ? 'logs' : 'formula'
}

export async function setMaintenanceBasis(basis: MaintenanceBasis): Promise<void> {
  await setSetting(SETTING_MAINTENANCE_BASIS, basis)
}

/** Rest for exercises newly added to a routine or a workout (PRD 13.34). Cardio keeps none. */
export const REST_CHOICES = [60, 90, 120, 180] as const
export const DEFAULT_REST_CHOICE = 90
const SETTING_DEFAULT_REST = 'defaultRestSeconds'

export async function getDefaultRestSeconds(): Promise<number> {
  const saved = Number(await getSetting(SETTING_DEFAULT_REST))
  return (REST_CHOICES as readonly number[]).includes(saved) ? saved : DEFAULT_REST_CHOICE
}

export async function setDefaultRestSeconds(seconds: number): Promise<void> {
  await setSetting(SETTING_DEFAULT_REST, String(seconds))
}

/** Days before the backup reminder shows on Home (PRD 13.34). null = never. */
export const BACKUP_REMINDER_CHOICES = [3, 7, 14] as const
export const DEFAULT_BACKUP_REMINDER_DAYS = 7
const SETTING_BACKUP_REMINDER = 'backupReminderDays'

export async function getBackupReminderDays(): Promise<number | null> {
  const saved = await getSetting(SETTING_BACKUP_REMINDER)
  if (saved === 'off') return null
  const days = Number(saved)
  return (BACKUP_REMINDER_CHOICES as readonly number[]).includes(days) ? days : DEFAULT_BACKUP_REMINDER_DAYS
}

export async function setBackupReminderDays(days: number | null): Promise<void> {
  await setSetting(SETTING_BACKUP_REMINDER, days === null ? 'off' : String(days))
}

/** Online backup (PRD 13.35): 'on' once turned on in Settings; absent or 'off' = off. */
export const SETTING_ONLINE_BACKUP = 'onlineBackup'
/** When the last online backup was uploaded (ms since epoch, as text). Absent = never. */
export const SETTING_LAST_ONLINE_BACKUP_AT = 'lastOnlineBackupAt'

export async function isOnlineBackupOn(): Promise<boolean> {
  return (await getSetting(SETTING_ONLINE_BACKUP)) === 'on'
}

export async function setOnlineBackupOn(on: boolean): Promise<void> {
  await setSetting(SETTING_ONLINE_BACKUP, on ? 'on' : 'off')
}

export async function getLastOnlineBackupAt(): Promise<number | null> {
  const value = Number(await getSetting(SETTING_LAST_ONLINE_BACKUP_AT))
  return Number.isFinite(value) && value > 0 ? value : null
}
