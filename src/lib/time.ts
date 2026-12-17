// Clock and duration helpers. Components read the clock through these (in handlers,
// effects or a useState initializer), never with Date.now() inline in render.
import { dateLocale, t } from '../i18n/index.ts'
import { toLocalDateString } from './date.ts'
import { parseLocalDate } from './dateNav.ts'

export function currentTime(): number {
  return Date.now()
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** Countdown: rounds UP to whole seconds, so it shows 0:00 only when time is up. "1:30". */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(total / 60)}:${pad2(total % 60)}`
}

/** Elapsed time: "12:05", or "1:02:05" from one hour. */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return hours > 0 ? `${hours}:${pad2(minutes)}:${pad2(seconds)}` : `${minutes}:${pad2(seconds)}`
}

/** Short duration in whole minutes: "52 min", "1 h 5 min". */
export function formatDuration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60000))
  const hours = Math.floor(minutes / 60)
  return hours > 0
    ? `${hours} ${t('time.hours')} ${minutes % 60} ${t('time.minutes')}`
    : `${minutes} ${t('time.minutes')}`
}

/** 24-hour clock time of a timestamp: "18:05". */
export function formatClockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' })
}

/** formatLongDate plus the clock time, for a timestamp in local time: "…2026, 18:05". */
export function formatDateTime(ms: number): string {
  return `${formatLongDate(toLocalDateString(new Date(ms)))}, ${formatClockTime(ms)}`
}

/** "23 Nov" for a local 'YYYY-MM-DD' date (chart axes). */
export function formatShortDate(date: string): string {
  return parseLocalDate(date).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' })
}

/** "Friday 18 December" / "Jumat, 18 Desember" for a local 'YYYY-MM-DD' date (Home header). */
export function formatDayMonth(date: string): string {
  return parseLocalDate(date).toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })
}

/** "Mon 23 Nov 2026" for a local 'YYYY-MM-DD' date. */
export function formatLongDate(date: string): string {
  return parseLocalDate(date).toLocaleDateString(dateLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
