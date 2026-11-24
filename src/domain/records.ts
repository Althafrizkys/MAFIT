// Personal records, estimated 1RM and session comparison (PRD 6.7–6.9, 11.7;
// docs/phase-4-plan.md, Q2–Q4 and decisions A–D). Pure functions over workout history:
// records are computed, never stored, so editing or deleting a workout updates them.
import type { ExerciseType } from './exercises.ts'
import { isWorkingSet } from './workout.ts'
import type { SetLike } from './workout.ts'

/** Epley is used only up to this many reps; above it the estimate drifts too far (Q2). */
export const MAX_REPS_FOR_ONE_REP_MAX = 12

/**
 * Estimated 1RM (Epley): weight × (1 + reps / 30). One rep is the weight itself.
 * Null for bodyweight exercises, no weight, or more than 12 reps.
 */
export function estimateOneRepMax(weightKg: number | null, reps: number, type: ExerciseType = 'weighted'): number | null {
  if (type === 'bodyweight' || weightKg === null || weightKg <= 0) return null
  if (reps < 1 || reps > MAX_REPS_FOR_ONE_REP_MAX) return null
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30)
}

export type WorkingSet = { weightKg: number | null; reps: number }

/** One finished workout as far as one exercise is concerned. */
export type ExerciseSession = {
  sessionId: string
  date: string
  startedAt: number
  sets: WorkingSet[]
  /** Heaviest working set; for bodyweight the extra load (null when none was used). */
  topWeightKg: number | null
  totalReps: number
  volumeKg: number
  maxReps: number
  bestOneRepMax: number | null
}

type SessionLike = {
  id: string
  date: string
  startedAt: number
  status: 'active' | 'finished'
  exercises: readonly { exerciseId: string; sets: readonly SetLike[] }[]
}

/**
 * Finished workouts that have working sets for this exercise, oldest first. An exercise
 * added twice to one workout counts as one entry with all its sets.
 */
export function exerciseHistory(
  sessions: readonly SessionLike[],
  exerciseId: string,
  type: ExerciseType,
): ExerciseSession[] {
  const history: ExerciseSession[] = []
  for (const session of sessions) {
    if (session.status !== 'finished') continue
    const sets: WorkingSet[] = session.exercises
      .filter((e) => e.exerciseId === exerciseId)
      .flatMap((e) => e.sets)
      .filter(isWorkingSet)
      .map((s) => ({ weightKg: s.weightKg, reps: s.reps ?? 0 }))
    if (sets.length === 0) continue
    const weights = sets.map((s) => s.weightKg).filter((w): w is number => w !== null && w > 0)
    const oneRepMaxes = sets
      .map((s) => estimateOneRepMax(s.weightKg, s.reps, type))
      .filter((v): v is number => v !== null)
    history.push({
      sessionId: session.id,
      date: session.date,
      startedAt: session.startedAt,
      sets,
      topWeightKg: weights.length > 0 ? Math.max(...weights) : null,
      totalReps: sets.reduce((sum, s) => sum + s.reps, 0),
      volumeKg: sets.reduce((sum, s) => sum + (s.weightKg ?? 0) * s.reps, 0),
      maxReps: Math.max(...sets.map((s) => s.reps)),
      bestOneRepMax: oneRepMaxes.length > 0 ? Math.max(...oneRepMaxes) : null,
    })
  }
  return history.sort((a, b) => a.startedAt - b.startedAt)
}

export type PrKind = 'weight' | 'reps' | 'oneRepMax'

/** A record broken in one workout. Each kind is reported at most once per workout. */
export type PrEvent = {
  kind: PrKind
  sessionId: string
  date: string
  /** The set that broke it, by position among the workout's working sets. */
  setIndex: number
  weightKg: number | null
  reps: number
  /** kg for weight and 1RM, reps for reps. */
  value: number
}

export type CurrentRecords = {
  weight: { weightKg: number; reps: number; date: string } | null
  /** Most reps in one working set (with its weight). */
  reps: { reps: number; weightKg: number | null; date: string } | null
  oneRepMax: { value: number; weightKg: number; reps: number; date: string } | null
}

/**
 * More reps than ever at this weight or heavier (Q3). Only for a weight lifted before:
 * a first lift at a new, heavier weight is a weight record, not a reps record.
 * Bodyweight exercises compare reps only.
 */
function beatsReps(set: WorkingSet, earlier: readonly WorkingSet[], type: ExerciseType): boolean {
  if (type === 'bodyweight') return earlier.every((e) => e.reps < set.reps)
  const weight = set.weightKg ?? 0
  const comparable = earlier.filter((e) => (e.weightKg ?? 0) >= weight)
  return comparable.length > 0 && comparable.every((e) => e.reps < set.reps)
}

