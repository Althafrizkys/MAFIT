// Schema v9 (PRD 13.33): own exercises can list secondary muscles. Older exercises get an
// empty list; nothing else changes. Pure function, shared by the Dexie upgrade and the
// backup import.

type Loose = Record<string, unknown>

export function exerciseToV9<T extends Loose>(exercise: T): T {
  return { ...exercise, secondaryMuscles: exercise.secondaryMuscles ?? [] }
}
