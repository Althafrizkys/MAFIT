import { isDurationType } from '../domain/exercises.ts'
import type { ExerciseType } from '../domain/exercises.ts'
import { nextRotationIndex } from '../domain/schedule.ts'
import { newSet } from '../domain/sessionEdit.ts'
import { normalizeSupersets } from '../domain/superset.ts'
import { isWorkingSet } from '../domain/workout.ts'
import { toLocalDateString } from '../lib/date.ts'
import { db } from './db.ts'
import type {
  Exercise,
  Routine,
  RoutineDay,
  RoutineExercise,
  SessionExercise,
  WorkoutSession,
} from './types.ts'

export const DEFAULT_SESSION_REST_SECONDS = 90

/**
 * Default rest between sets: none for cardio (docs/exercise-types-plan.md, 2.1); otherwise
 * `seconds`, the choice in Settings (PRD 13.34).
 */
export function defaultRestSeconds(type: ExerciseType, seconds: number = DEFAULT_SESSION_REST_SECONDS): number {
  return type === 'cardio' ? 0 : seconds
}

export async function getActiveSession(): Promise<WorkoutSession | undefined> {
  return db.workoutSessions.where('status').equals('active').first()
}

/** Keeps the derived fields in step with the exercises on every save. */
function withDerived(session: WorkoutSession, now: number): WorkoutSession {
  return {
    ...session,
    exerciseIds: [...new Set(session.exercises.map((e) => e.exerciseId))],
    updatedAt: now,
  }
}

/**
 * A session exercise copied from the exercise (and the routine target, if any).
 * From a routine: one set per target set, pre-filled with the target weight and reps.
 * Otherwise: one empty set.
 */
export function toSessionExercise(
  exercise: Exercise,
  target?: RoutineExercise,
  restSeconds: number = DEFAULT_SESSION_REST_SECONDS,
): SessionExercise {
  const setCount = target ? Math.max(1, target.targetSets) : 1
  return {
    id: crypto.randomUUID(),
    exerciseId: exercise.id,
    name: exercise.name,
    type: exercise.type,
    restSeconds: target?.restSeconds ?? defaultRestSeconds(exercise.type, restSeconds),
    targetSets: target?.targetSets ?? null,
    targetReps: target?.targetReps ?? null,
    targetWeightKg: target?.targetWeightKg ?? null,
    targetDurationSeconds: target?.targetDurationSeconds ?? null,
    targetDistanceM: target?.targetDistanceM ?? null,
    supersetId: target?.supersetId ?? null,
    sets: Array.from({ length: setCount }, () =>
      newSet(crypto.randomUUID(), target ? targetSetValues(exercise.type, target) : undefined),
    ),
  }
}

/** A routine target as the values of a pre-filled set. */
function targetSetValues(type: ExerciseType, target: RoutineExercise) {
  if (!isDurationType(type)) return { weightKg: target.targetWeightKg, reps: target.targetReps }
  return {
    weightKg: type === 'timed' ? target.targetWeightKg : null,
    reps: null,
    durationSeconds: target.targetDurationSeconds,
    distanceM: type === 'cardio' ? target.targetDistanceM : null,
  }
}

/**
 * Starts a workout. Only one can be active: if one already is, its id is returned and
 * nothing new is created.
 */