/**
 * Current records and the history of broken records. The first workout only sets the
 * baseline: a record is "broken" only when there was one before (decision C).
 */
export function personalRecords(
  history: readonly ExerciseSession[],
  type: ExerciseType,
): { current: CurrentRecords; events: PrEvent[] } {
  const current: CurrentRecords = { weight: null, reps: null, oneRepMax: null }
  const events: PrEvent[] = []
  const earlier: WorkingSet[] = []

  for (const session of history) {
    const best: Partial<Record<PrKind, PrEvent>> = {}
    session.sets.forEach((set, setIndex) => {
      const base = { sessionId: session.sessionId, date: session.date, setIndex, weightKg: set.weightKg, reps: set.reps }
      const hasEarlier = earlier.length > 0

      const weight = set.weightKg ?? 0
      if (weight > 0 && hasEarlier && weight > (current.weight?.weightKg ?? 0) && weight > (best.weight?.value ?? 0)) {
        best.weight = { ...base, kind: 'weight', value: weight }
      }
      const oneRepMax = estimateOneRepMax(set.weightKg, set.reps, type)
      if (
        oneRepMax !== null &&
        hasEarlier &&
        oneRepMax > (current.oneRepMax?.value ?? 0) &&
        oneRepMax > (best.oneRepMax?.value ?? 0)
      ) {
        best.oneRepMax = { ...base, kind: 'oneRepMax', value: oneRepMax }
      }
      if (hasEarlier && beatsReps(set, earlier, type) && set.reps > (best.reps?.reps ?? 0)) {
        best.reps = { ...base, kind: 'reps', value: set.reps }
      }
    })
    for (const kind of ['weight', 'reps', 'oneRepMax'] as const) {
      const event = best[kind]
      if (event) events.push(event)
    }

    // Update the current records with every set of this workout.
    for (const set of session.sets) {
      const weight = set.weightKg ?? 0
      if (weight > 0 && weight > (current.weight?.weightKg ?? 0)) {
        current.weight = { weightKg: weight, reps: set.reps, date: session.date }
      }
      if (set.reps > (current.reps?.reps ?? 0)) {
        current.reps = { reps: set.reps, weightKg: set.weightKg, date: session.date }
      }
      const oneRepMax = estimateOneRepMax(set.weightKg, set.reps, type)
      if (oneRepMax !== null && oneRepMax > (current.oneRepMax?.value ?? 0)) {
        current.oneRepMax = { value: oneRepMax, weightKg: set.weightKg!, reps: set.reps, date: session.date }
      }
      earlier.push(set)
    }
  }
  return { current, events }
}

export type SessionComparison = {
  previous: ExerciseSession
  current: ExerciseSession
  /** current − previous */
  topWeightKg: number | null
  totalReps: number
  volumeKg: number
}

/**
 * Compares a workout with the previous time this exercise was done (decision D).
 * Null when the workout has no working sets for it or it is the first time.
 */
export function compareWithPrevious(
  history: readonly ExerciseSession[],
  sessionId: string,
): SessionComparison | null {
  const index = history.findIndex((h) => h.sessionId === sessionId)
  if (index <= 0) return null
  const current = history[index]!
  const previous = history[index - 1]!
  return {
    previous,
    current,
    topWeightKg:
      current.topWeightKg !== null && previous.topWeightKg !== null ? current.topWeightKg - previous.topWeightKg : null,
    totalReps: current.totalReps - previous.totalReps,
    volumeKg: current.volumeKg - previous.volumeKg,
  }
}

/**
 * Which sets of one workout broke a record, keyed by set id (decision C). Records are
 * found by position among the exercise's working sets, in the order shown.
 */
export function recordsBySet(
  session: { id: string; exercises: readonly { exerciseId: string; sets: readonly (SetLike & { id: string })[] }[] },
  exerciseId: string,
  events: readonly PrEvent[],
): Map<string, PrKind[]> {
  const working = session.exercises
    .filter((e) => e.exerciseId === exerciseId)
    .flatMap((e) => e.sets)
    .filter(isWorkingSet)
  const bySet = new Map<string, PrKind[]>()
  for (const event of events) {
    if (event.sessionId !== session.id) continue
    const set = working[event.setIndex]
    if (set) bySet.set(set.id, [...(bySet.get(set.id) ?? []), event.kind])
  }
  return bySet
}
