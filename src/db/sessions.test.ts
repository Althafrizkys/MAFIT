import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { addDay, addExerciseRow, setScheduleMode } from '../domain/routineEdit.ts'
import { addSet, toggleSetDone, updateSet } from '../domain/sessionEdit.ts'
import { db } from './db.ts'
import { createRoutine, updateRoutine } from './routines.ts'
import {
  completeRestTimer,
  deleteSession,
  discardSession,
  finishSession,
  getActiveSession,
  getLastFinishedSession,
  getLastPerformance,
  listFinishedSessionsWithExercise,
  listFinishedSessions,
  startSession,
  toSessionExercise,
  updateSession,
} from './sessions.ts'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

async function builtIn(key: string) {
  return (await db.exercises.where('builtInKey').equals(key).first())!
}

/** A rotation routine: Push (bench 3 × 8 @ 60 kg, rest 120 s), Rest, Legs. */
async function rotationRoutine() {
  const bench = await builtIn('bench-press')
  const id = await createRoutine('PPL')
  await updateRoutine(id, (r) => {
    let next = setScheduleMode(r, 'rotation')
    next = addDay(next, { id: 'push', name: 'Push', isRest: false, exercises: [] })
    next = addDay(next, { id: 'rest', name: 'Rest', isRest: true, exercises: [] })
    next = addDay(next, { id: 'legs', name: 'Legs', isRest: false, exercises: [] })
    return addExerciseRow(next, 'push', {
      id: 'row1',
      exerciseId: bench.id,
      targetSets: 3,
      targetReps: 8,
      targetWeightKg: 60,
      restSeconds: 120,
      targetDurationSeconds: null,
      targetDistanceM: null,
      supersetId: null,
    })
  })
  return (await db.routines.get(id))!
}

describe('starting a workout', () => {
  it('copies the routine day with pre-filled sets', async () => {
    const routine = await rotationRoutine()
    const id = await startSession(
      { title: 'Push', routine, day: routine.days[0] },
      new Date(2026, 10, 23, 18, 0),
    )
    const session = (await db.workoutSessions.get(id))!
    expect(session).toMatchObject({
      title: 'Push',
      routineName: 'PPL',
      dayId: 'push',
      status: 'active',
      date: '2026-11-23',
      restTimer: null,
    })
    expect(session.exercises).toHaveLength(1)
    expect(session.exercises[0]).toMatchObject({ name: 'Bench Press', type: 'weighted', restSeconds: 120 })
    expect(session.exercises[0]?.sets.map((s) => [s.weightKg, s.reps, s.done])).toEqual([
      [60, 8, false],
      [60, 8, false],
      [60, 8, false],
    ])
    expect(session.exerciseIds).toEqual([session.exercises[0]!.exerciseId])
  })

  it('only one workout can be active', async () => {
    const first = await startSession({ title: 'Workout' })
    const second = await startSession({ title: 'Other' })
    expect(second).toBe(first)
    expect(await db.workoutSessions.count()).toBe(1)
  })
})

describe('editing a workout', () => {
  it('quick successive edits all land (typing then tapping done)', async () => {
    const bench = await builtIn('bench-press')
    const id = await startSession({ title: 'Workout' })
    const exercise = toSessionExercise(bench)
    await updateSession(id, (s) => ({ ...s, exercises: [exercise] }))
    const setId = exercise.sets[0]!.id
    await Promise.all([
      updateSession(id, (s) => updateSet(s, exercise.id, setId, { weightKg: 70 })),
      updateSession(id, (s) => updateSet(s, exercise.id, setId, { reps: 5 })),
      updateSession(id, (s) => toggleSetDone(s, exercise.id, setId, 1_000)),
      updateSession(id, (s) => addSet(s, exercise.id, 'second')),
    ])
    const session = (await db.workoutSessions.get(id))!
    expect(session.exercises[0]?.sets[0]).toMatchObject({ weightKg: 70, reps: 5, done: true })
    expect(session.exercises[0]?.sets[1]).toMatchObject({ id: 'second', weightKg: 70, reps: 5, done: false })
    expect(session.restTimer?.status).toBe('running')
  })

  it('the rest timer completes exactly once', async () => {
    const id = await startSession({ title: 'Workout' })
    await updateSession(id, (s) => ({ ...s, restTimer: { status: 'running', endsAt: 5_000, durationMs: 5_000 } }))
    expect(await completeRestTimer(id, 5_000, 4_999)).toBe(false)
    const results = await Promise.all([completeRestTimer(id, 5_000, 5_000), completeRestTimer(id, 5_000, 5_000)])
    expect(results.filter(Boolean)).toHaveLength(1)
    expect((await db.workoutSessions.get(id))?.restTimer).toBeNull()
  })

  it('a timer restarted meanwhile is not cleared by an old completion', async () => {
    const id = await startSession({ title: 'Workout' })
    await updateSession(id, (s) => ({ ...s, restTimer: { status: 'running', endsAt: 9_000, durationMs: 5_000 } }))
    expect(await completeRestTimer(id, 5_000, 6_000)).toBe(false)
    expect((await db.workoutSessions.get(id))?.restTimer).not.toBeNull()
  })
})

