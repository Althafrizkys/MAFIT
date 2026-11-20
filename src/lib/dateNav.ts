import { isValidDateString, toLocalDateString } from './date.ts'

/** Parses 'YYYY-MM-DD' as a LOCAL date (new Date('YYYY-MM-DD') would be UTC). */
export function parseLocalDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}

export function addDays(value: string, days: number): string {
  const date = parseLocalDate(value)
  date.setDate(date.getDate() + days)
  return toLocalDateString(date)
}

/** A valid date from the URL that is not in the future, otherwise today. */
export function resolveDateParam(param: string | null, today: string): string {
  return param && isValidDateString(param) && param <= today ? param : today
}
