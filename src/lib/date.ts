/** Local calendar date as 'YYYY-MM-DD' (not UTC: a late-night log stays on today). */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** True when `value` is a real calendar date written as 'YYYY-MM-DD'. */
export function isValidDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

/** Today's local date 'YYYY-MM-DD'. Read on each render so a day change is picked up. */
export function todayString(): string {
  return toLocalDateString(new Date())
}
