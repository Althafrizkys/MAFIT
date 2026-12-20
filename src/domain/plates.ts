// Plates on a barbell (PRD 13.30). Pure functions; all weights in the user's own unit.
import type { WeightUnit } from '../lib/units.ts'

/** Plates found in most gyms, heaviest first. */
export const PLATES: Record<WeightUnit, readonly number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
}

export const BAR_WEIGHTS: Record<WeightUnit, readonly number[]> = {
  kg: [20, 15, 10],
  lb: [45, 35, 25],
}

export type PlateLoad = {
  /** One side of the bar, heaviest first. */
  perSide: number[]
  /** Bar and plates together; at most the target. */
  total: number
}

/**
 * The plates for each side that come closest to the target without going over it. Null when
 * the target is lighter than the bar. Every plate fits the next heavier ones well enough
 * that taking the heaviest first finds the closest total.
 */
export function loadPlates(target: number, bar: number, plates: readonly number[]): PlateLoad | null {
  // Hundredths, so 1.25 + 2.5 adds up exactly.
  const cents = (value: number) => Math.round(value * 100)
  let left = (cents(target) - cents(bar)) / 2
  if (left < 0) return null
  const perSide: number[] = []
  for (const plate of plates) {
    while (cents(plate) <= left) {
      perSide.push(plate)
      left -= cents(plate)
    }
  }
  const side = perSide.reduce((sum, plate) => sum + cents(plate), 0)
  return { perSide, total: (cents(bar) + side * 2) / 100 }
}
