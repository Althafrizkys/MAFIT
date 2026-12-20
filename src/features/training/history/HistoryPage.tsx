import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { listFinishedSessions } from '../../../db/sessions.ts'
import { workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import { formatDuration, formatLongDate } from '../../../lib/time.ts'
import { formatVolume } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { TrainingCalendar } from './TrainingCalendar.tsx'
import { WeeklyVolume } from './WeeklyVolume.tsx'

export function HistoryPage() {
  const unit = useUnits().weight
  const sessions = useLiveQuery(listFinishedSessions)
  if (sessions === undefined) return null

  return (
    <Page title={t('history.title')} backTo="/training">
      {sessions.length === 0 ? (
        <EmptyState title={t('history.emptyTitle')} description={t('history.emptyDescription')} />
      ) : (
        <>
          <TrainingCalendar sessions={sessions} />
          <WeeklyVolume sessions={sessions} />
          <Card className="p-0!">
            <ul className="divide-y divide-border">
              {sessions.map((session) => {
                const totals = workoutTotals(session.exercises)
                const duration = (session.endedAt ?? session.startedAt) - session.startedAt
                return (
                  <li key={session.id}>
                    <Link
                      to={`/training/history/${session.id}`}
                      className="flex min-h-14 flex-col justify-center gap-0.5 px-4 py-2"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="min-w-0 truncate font-semibold">{session.title}</span>
                        <span className="shrink-0 text-sm text-secondary">{formatLongDate(session.date)}</span>
                      </span>
                      <span className="text-sm text-secondary">
                        {formatDuration(duration)} · {t('history.sets')}: {totals.sets} ·{' '}
                        {formatVolume(totals.volumeKg, unit)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
        </>
      )}
    </Page>
  )
}
