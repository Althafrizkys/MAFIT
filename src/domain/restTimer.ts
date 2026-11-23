// Rest timer (PRD 6.6). Pure functions on timestamps in ms, so the remaining time stays
// correct after the app was in the background: nothing depends on a ticking interval.

export type RestTimer =
  | { status: 'running'; endsAt: number; durationMs: number }
  | { status: 'paused'; remainingMs: number; durationMs: number }

export const DEFAULT_REST_SECONDS = 90
export const MIN_DURATION_MS = 1000

export function startTimer(durationMs: number, now: number): RestTimer {
  const duration = Math.max(MIN_DURATION_MS, durationMs)
  return { status: 'running', endsAt: now + duration, durationMs: duration }
}

export function remainingMs(timer: RestTimer, now: number): number {
  return timer.status === 'running' ? Math.max(0, timer.endsAt - now) : timer.remainingMs
}

export function isTimerFinished(timer: RestTimer, now: number): boolean {
  return timer.status === 'running' && now >= timer.endsAt
}

export function pauseTimer(timer: RestTimer, now: number): RestTimer {
  if (timer.status === 'paused') return timer
  return { status: 'paused', remainingMs: remainingMs(timer, now), durationMs: timer.durationMs }
}

export function resumeTimer(timer: RestTimer, now: number): RestTimer {
  if (timer.status === 'running') return timer
  return { status: 'running', endsAt: now + timer.remainingMs, durationMs: timer.durationMs }
}

/** Adds (or with a negative delta removes) time. The total grows/shrinks with it. */
export function adjustTimer(timer: RestTimer, deltaMs: number, now: number): RestTimer {
  const remaining = Math.max(0, remainingMs(timer, now) + deltaMs)
  const durationMs = Math.max(MIN_DURATION_MS, remaining, timer.durationMs + deltaMs)
  return timer.status === 'running'
    ? { status: 'running', endsAt: now + remaining, durationMs }
    : { status: 'paused', remainingMs: remaining, durationMs }
}

/** Starts again from the full duration. */
export function resetTimer(timer: RestTimer, now: number): RestTimer {
  return startTimer(timer.durationMs, now)
}
