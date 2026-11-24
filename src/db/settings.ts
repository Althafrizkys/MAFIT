import { deviceLocale, isLocale } from '../i18n/index.ts'
import type { Locale } from '../i18n/index.ts'
import { DEFAULT_UNITS } from '../lib/units.ts'
import type { HeightUnit, Units, WeightUnit } from '../lib/units.ts'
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
