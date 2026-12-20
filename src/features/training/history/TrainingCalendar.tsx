import { useState } from 'react'
import { Link } from 'react-router'
import { Card } from '../../../components/ui/Card.tsx'
import { PeriodNav } from '../../../components/ui/PeriodNav.tsx'
import type { WorkoutSession } from '../../../db/types.ts'
import { addMonths, monthOf, monthWeeks, weekStreak } from '../../../domain/trainingCalendar.ts'
import { dateLocale, t } from '../../../i18n/index.ts'
import { todayString } from '../../../lib/date.ts'
import { parseLocalDate } from '../../../lib/dateNav.ts'
import { formatLongDate } from '../../../lib/time.ts'
import { WEEKDAY_KEYS } from '../routines/weekdays.ts'

const monthName = (month: string) =>
  parseLocalDate(`${month}-01`).toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' })

const dayClass = 'mx-auto flex size-10 items-center justify-center rounded-full text-sm tabular-nums'

/** Trained days of a month in lime, each a link to its workout (PRD 13.30). */
export function TrainingCalendar({ sessions }: { sessions: WorkoutSession[] }) {
  const today = todayString()
  const thisMonth = monthOf(today)
  const [month, setMonth] = useState(thisMonth)
  // Newest first in the list, so a day with two workouts opens its first one.
  const byDate = new Map(sessions.map((session) => [session.date, session]))
  const firstMonth = monthOf(sessions.reduce((first, s) => (s.date < first ? s.date : first), today))
  const trainedDays = [...byDate.keys()].filter((date) => monthOf(date) === month).length
  const streak = weekStreak([...byDate.keys()], today)

  return (
    <Card className="flex flex-col gap-2 px-3!">
      <PeriodNav
        label={monthName(month)}
        previous={{ label: t('calendar.previousMonth'), disabled: month <= firstMonth, onClick: () => setMonth(addMonths(month, -1)) }}
        next={{ label: t('calendar.nextMonth'), disabled: month >= thisMonth, onClick: () => setMonth(addMonths(month, 1)) }}
      />
      <table key={month} className="appear w-full table-fixed">
        <caption className="sr-only">
          {t('calendar.title')}: {monthName(month)}
        </caption>
        <thead>
          <tr>
            {WEEKDAY_KEYS.map((day) => (
              <th key={day} scope="col" className="pb-1 text-xs font-semibold text-secondary">
                {t(`weekdayShort.${day}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((week, i) => (
            <tr key={i}>
              {week.map((date, day) => {
                const session = date ? byDate.get(date) : undefined
                return (
                  <td key={day} className="py-0.5">
                    {date &&
                      (session ? (
                        <Link
                          to={`/training/history/${session.id}`}
                          aria-label={`${formatLongDate(date)}: ${session.title}`}
                          className={`${dayClass} press bg-accent font-bold text-accent-fg`}
                        >
                          {Number(date.slice(8))}
                        </Link>
                      ) : (
                        <span
                          aria-current={date === today ? 'date' : undefined}
                          className={`${dayClass} ${date === today ? 'border border-fg font-bold' : 'text-secondary'}`}
                        >
                          {Number(date.slice(8))}
                        </span>
                      ))}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="grid grid-cols-2 gap-3 px-1 pt-1">
        <div>
          <dt className="text-sm text-secondary">{t('calendar.daysThisMonth')}</dt>
          <dd className="text-lg font-bold">
            {trainedDays} {t('calendar.days')}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-secondary">{t('calendar.streak')}</dt>
          <dd className="text-lg font-bold">
            {streak} {t('calendar.weeks')}
          </dd>
        </div>
      </dl>
    </Card>
  )
}
