// Workout session edits as pure functions (PRD 6.3–6.6). Each returns a new session object.
import type { SessionExercise, SessionSet, WorkoutSession } from '../db/types.ts'
import type { RestTimer } from './restTimer.ts'
import { startTimer } from './restTimer.ts'
import { joinWithNext, leaveSuperset, moveInSupersets, normalizeSupersets, supersetTurn } from './superset.ts'

/** The values a new set can copy from an earlier one (or a target). */
export type SetValues = Pick<SessionSet, 'weightKg' | 'reps'> & Partial<Pick<SessionSet, 'durationSeconds' | 'distanceM' | 'isDrop'>>

export function newSet(id: string, from?: SetValues): SessionSet {
  return {
    id,
    weightKg: from?.weightKg ?? null,
    reps: from?.reps ?? null,
    done: false,
    isWarmup: false,
    isDrop: from?.isDrop ?? false,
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

/** A drop belongs to the working set above it; without one it becomes a working set itself. */
function fixDrops(sets: readonly SessionSet[]): SessionSet[] {
  let hasParent = false
  return sets.map((set) => {
    if (set.isDrop && hasParent) return set
    hasParent = !set.isWarmup
    return set.isDrop ? { ...set, isDrop: false } : set
  })
}

/** Whether the set may become a drop: there is a working set (with or without drops) above it. */
export function canBeDrop(sets: readonly SessionSet[], setId: string): boolean {
  const above = sets[sets.findIndex((set) => set.id === setId) - 1]
  return above !== undefined && !above.isWarmup
}

/**
 * Adds a drop below a set and the drops it already has: the same weight, for the user to
 * lower, and no reps yet.
 */
export function addDrop(session: WorkoutSession, exerciseId: string, setId: string, dropId: string): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => {
    const index = exercise.sets.findIndex((set) => set.id === setId)
    if (index < 0 || exercise.sets[index]!.isWarmup) return exercise
    let at = index + 1
    while (exercise.sets[at]?.isDrop) at += 1
    const drop = newSet(dropId, { weightKg: exercise.sets[at - 1]!.weightKg, reps: null, isDrop: true })
    return { ...exercise, sets: [...exercise.sets.slice(0, at), drop, ...exercise.sets.slice(at)] }
  })
}

/** Adds a set that copies the weight and reps (or duration and distance) of the exercise's last set that is no drop. */
export function addSet(session: WorkoutSession, exerciseId: string, setId: string): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => ({
    ...exercise,
    sets: [...exercise.sets, newSet(setId, exercise.sets.findLast((set) => !set.isDrop))],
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
    sets: fixDrops(exercise.sets.map((set) => (set.id === setId ? { ...set, ...patch } : set))),
  }))
}

/** Removes a set together with its drops; removing a drop leaves the set alone. */
export function removeSet(session: WorkoutSession, exerciseId: string, setId: string): WorkoutSession {
  return mapExercise(session, exerciseId, (exercise) => {
    const index = exercise.sets.findIndex((set) => set.id === setId)
    if (index < 0) return exercise
    let end = index + 1
    if (!exercise.sets[index]!.isDrop) while (exercise.sets[end]?.isDrop) end += 1
    return { ...exercise, sets: [...exercise.sets.slice(0, index), ...exercise.sets.slice(end)] }
  })
}

/**
 * Marks a set done (or not done). Marking it done starts the exercise's rest timer, unless
 * the next thing to do comes without rest: a drop of this set, or another exercise of the
 * superset. Then a timer that still runs stops.
 */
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
  if (!done) return next
  const following = exercise.sets[exercise.sets.indexOf(set) + 1]
  const dropFollows = following !== undefined && following.isDrop && !following.done
  const othersTurn = !set.isWarmup && supersetTurn(next.exercises, exercise.supersetId) !== null
  if (dropFollows || othersTurn) return { ...next, restTimer: null }
  return exercise.restSeconds > 0 ? { ...next, restTimer: startTimer(exercise.restSeconds * 1000, now) } : next
}

/**
 * "Same as last time" (docs/ux-refinement-plan-batch-3.md, Q1): replaces the exercise's sets
 * with last time's working sets, their values only (weight, reps, duration, distance, drop or not), not done. Once a set of the exercise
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
  return { ...session, exercises: normalizeSupersets(session.exercises.filter((e) => e.id !== exerciseId)) }
}

export function moveExercise(
  session: WorkoutSession,
  exerciseId: string,
  direction: -1 | 1,
): WorkoutSession {
  return { ...session, exercises: moveInSupersets(session.exercises, exerciseId, direction) }
}

/** Superset with the exercise below (docs/drop-set-superset-plan.md, section 4). */
export function joinExercise(session: WorkoutSession, exerciseId: string, newSupersetId: string): WorkoutSession {
  return { ...session, exercises: joinWithNext(session.exercises, exerciseId, newSupersetId) }
}

export function releaseExercise(session: WorkoutSession, exerciseId: string): WorkoutSession {
  return { ...session, exercises: leaveSuperset(session.exercises, exerciseId) }
}

export function setRestTimer(session: WorkoutSession, restTimer: RestTimer | null): WorkoutSession {
  return { ...session, restTimer }
}
