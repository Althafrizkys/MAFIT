import { EXERCISE_ALTERNATIVES } from '../data/exerciseAlternatives.ts'
import { guideFor } from '../data/exerciseGuides.ts'
import type { Equipment, ExerciseType, MuscleGroup } from '../domain/exercises.ts'
import { db } from './db.ts'
import type { Exercise } from './types.ts'

export type ExerciseInput = {
  name: string
  muscleGroup: MuscleGroup
  equipment: Equipment
  type: ExerciseType
  /** Already cleaned (see cleanSecondary). */
  secondaryMuscles: MuscleGroup[]
}

/** Secondary muscles: a built-in exercise's come from its guide, an own exercise's from the user. */
export function secondaryMusclesOf(exercise: Pick<Exercise, 'builtInKey' | 'secondaryMuscles'>): readonly MuscleGroup[] {
  if (exercise.builtInKey !== null) return guideFor(exercise.builtInKey)?.secondaryMuscles ?? []
  return exercise.secondaryMuscles ?? []
}

const byName = (a: Exercise, b: Exercise) =>
  a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

/**
 * Visible exercises sorted by name. With `includeHidden`, hidden built-ins are listed too
 * (so they can be shown again); deleted own exercises never are.
 */
export async function listExercises(options: { includeHidden?: boolean } = {}): Promise<Exercise[]> {
  const all = await db.exercises.toArray()
  return all
    .filter((e) => e.deletedAt === null || (options.includeHidden === true && e.builtInKey !== null))
    .sort(byName)
}

/** Alternatives to a built-in exercise, closest first, without hidden ones (PRD 13.22). */
export async function listAlternatives(builtInKey: string | null): Promise<Exercise[]> {
  const keys = builtInKey === null ? [] : (EXERCISE_ALTERNATIVES[builtInKey] ?? [])
  const found = await db.exercises.where('builtInKey').anyOf(keys).toArray()
  return keys.flatMap((key) => found.filter((e) => e.builtInKey === key && e.deletedAt === null))
}

export async function createExercise(input: ExerciseInput, now: Date = new Date()): Promise<string> {
  const id = crypto.randomUUID()
  const timestamp = now.getTime()
  await db.exercises.add({
    ...input,
    id,
    builtInKey: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  })
  return id
}

async function changeOwnExercise(id: string, changes: Partial<Exercise>): Promise<void> {
  await db.transaction('rw', db.exercises, async () => {
    const exercise = await db.exercises.get(id)
    if (!exercise) throw new Error('Exercise not found')
    if (exercise.builtInKey !== null) throw new Error('Built-in exercises cannot be edited')
    await db.exercises.update(id, changes)
  })
}

/** Own exercises only. Routines and past workouts keep their own copy of the name. */
export async function updateExercise(id: string, input: ExerciseInput, now: Date = new Date()): Promise<void> {
  await changeOwnExercise(id, { ...input, updatedAt: now.getTime() })
}

/** Own exercises only. Soft delete: routines and history still refer to it. */
export async function deleteExercise(id: string, now: Date = new Date()): Promise<void> {
  await changeOwnExercise(id, { deletedAt: now.getTime(), updatedAt: now.getTime() })
}

/** Built-in exercises only: hide from lists, or show again. */
export async function setExerciseHidden(id: string, hidden: boolean, now: Date = new Date()): Promise<void> {
  await db.transaction('rw', db.exercises, async () => {
    const exercise = await db.exercises.get(id)
    if (!exercise || exercise.builtInKey === null) throw new Error('Only built-in exercises can be hidden')
    await db.exercises.update(id, { deletedAt: hidden ? now.getTime() : null, updatedAt: now.getTime() })
  })
}
