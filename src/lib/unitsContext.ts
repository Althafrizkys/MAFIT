import { createContext, useContext } from 'react'
import { DEFAULT_UNITS } from './units.ts'
import type { Units } from './units.ts'

/** The user's unit preferences, read once by App and provided to every screen. */
export const UnitsContext = createContext<Units>(DEFAULT_UNITS)

export function useUnits(): Units {
  return useContext(UnitsContext)
}
