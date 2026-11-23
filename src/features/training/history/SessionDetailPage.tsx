import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { db } from '../../../db/db.ts'
import { deleteSession } from '../../../db/sessions.ts'
import type { WorkoutSession } from '../../../db/types.ts'
import { setLabels, workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import type { MessageKey } from '../../../i18n/index.ts'
import { formatAmount } from '../../../lib/number.ts'
import { formatClockTime, formatDuration, formatLongDate } from '../../../lib/time.ts'
import { formatVolume } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { formatSet } from '../format.ts'

const HISTORY = '/training/history'

export function SessionDetailPage() {
  const { sessionId } = useParams()
  const session = useLiveQuery(
    async () => (sessionId ? ((await db.workoutSessions.get(sessionId)) ?? null) : null),
    [sessionId],
  )
  if (session === undefined) return null
  if (session === null) return <Navigate to={HISTORY} replace />
  if (session.status === 'active') return <Navigate to="/training/session" replace />
  return <SessionDetail session={session} />
}

function SessionDetail({ session }: { session: WorkoutSession }) {
  const unit = useUnits().weight
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)
  const totals = workoutTotals(session.exercises)
  const duration = (session.endedAt ?? session.startedAt) - session.startedAt
  const summary: { label: MessageKey; value: string }[] = [
    { label: 'history.duration', value: formatDuration(duration) },
    { label: 'history.sets', value: String(totals.sets) },
    { label: 'history.reps', value: String(totals.reps) },
    { label: 'history.volume', value: formatVolume(totals.volumeKg, unit) },
  ]

  return (
    <Page title={session.title} backTo={HISTORY}>
      <p className="-mt-3 text-sm text-secondary">
        {session.routineName ? `${session.routineName} · ` : ''}
        {formatLongDate(session.date)} · {formatClockTime(session.startedAt)}
      </p>

      <Card>
        <dl className="grid grid-cols-2 gap-3">
          {summary.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-secondary">{t(item.label)}</dt>
              <dd className="text-lg font-bold">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-secondary">{t('history.totalsNote')}</p>
      </Card>

      {session.exercises.length === 0 && <p className="text-secondary">{t('history.noExercises')}</p>}

      {session.exercises.map((exercise) => {
        const labels = setLabels(exercise.sets)
        return (
          <Card key={exercise.id}>
            <h2 className="font-bold">{exercise.name}</h2>
            {exercise.sets.length === 0 ? (
              <p className="mt-1 text-sm text-secondary">{t('history.noSets')}</p>
            ) : (
              <ol className="mt-2 flex flex-col divide-y divide-border">
                {exercise.sets.map((set, i) => {
                  const extras = [
                    set.rir !== null ? `RIR ${set.rir}` : null,
                    set.rpe !== null ? `RPE ${formatAmount(set.rpe)}` : null,
                    set.notes || null,
                  ].filter((x): x is string => x !== null)
                  return (
                    <li key={set.id} className={`flex flex-col py-1.5 ${set.done ? '' : 'text-secondary'}`}>
                      <span className="flex items-baseline justify-between gap-3">
                        <span>
                          <span className="inline-block w-6 font-semibold">{labels[i]}</span>
                          {formatSet(exercise.type, set, unit)}
                        </span>
                        <span className="shrink-0 text-sm">{set.done ? '✓' : t('history.notDone')}</span>
                      </span>
                      {extras.length > 0 && (
                        <span className="pl-6 text-sm text-secondary">{extras.join(' · ')}</span>
                      )}
                    </li>
                  )
                })}
              </ol>
            )}
          </Card>
        )
      })}

      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('history.deleteFailed')}
        </p>
      )}
      <ConfirmButton
        label={t('history.delete')}
        confirmLabel={t('history.confirmDelete')}
        note={t('history.deleteNote')}
        onConfirm={() => {
          deleteSession(session.id)
            .then(() => navigate(HISTORY, { replace: true }))
            .catch(() => setFailed(true))
        }}
        className="mt-2 min-h-12"
      />
    </Page>
  )
}
