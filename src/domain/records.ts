// Personal records, estimated 1RM and session comparison (PRD 6.7–6.9, 11.7;
// docs/phase-4-plan.md, Q2–Q4 and decisions A–D). Pure functions over workout history:
// records are computed, never stored, so editing or deleting a workout updates them.
import { isDurationType } from './exercises.ts'
import type { ExerciseType } from './exercises.ts'
import { isWorkingSet } from './workout.ts'
import type { SetLike } from './workout.ts'

/** Epley is used only up to this many reps; above it the estimate drifts too far (Q2). */
export const MAX_REPS_FOR_ONE_REP_MAX = 12

/**
 * Estimated 1RM (Epley): weight × (1 + reps / 30). One rep is the weight itself.
 * Null for bodyweight, timed and cardio exercises, no weight, or more than 12 reps.
 */
export function estimateOneRepMax(weightKg: number | null, reps: number, type: ExerciseType = 'weighted'): number | null {
  if (type !== 'weighted' || weightKg === null || weightKg <= 0) return null
  if (reps < 1 || reps > MAX_REPS_FOR_ONE_REP_MAX) return null
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30)
}

export type WorkingSet = {
  weightKg: number | null
  reps: number
  /** Timed and cardio: seconds. null for weighted and bodyweight sets. */
  durationSeconds: number | null
  /** Cardio: metres, null when not filled in. */
  distanceM: number | null
  /** Part of the set before it (docs/drop-set-superset-plan.md). */
  isDrop?: boolean
}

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
  /** Longest single set (timed). null when no set has a duration. */
  maxDurationSeconds: number | null
  /** All sets added up (cardio). null when no set has a duration. */
  totalDurationSeconds: number | null
  /** All sets added up (cardio). null when no set has a distance. */
  totalDistanceM: number | null
}

const sumOrNull = (values: (number | null)[]): number | null => {
  const present = values.filter((v): v is number => v !== null && v > 0)
  return present.length > 0 ? present.reduce((a, b) => a + b, 0) : null
}
const maxOrNull = (values: (number | null)[]): number | null => {
  const present = values.filter((v): v is number => v !== null && v > 0)
  return present.length > 0 ? Math.max(...present) : null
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
      .map((s) => ({
        weightKg: s.weightKg,
        reps: s.reps ?? 0,
        durationSeconds: s.durationSeconds ?? null,
        distanceM: s.distanceM ?? null,
        ...(s.isDrop ? { isDrop: true } : {}),
      }))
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
      maxDurationSeconds: maxOrNull(sets.map((s) => s.durationSeconds)),
      totalDurationSeconds: sumOrNull(sets.map((s) => s.durationSeconds)),
      totalDistanceM: sumOrNull(sets.map((s) => s.distanceM)),
    })
  }
  return history.sort((a, b) => a.startedAt - b.startedAt)
}

/** duration: longest set (timed) or longest workout (cardio). distance: farthest workout (cardio). */
export type PrKind = 'weight' | 'reps' | 'oneRepMax' | 'duration' | 'distance'

/** A record broken in one workout. Each kind is reported at most once per workout. */
export type PrEvent = {
  kind: PrKind
  sessionId: string
  date: string
  /** The set that broke it, by position among the workout's working sets. */
  setIndex: number
  weightKg: number | null
  reps: number
  /** kg for weight and 1RM, reps for reps, seconds for duration, metres for distance. */
  value: number
}

export type CurrentRecords = {
  weight: { weightKg: number; reps: number; date: string } | null
  /** Most reps in one working set (with its weight). */
  reps: { reps: number; weightKg: number | null; date: string } | null
  oneRepMax: { value: number; weightKg: number; reps: number; date: string } | null
  /** Timed: longest set. Cardio: longest workout. */
  duration: { seconds: number; date: string } | null
  /** Cardio: farthest workout. */
  distance: { meters: number; date: string } | null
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
  if (isDurationType(type)) return durationRecords(history, type)
  const current: CurrentRecords = { weight: null, reps: null, oneRepMax: null, duration: null, distance: null }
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

/** Index of the set with the largest value, for the record badge. */
function indexOfMax(values: (number | null)[]): number {
  let best = 0
  values.forEach((v, i) => {
    if ((v ?? 0) > (values[best] ?? 0)) best = i
  })
  return best
}

/**
 * Records for timed and cardio exercises (docs/exercise-types-plan.md, 2.2). Timed: the
 * longest single set. Cardio: the longest and the farthest workout (all its sets added up).
 * As for lifts, the first workout only sets the baseline.
 */
function durationRecords(
  history: readonly ExerciseSession[],
  type: 'timed' | 'cardio',
): { current: CurrentRecords; events: PrEvent[] } {
  const current: CurrentRecords = { weight: null, reps: null, oneRepMax: null, duration: null, distance: null }
  const events: PrEvent[] = []
  for (const session of history) {
    const durations = session.sets.map((s) => s.durationSeconds)
    const seconds = type === 'timed' ? session.maxDurationSeconds : session.totalDurationSeconds
    const event = (kind: PrKind, value: number, setIndex: number): PrEvent => {
      const set = session.sets[setIndex]!
      return { kind, sessionId: session.sessionId, date: session.date, setIndex, weightKg: set.weightKg, reps: set.reps, value }
    }
    if (seconds !== null) {
      if (current.duration !== null && seconds > current.duration.seconds) {
        events.push(event('duration', seconds, indexOfMax(durations)))
      }
      if (seconds > (current.duration?.seconds ?? 0)) current.duration = { seconds, date: session.date }
    }
    const meters = type === 'cardio' ? session.totalDistanceM : null
    if (meters !== null) {
      if (current.distance !== null && meters > current.distance.meters) {
        events.push(event('distance', meters, indexOfMax(session.sets.map((s) => s.distanceM))))
      }
      if (meters > (current.distance?.meters ?? 0)) current.distance = { meters, date: session.date }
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
  /** Timed and cardio; null when either workout has no value. */
  maxDurationSeconds: number | null
  totalDurationSeconds: number | null
  totalDistanceM: number | null
}

const diffOrNull = (a: number | null, b: number | null): number | null => (a !== null && b !== null ? a - b : null)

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
    maxDurationSeconds: diffOrNull(current.maxDurationSeconds, previous.maxDurationSeconds),
    totalDurationSeconds: diffOrNull(current.totalDurationSeconds, previous.totalDurationSeconds),
    totalDistanceM: diffOrNull(current.totalDistanceM, previous.totalDistanceM),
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
