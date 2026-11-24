// Chart helpers (docs/phase-4-plan.md, decisions G and K). Pure functions, no UI.
import { addDays } from '../lib/dateNav.ts'
import { weekdayIndex } from './schedule.ts'

export type ChartRange = '7d' | '30d' | '90d' | '1y'
export const CHART_RANGES: readonly ChartRange[] = ['7d', '30d', '90d', '1y']
const RANGE_DAYS: Record<ChartRange, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }

/** First date included in a range that ends today: 7d = today and the 6 days before. */
export function rangeStartDate(range: ChartRange, today: string): string {
  return addDays(today, -(RANGE_DAYS[range] - 1))
}

/** Whole days since 1970-01-01 for a 'YYYY-MM-DD' date (UTC math, so no DST gaps). */
export function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  return Math.round(Date.UTC(y!, m! - 1, d!) / 86_400_000)
}

/** Monday of the week of `date` (weeks start on Monday, v1.4). */
export function weekStart(date: string): string {
  return addDays(date, -weekdayIndex(date))
}

export type WeeklyAverage = { weekStart: string; average: number; count: number }

/** Average value per Monday-based week, oldest week first. */
export function weeklyAverages(entries: readonly { date: string; value: number }[]): WeeklyAverage[] {
  const weeks = new Map<string, { sum: number; count: number }>()
  for (const { date, value } of entries) {
    const key = weekStart(date)
    const week = weeks.get(key) ?? { sum: 0, count: 0 }
    week.sum += value
    week.count += 1
    weeks.set(key, week)
  }
  return [...weeks.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, { sum, count }]) => ({ weekStart: key, average: sum / count, count }))
}

/** A step of 1, 2, 2.5 or 5 × 10^n that is at least `raw`. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / power
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * power
}

/**
 * Round axis values that cover min..max with about `count` gridlines.
 * A flat series (min = max) gets a small band around its value.
 */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  let low = Math.min(min, max)
  let high = Math.max(min, max)
  if (low === high) {
    const pad = Math.abs(low) * 0.02 || 1
    low -= pad
    high += pad
  }
  const step = niceStep((high - low) / Math.max(1, count - 1))
  const start = Math.floor(low / step) * step
  const end = Math.ceil(high / step) * step
  const ticks: number[] = []
  for (let value = start; value <= end + step / 2; value += step) ticks.push(Number(value.toFixed(10)))
  return ticks
}

export type WeekTotal = { weekStart: string; total: number }

/**
 * Totals for the last `weeks` Monday-based weeks up to and including the week of
 * `today`, oldest first. Weeks without entries total 0 (no training = no volume).
 */
export function weeklyTotals(
  entries: readonly { date: string; value: number }[],
  weeks: number,
  today: string,
): WeekTotal[] {
  const current = weekStart(today)
  const starts = Array.from({ length: weeks }, (_, i) => addDays(current, -7 * (weeks - 1 - i)))
  const totals = new Map(starts.map((start) => [start, 0]))
  for (const { date, value } of entries) {
    const key = weekStart(date)
    const total = totals.get(key)
    if (total !== undefined) totals.set(key, total + value)
  }
  return starts.map((start) => ({ weekStart: start, total: totals.get(start)! }))
}

/** Every date from `start` to `end`, both included, oldest first. */
export function datesBetween(start: string, end: string): string[] {
  const dates: string[] = []
  for (let date = start; date <= end; date = addDays(date, 1)) dates.push(date)
  return dates
}
