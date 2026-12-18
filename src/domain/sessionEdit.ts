// Workout session edits as pure functions (PRD 6.3–6.6). Each returns a new session object.
import type { SessionExercise, SessionSet, WorkoutSession } from '../db/types.ts'
import { moveItem } from './listOrder.ts'
import type { RestTimer } from './restTimer.ts'
import { startTimer } from './restTimer.ts'

/** The values a new set can copy from an earlier one (or a target). */
export type SetValues = Pick<SessionSet, 'weightKg' | 'reps'> & Partial<Pick<SessionSet, 'durationSeconds' | 'distanceM'>>

export function newSet(id: string, from?: SetValues): SessionSet {
  return {
    id,
    weightKg: from?.weightKg ?? null,
    reps: from?.reps ?? null,
    done: false,
    isWarmup: false,
    rir: null,
    rpe: null,
    notes: '',
    durationSeconds: from?.durationSeconds ?? null,
    distanceM: from?.distanceM ?? null,
  }
}

function mapExercise(
  session: WorkoutSession,
  exerciseId: string,
  change: (exercise: SessionExercise) => SessionExercise,
): WorkoutSession {
  return {
    ...session,
    exercises: session.exercises.map((e) => (e.id === exerciseId ? change(e) : e)),
  }
}

/** Adds a set that copies the weight and reps (or duration and distance) of the exercise's last set. */
export function addSet(session: WorkoutSession, exerciseId: string, setId: string): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => ({
    ...exercise,
    sets: [...exercise.sets, newSet(setId, exercise.sets.at(-1))],
  }))
}

export type SetPatch = Partial<Omit<SessionSet, 'id'>>

export function updateSet(
  session: WorkoutSession,
  exerciseId: string,
  setId: string,
  patch: SetPatch,
): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => ({
    ...exercise,
    sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...patch } : set)),
  }))
}

export function removeSet(session: WorkoutSession, exerciseId: string, setId: string): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => ({
    ...exercise,
    sets: exercise.sets.filter((set) => set.id !== setId),
  }))
}

/** Marks a set done (or not done). Marking it done starts the exercise's rest timer. */
export function toggleSetDone(
  session: WorkoutSession,
  exerciseId: string,
  setId: string,
  now: number,
): WorkoutSession {
  const exercise = session.exercises.find((e) => e.id === exerciseId)
  const set = exercise?.sets.find((s) => s.id === setId)
  if (!exercise || !set) return session
  const done = !set.done
  const next = updateSet(session, exerciseId, setId, { done })
  return done && exercise.restSeconds > 0
    ? { ...next, restTimer: startTimer(exercise.restSeconds * 1000, now) }
    : next
}

/**
 * "Same as last time" (docs/ux-refinement-plan-batch-3.md, Q1): replaces the exercise's sets
 * with last time's working sets, their values only (weight, reps, duration, distance), not done. Once a set of the exercise
 * is done nothing changes, so finished work is never overwritten.
 */
export function copyLastSets(
  session: WorkoutSession,
  exerciseId: string,
  lastSets: readonly SetValues[],
  newId: () => string,
): WorkoutSession {
  const exercise = session.exercises.find((e) => e.id === exerciseId)
  if (!exercise || lastSets.length === 0 || exercise.sets.some((set) => set.done)) return session
  return mapExercise(session, exerciseId, (e) => ({
    ...e,
    sets: lastSets.map((set) => newSet(newId(), set)),
  }))
}

export function addExercise(session: WorkoutSession, exercise: SessionExercise): WorkoutSession {
  return { ...session, exercises: [...session.exercises, exercise] }
}

export function removeExercise(session: WorkoutSession, exerciseId: string): WorkoutSession {
  return { ...session, exercises: session.exercises.filter((e) => e.id !== exerciseId) }
}

export function moveExercise(
  session: WorkoutSession,
  exerciseId: string,
  direction: -1 | 1,
): WorkoutSession {
  return { ...session, exercises: moveItem(session.exercises, exerciseId, direction) }
}

export function setRestTimer(session: WorkoutSession, restTimer: RestTimer | null): WorkoutSession {
  return { ...session, restTimer }
}
