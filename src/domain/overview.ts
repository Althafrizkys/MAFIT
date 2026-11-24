// Progress overview on Home: this week compared with last week (docs/phase-5-plan.md, Q7 and S7).
// Pure functions, built on the Phase 4 calculations.
import { addDays } from '../lib/dateNav.ts'
import { datesBetween, weekStart } from './chart.ts'
import { averageLoggedCalories, caloriesPerDay } from './dailyTotals.ts'
import { targetForDate } from './targets.ts'
import { workoutTotals } from './workout.ts'
import type { SetLike } from './workout.ts'

export type DateRange = { start: string; end: string }

/** This week = Monday up to today; last week = the full Monday–Sunday before it. */
export function overviewWeeks(today: string): { thisWeek: DateRange; lastWeek: DateRange } {
  const start = weekStart(today)
  return {
    thisWeek: { start, end: today },
    lastWeek: { start: addDays(start, -7), end: addDays(start, -1) },
  }
}

export type WeekSummary = {
  workouts: number
  volumeKg: number
  /** Average over the days with food entries; null when none. */
  avgCalories: number | null
  /** Average of each logged day's own target; null when none of those days has one. */
  avgCalorieTarget: number | null
  /** Average of the weight logs in the week; null when none. */
  avgWeightKg: number | null
}

export type OverviewInput = {
  /** Finished workouts only. */
  sessions: readonly { date: string; exercises: readonly { sets: readonly SetLike[] }[] }[]
  entries: readonly {
    date: string
    servings: number
    snapshot: { calories: number; protein: number; carbs: number; fat: number }
  }[]
  targets: readonly { effectiveDate: string; calorieTarget: number }[]
  weights: readonly { date: string; weightKg: number }[]
}

const inRange = (date: string, range: DateRange) => date >= range.start && date <= range.end

const average = (values: readonly number[]): number | null =>
  values.length === 0 ? null : values.reduce((sum, v) => sum + v, 0) / values.length

export function summarizeWeek(input: OverviewInput, range: DateRange): WeekSummary {
  const sessions = input.sessions.filter((s) => inRange(s.date, range))
  const days = caloriesPerDay(
    input.entries.filter((e) => inRange(e.date, range)),
    datesBetween(range.start, range.end),
  )
  const loggedTargets = days
    .filter((d) => d.calories !== null)
    .map((d) => targetForDate(input.targets, d.date)?.calorieTarget)
    .filter((v): v is number => v !== undefined)
  return {
    workouts: sessions.length,
    volumeKg: sessions.reduce((sum, s) => sum + workoutTotals(s.exercises).volumeKg, 0),
    avgCalories: averageLoggedCalories(days),
    avgCalorieTarget: average(loggedTargets),
    avgWeightKg: average(input.weights.filter((w) => inRange(w.date, range)).map((w) => w.weightKg)),
  }
}

export type ProgressOverview = {
  thisWeek: WeekSummary
  lastWeek: WeekSummary
  /** This week's average weight − last week's; null when either week has no log. */
  weightChangeKg: number | null
}

export function progressOverview(input: OverviewInput, today: string): ProgressOverview {
  const weeks = overviewWeeks(today)
  const thisWeek = summarizeWeek(input, weeks.thisWeek)
  const lastWeek = summarizeWeek(input, weeks.lastWeek)
  const weightChangeKg =
    thisWeek.avgWeightKg !== null && lastWeek.avgWeightKg !== null ? thisWeek.avgWeightKg - lastWeek.avgWeightKg : null
  return { thisWeek, lastWeek, weightChangeKg }
}