describe('finishing a workout', () => {
  it('finishes, clears the timer and moves the rotation past the trained day', async () => {
    const routine = await rotationRoutine()
    const id = await startSession({ title: 'Push', routine, day: routine.days[0] })
    await updateSession(id, (s) => ({ ...s, restTimer: { status: 'running', endsAt: 1, durationMs: 1000 } }))
    await finishSession(id, new Date(5_000_000))
    const session = (await db.workoutSessions.get(id))!
    expect(session).toMatchObject({ status: 'finished', endedAt: 5_000_000, restTimer: null })
    expect(await getActiveSession()).toBeUndefined()
    expect((await db.routines.get(routine.id))?.nextDayIndex).toBe(1)
  })

  it('weekly routines keep no pointer', async () => {
    const routine = await rotationRoutine()
    await updateRoutine(routine.id, (r) => setScheduleMode(r, 'weekly'))
    const weekly = (await db.routines.get(routine.id))!
    const id = await startSession({ title: 'Push', routine: weekly, day: weekly.days[0] })
    await finishSession(id)
    expect((await db.routines.get(routine.id))?.nextDayIndex).toBe(0)
  })

  it('discard removes only an active workout; delete removes from history', async () => {
    const active = await startSession({ title: 'Workout' })
    await discardSession(active)
    expect(await db.workoutSessions.count()).toBe(0)

    const done = await startSession({ title: 'Workout' })
    await finishSession(done)
    await discardSession(done)
    expect(await db.workoutSessions.count()).toBe(1)
    await deleteSession(done)
    expect(await db.workoutSessions.count()).toBe(0)
  })
})

describe('history', () => {
  it('last performance skips warm-ups, unfinished sets and the current workout', async () => {
    const bench = await builtIn('bench-press')
    async function logWorkout(at: number, sets: [number, number, boolean, boolean][]) {
      const id = await startSession({ title: 'Workout' }, new Date(at))
      const exercise = { ...toSessionExercise(bench), sets: [] as ReturnType<typeof toSessionExercise>['sets'] }
      exercise.sets = sets.map(([weightKg, reps, done, isWarmup], i) => ({
        id: `s${i}`,
        weightKg,
        reps,
        done,
        isWarmup,
        isDrop: false,
        rir: null,
        rpe: null,
        notes: '',
        durationSeconds: null,
        distanceM: null,
      }))
      await updateSession(id, (s) => ({ ...s, exercises: [exercise] }))
      await finishSession(id, new Date(at + 1000))
      return id
    }
    const day = (d: number) => new Date(2026, 10, d, 18, 0).getTime()
    await logWorkout(day(20), [[60, 8, true, false]])
    await logWorkout(day(21), [
      [20, 10, true, true],
      [65, 6, true, false],
      [65, 5, false, false],
    ])
    await logWorkout(day(22), [[70, 3, false, false]])

    expect(await getLastPerformance(bench.id)).toEqual({
      date: '2026-11-21',
      sets: [{ weightKg: 65, reps: 6, durationSeconds: null, distanceM: null, isDrop: false }],
    })
    const current = await startSession({ title: 'Now' })
    expect((await getLastPerformance(bench.id, current))?.sets).toEqual([{ weightKg: 65, reps: 6, durationSeconds: null, distanceM: null, isDrop: false }])
    expect(await getLastPerformance('unknown')).toBeNull()
    expect((await listFinishedSessions()).map((s) => s.startedAt)).toEqual([day(22), day(21), day(20)])
    // The active workout started later, but only finished ones count.
    expect((await getLastFinishedSession())?.startedAt).toBe(day(22))
    // Records read every finished workout with the exercise, never the active one.
    expect((await listFinishedSessionsWithExercise(bench.id)).length).toBe(3)
    expect(await listFinishedSessionsWithExercise('unknown')).toEqual([])
  })
})

describe('timed and cardio exercises', () => {
  it('pre-fills duration and distance from the routine target; cardio has no rest by default', async () => {
    const plank = await builtIn('plank')
    const run = await builtIn('running')
    const row = {
      id: 'r',
      exerciseId: plank.id,
      targetSets: 3,
      targetReps: 8,
      targetWeightKg: 5,
      restSeconds: 60,
      targetDurationSeconds: 45,
      targetDistanceM: null,
      supersetId: null,
    }
    const timed = toSessionExercise(plank, row)
    expect(timed.sets.map((s) => [s.weightKg, s.reps, s.durationSeconds, s.distanceM])).toEqual([
      [5, null, 45, null],
      [5, null, 45, null],
      [5, null, 45, null],
    ])
    expect(timed.targetDurationSeconds).toBe(45)

    const cardio = toSessionExercise(run, { ...row, exerciseId: run.id, targetSets: 1, targetDurationSeconds: 1800, targetDistanceM: 5000, supersetId: null })
    expect(cardio.sets.map((s) => [s.weightKg, s.reps, s.durationSeconds, s.distanceM])).toEqual([[null, null, 1800, 5000]])

    expect(toSessionExercise(run).restSeconds).toBe(0)
    expect(toSessionExercise(plank).restSeconds).toBe(90)
  })

  it('last performance keeps duration and distance', async () => {
    const run = await builtIn('running')
    const id = await startSession({ title: 'Run' }, new Date(2026, 11, 17, 7))
    const exercise = toSessionExercise(run)
    exercise.sets = [{ ...exercise.sets[0]!, durationSeconds: 1800, distanceM: 5000, done: true }]
    await updateSession(id, (s) => ({ ...s, exercises: [exercise] }))
    await finishSession(id, new Date(2026, 11, 17, 8))
    expect((await getLastPerformance(run.id))?.sets).toEqual([
      { weightKg: null, reps: 0, durationSeconds: 1800, distanceM: 5000, isDrop: false },
    ])
  })
})

describe('default rest from Settings (PRD 13.34)', () => {
  it('is used for an exercise without a routine target, but never for cardio', async () => {
    const bench = await builtIn('bench-press')
    expect(toSessionExercise(bench).restSeconds).toBe(90)
    expect(toSessionExercise(bench, undefined, 120).restSeconds).toBe(120)
    expect(toSessionExercise({ ...bench, type: 'cardio' }, undefined, 120).restSeconds).toBe(0)
  })
})
