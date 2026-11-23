import { db } from './db.ts'

/** Keeps the screen on while a workout is active: 'on' (default) or 'off'. */
export const SETTING_WORKOUT_WAKE_LOCK = 'workoutWakeLock'

export async function getSetting(key: string): Promise<string | undefined> {
  return (await db.settings.get(key))?.value
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}
