import { MUSCLE_GROUPS } from './exercises.ts'
import type { MuscleGroup } from './exercises.ts'

/** How strongly an exercise works a muscle group, for the body picture (PRD 13.28). */
export type MuscleRole = 'primary' | 'secondary'

/** Groups that are a place on the body; "Full body" and "Cardio" are not. */
export const BODY_PARTS: readonly MuscleGroup[] = MUSCLE_GROUPS.filter((group) => group !== 'fullBody' && group !== 'cardio')

/**
 * Which parts of the body picture light up. "Full body" lights up everything; "Cardio"
 * has no main muscle, only the secondary ones from its guide.
 */
export function muscleRoles(main: MuscleGroup, secondary: readonly MuscleGroup[]): Map<MuscleGroup, MuscleRole> {
  const roles = new Map<MuscleGroup, MuscleRole>()
  const mark = (group: MuscleGroup, role: MuscleRole) => {
    for (const part of group === 'fullBody' ? BODY_PARTS : [group]) {
      if (BODY_PARTS.includes(part) && !roles.has(part)) roles.set(part, role)
    }
  }
  mark(main, 'primary')
  for (const group of secondary) mark(group, 'secondary')
  return roles
}

/**
 * The secondary muscles an own exercise may keep (PRD 13.33): places on the body, without
 * the main group and without repeats, in body order. "Full body" already lights up
 * everything, so it keeps none.
 */
export function cleanSecondary(main: MuscleGroup, secondary: readonly MuscleGroup[]): MuscleGroup[] {
  if (main === 'fullBody') return []
  return BODY_PARTS.filter((part) => part !== main && secondary.includes(part))
}
