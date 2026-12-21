import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from './builtInExercises.ts'
import { db } from './db.ts'
import {
  createExercise,
  deleteExercise,
  listAlternatives,
  listExercises,
  setExerciseHidden,
  secondaryMusclesOf,
  updateExercise,
} from './exercises.ts'
import type { ExerciseInput } from './exercises.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

const own = {
  name: 'Cable Pullover',
  muscleGroup: 'back',
  equipment: 'cable',
  type: 'weighted',
  secondaryMuscles: ['chest', 'triceps'],
} as const satisfies ExerciseInput

describe('built-in exercises', () => {
  it('have unique keys and names', () => {
    const keys = BUILT_IN_EXERCISES.map((e) => e.key)
    const names = BUILT_IN_EXERCISES.map((e) => e.name.toLowerCase())
    expect(new Set(keys).size).toBe(keys.length)
    expect(new Set(names).size).toBe(names.length)
    expect(keys.length).toBeGreaterThanOrEqual(60)
  })

  it('are stored once, also after reopening', async () => {
    expect(await db.exercises.count()).toBe(BUILT_IN_EXERCISES.length)
    db.close()
    await db.open()
    expect(await db.exercises.count()).toBe(BUILT_IN_EXERCISES.length)
  })

  it('a hidden one is not re-added and can be shown again', async () => {
    const bench = await db.exercises.where('builtInKey').equals('bench-press').first()
    await setExerciseHidden(bench!.id, true)
    db.close()
    await db.open()
    expect(await db.exercises.count()).toBe(BUILT_IN_EXERCISES.length)
    expect((await listExercises()).some((e) => e.id === bench!.id)).toBe(false)
    expect((await listExercises({ includeHidden: true })).some((e) => e.id === bench!.id)).toBe(true)
    await setExerciseHidden(bench!.id, false)
    expect((await listExercises()).some((e) => e.id === bench!.id)).toBe(true)
  })

  it('cannot be edited or deleted', async () => {
    const bench = await db.exercises.where('builtInKey').equals('bench-press').first()
    await expect(updateExercise(bench!.id, own)).rejects.toThrow()
    await expect(deleteExercise(bench!.id)).rejects.toThrow()
  })

  it('have alternatives, closest first, without hidden ones', async () => {
    const keys = async () => (await listAlternatives('bench-press')).map((e) => e.builtInKey)
    expect(await keys()).toEqual(['dumbbell-bench-press', 'machine-chest-press', 'push-up'])
    const machine = await db.exercises.where('builtInKey').equals('machine-chest-press').first()
    await setExerciseHidden(machine!.id, true)
    expect(await keys()).toEqual(['dumbbell-bench-press', 'push-up'])
    expect(await listAlternatives(null)).toEqual([])
  })
})

describe('own exercises', () => {
  it('are created, edited, listed by name and soft-deleted', async () => {
    const id = await createExercise(own)
    await updateExercise(id, { ...own, name: 'Cable Pull-Over' })
    const list = await listExercises()
    expect(list.find((e) => e.id === id)?.name).toBe('Cable Pull-Over')
    const names = list.map((e) => e.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })))

    await deleteExercise(id)
    expect((await listExercises({ includeHidden: true })).some((e) => e.id === id)).toBe(false)
    expect((await db.exercises.get(id))?.deletedAt).not.toBeNull()
    await expect(setExerciseHidden(id, true)).rejects.toThrow()
  })
})

describe('secondary muscles (schema v9)', () => {
  it('are stored for own exercises and changed when edited', async () => {
    const id = await createExercise(own)
    expect(secondaryMusclesOf((await db.exercises.get(id))!)).toEqual(['chest', 'triceps'])
    await updateExercise(id, { ...own, secondaryMuscles: [] })
    expect(secondaryMusclesOf((await db.exercises.get(id))!)).toEqual([])
  })

  it('come from the guide for built-in exercises, which store none', async () => {
    const bench = (await db.exercises.where('builtInKey').equals('bench-press').first())!
    expect(bench.secondaryMuscles).toEqual([])
    expect(secondaryMusclesOf(bench)).toEqual(['triceps'])
  })
})
