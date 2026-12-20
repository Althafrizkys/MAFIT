// Month view of trained days and the week streak (PRD 13.30). Pure functions.
import { addDays, parseLocalDate } from '../lib/dateNav.ts'
import { toLocalDateString } from '../lib/date.ts'
import { datesBetween, weekStart } from './chart.ts'

/** The month ('YYYY-MM') of a 'YYYY-MM-DD' date. */
export const monthOf = (date: string): string => date.slice(0, 7)

export function addMonths(month: string, months: number): string {
  const date = parseLocalDate(`${month}-01`)
  date.setMonth(date.getMonth() + months)
  return monthOf(toLocalDateString(date))
}

/** The month as weeks from Monday to Sunday; null = a day of another month. */
export function monthWeeks(month: string): (string | null)[][] {
  const first = `${month}-01`
  const last = addDays(`${addMonths(month, 1)}-01`, -1)
  const days = datesBetween(weekStart(first), addDays(weekStart(last), 6))
  const weeks: (string | null)[][] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7).map((day) => (monthOf(day) === month ? day : null)))
  }
  return weeks
}

/**
 * Weeks in a row with at least one workout, up to this week. A week that is still running
 * without a workout does not break the row.
 */
export function weekStreak(dates: readonly string[], today: string): number {
  const weeks = new Set(dates.map(weekStart))
  let week = weekStart(today)
  if (!weeks.has(week)) week = addDays(week, -7)
  let streak = 0
  while (weeks.has(week)) {
    streak += 1
    week = addDays(week, -7)
  }
  return streak
}