export async function startSession(
  input: { title: string; routine?: Routine; day?: RoutineDay },
  now: Date = new Date(),
): Promise<string> {
  return db.transaction('rw', db.workoutSessions, db.exercises, async () => {
    const active = await getActiveSession()
    if (active) return active.id

    const rows = input.day && !input.day.isRest ? input.day.exercises : []
    const found = await db.exercises.bulkGet(rows.map((row) => row.exerciseId))
    const exercises: SessionExercise[] = []
    rows.forEach((row, i) => {
      const exercise = found[i]
      if (exercise) exercises.push(toSessionExercise(exercise, row))
    })

    const timestamp = now.getTime()
    const session: WorkoutSession = {
      id: crypto.randomUUID(),
      routineId: input.routine?.id ?? null,
      dayId: input.day?.id ?? null,
      title: input.title,
      routineName: input.routine?.name ?? null,
      date: toLocalDateString(now),
      startedAt: timestamp,
      endedAt: null,
      status: 'active',
      exerciseIds: [],
      // An exercise that no longer exists may leave its superset partner alone.
      exercises: normalizeSupersets(exercises),
      restTimer: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    await db.workoutSessions.add(withDerived(session, timestamp))
    return session.id
  })
}

/**
 * Applies `update` to the stored session inside one transaction. Edits made in quick
 * succession (typing, then tapping done) run one after another on fresh data, so they
 * never overwrite each other. Does nothing if the session no longer exists.
 */
export async function updateSession(
  id: string,
  update: (session: WorkoutSession) => WorkoutSession,
  now: number = Date.now(),
): Promise<void> {
  await db.transaction('rw', db.workoutSessions, async () => {
    const session = await db.workoutSessions.get(id)
    if (!session) return
    await db.workoutSessions.put(withDerived({ ...update(session), id: session.id }, now))
  })
}

/**
 * Finishes the workout. In Rotation mode the routine moves on to the day after the one
 * that was trained.
 */
export async function finishSession(id: string, now: Date = new Date()): Promise<void> {
  const timestamp = now.getTime()
  await db.transaction('rw', db.workoutSessions, db.routines, async () => {
    const session = await db.workoutSessions.get(id)
    if (!session || session.status !== 'active') return
    await db.workoutSessions.put(
      withDerived({ ...session, status: 'finished', endedAt: timestamp, restTimer: null }, timestamp),
    )
    if (!session.routineId || !session.dayId) return
    const routine = await db.routines.get(session.routineId)
    if (!routine || routine.deletedAt !== null || routine.scheduleMode !== 'rotation') return
    const index = routine.days.findIndex((day) => day.id === session.dayId)
    if (index < 0) return
    await db.routines.put({
      ...routine,
      nextDayIndex: nextRotationIndex(index, routine.days.length),
      updatedAt: timestamp,
    })
  })
}

/** Throws away the active workout. */
export async function discardSession(id: string): Promise<void> {
  await db.transaction('rw', db.workoutSessions, async () => {
    const session = await db.workoutSessions.get(id)
    if (session?.status === 'active') await db.workoutSessions.delete(id)
  })
}

/** Deletes a finished workout from history (hard delete). */
export async function deleteSession(id: string): Promise<void> {
  await db.workoutSessions.delete(id)
}

/**
 * Clears a running rest timer that has reached `expectedEndsAt`. Returns true only for
 * the one caller that actually cleared it, so "rest over" is signalled exactly once even
 * if several screens or tabs notice at the same time.
 */
export async function completeRestTimer(
  id: string,
  expectedEndsAt: number,
  now: number = Date.now(),
): Promise<boolean> {
  return db.transaction('rw', db.workoutSessions, async () => {
    const session = await db.workoutSessions.get(id)
    const timer = session?.restTimer
    if (!session || session.status !== 'active' || timer?.status !== 'running') return false
    if (timer.endsAt !== expectedEndsAt || now < timer.endsAt) return false
    await db.workoutSessions.put({ ...session, restTimer: null, updatedAt: now })
    return true
  })
}

export type LastPerformance = {
  date: string
  sets: {
    weightKg: number | null
    reps: number
    durationSeconds: number | null
    distanceM: number | null
    isDrop: boolean
  }[]
}

/**
 * Working sets of the most recent finished workout that has any for this exercise.
 * Warm-ups and sets not done are left out.
 */
export async function getLastPerformance(
  exerciseId: string,
  excludeSessionId?: string,
): Promise<LastPerformance | null> {
  const sessions = await db.workoutSessions.where('exerciseIds').equals(exerciseId).toArray()
  const finished = sessions
    .filter((s) => s.status === 'finished' && s.id !== excludeSessionId)
    .sort((a, b) => b.startedAt - a.startedAt)
  for (const session of finished) {
    const sets = session.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets)
      .filter(isWorkingSet)
    if (sets.length > 0) {
      return {
        date: session.date,
        sets: sets.map((s) => ({
          weightKg: s.weightKg,
          reps: s.reps ?? 0,
          durationSeconds: s.durationSeconds ?? null,
          distanceM: s.distanceM ?? null,
          isDrop: s.isDrop ?? false,
        })),
      }
    }
  }
  return null
}

/** Finished workouts, newest first. */
export async function listFinishedSessions(): Promise<WorkoutSession[]> {
  const sessions = await db.workoutSessions.where('status').equals('finished').toArray()
  return sessions.sort((a, b) => b.startedAt - a.startedAt)
}

/** The finished workout that started last (Home, "last workout"), or undefined. */
export async function getLastFinishedSession(): Promise<WorkoutSession | undefined> {
  return db.workoutSessions
    .orderBy('startedAt')
    .reverse()
    .filter((s) => s.status === 'finished')
    .first()
}

/** Finished workouts that include this exercise (any order); for records and charts. */
export async function listFinishedSessionsWithExercise(exerciseId: string): Promise<WorkoutSession[]> {
  const sessions = await db.workoutSessions.where('exerciseIds').equals(exerciseId).toArray()
  return sessions.filter((s) => s.status === 'finished')
}
