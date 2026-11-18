import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type { BodyWeightLog, Profile, Setting } from './types.ts'

export type MafitDb = Dexie & {
  profile: EntityTable<Profile, 'id'>
  bodyWeightLogs: EntityTable<BodyWeightLog, 'id'>
  settings: EntityTable<Setting, 'key'>
}

// The database name must never change: data lives under it on the user's device.
export const db = new Dexie('mafit') as MafitDb

// Version 1. Adding tables later = a new db.version(n) block (see the schema doc, section 3).
db.version(1).stores({
  profile: 'id',
  bodyWeightLogs: 'id, &date',
  settings: 'key',
})
