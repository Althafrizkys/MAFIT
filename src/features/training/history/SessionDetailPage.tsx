import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { db } from '../../../db/db.ts'
import { deleteSession, listFinishedSessionsWithExercise } from '../../../db/sessions.ts'
import type { WorkoutSession } from '../../../db/types.ts'
import { compareWithPrevious, exerciseHistory, personalRecords, recordsBySet } from '../../../domain/records.ts'
import type { ExerciseType } from '../../../domain/exercises.ts'
import type { PrEvent, PrKind, SessionComparison } from '../../../domain/records.ts'
import { supersetLabels } from '../../../domain/superset.ts'
import { setLabels, workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import type { MessageKey } from '../../../i18n/index.ts'
import { formatAmount, formatSigned } from '../../../lib/number.ts'
import { formatClockTime, formatDuration, formatLongDate } from '../../../lib/time.ts'
import { formatVolume, formatWeight } from '../../../lib/units.ts'
import type { WeightUnit } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { formatKm, formatMinutes, formatRecord, formatSeconds, formatSet } from '../format.ts'
import { SupersetBadge } from '../superset.tsx'
import { PrCardSection } from './PrCardSection.tsx'
import type { PrCardData } from './prCard.ts'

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

type ExerciseProgress = {
  /** null: no earlier workout with working sets for this exercise. */
  comparison: SessionComparison | null
  /** This workout has working sets for the exercise. */
  hasWorkingSets: boolean
  records: Map<string, PrKind[]>
  /** The records broken in this workout, for the card to share. */
  events: PrEvent[]
}

/** Per exercise in this workout: the change since last time and the sets that broke a record. */
async function loadProgress(session: WorkoutSession): Promise<Map<string, ExerciseProgress>> {
  const progress = new Map<string, ExerciseProgress>()
  for (const exercise of session.exercises) {
    if (progress.has(exercise.exerciseId)) continue
    const sessions = await listFinishedSessionsWithExercise(exercise.exerciseId)
    const history = exerciseHistory(sessions, exercise.exerciseId, exercise.type)
    const { events } = personalRecords(history, exercise.type)
    progress.set(exercise.exerciseId, {
      comparison: compareWithPrevious(history, session.id),
      hasWorkingSets: history.some((h) => h.sessionId === session.id),
      records: recordsBySet(session, exercise.exerciseId, events),
      events: events.filter((event) => event.sessionId === session.id),
    })
  }
  return progress
}

/** The changes since last time, by exercise type (docs/exercise-types-plan.md, 2.2). */
function comparisonParts(comparison: SessionComparison, type: ExerciseType, unit: WeightUnit): (string | null)[] {
  const signed = (label: string, value: number | null, format: (abs: number) => string) =>
    value === null ? null : `${label} ${formatSigned(value, format)}`
  if (type === 'timed') {
    return [
      signed(t('sessionDetail.longestSet'), comparison.maxDurationSeconds, formatSeconds),
      signed(t('sessionDetail.totalTime'), comparison.totalDurationSeconds, formatSeconds),
    ]
  }
  if (type === 'cardio') {
    return [
      signed(t('sessionDetail.duration'), comparison.totalDurationSeconds, formatMinutes),
      signed(t('sessionDetail.distance'), comparison.totalDistanceM, formatKm),
    ]
  }
  return [
    signed(t('sessionDetail.topWeight'), comparison.topWeightKg, (v) => formatWeight(v, unit)),
    signed(t('history.reps'), comparison.totalReps, String),
    signed(t('history.volume'), comparison.volumeKg, (v) => formatVolume(v, unit)),
  ]
}

/** "vs. Tue, 10 Nov 2026: Top weight +2.5 kg · Reps −2 · Volume −85 kg" */
function ComparisonLine({
  comparison,
  type,
  unit,
}: {
  comparison: SessionComparison
  type: ExerciseType
  unit: WeightUnit
}) {
  const parts = comparisonParts(comparison, type, unit).filter((part): part is string => part !== null)
  return (
    <p className="text-sm text-secondary">
      <span className="font-semibold text-fg">
        {t('sessionDetail.vsLast')} {formatLongDate(comparison.previous.date)}:
      </span>{' '}
      {parts.join(' · ')}
    </p>
  )
}

/** Null when the workout broke no record. */
function prCardData(
  session: WorkoutSession,
  progress: Map<string, ExerciseProgress>,
  unit: WeightUnit,
): PrCardData | null {
  const exercises = [...progress].flatMap(([exerciseId, { events }]) => {
    const exercise = session.exercises.find((e) => e.exerciseId === exerciseId)
    if (!exercise || events.length === 0) return []
    const records = events.map((event) => ({
      label: t(`exerciseDetail.pr.${event.kind}`),
      value: formatRecord(exercise.type, event, unit),
    }))
    return [{ name: exercise.name, records }]
  })
  if (exercises.length === 0) return null
  return {
    heading: t('sessionDetail.newRecord'),
    subtitle: `${session.title} · ${formatLongDate(session.date)}`,
    exercises,
    moreLabel: t('prCard.more'),
  }
}

function SessionDetail({ session }: { session: WorkoutSession }) {
  const unit = useUnits().weight
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)
  const progress = useLiveQuery(() => loadProgress(session), [session])
  const card = progress && prCardData(session, progress, unit)
  const shownComparison = new Set<string>()
  const totals = workoutTotals(session.exercises)
  const supersets = supersetLabels(session.exercises)
  const duration = (session.endedAt ?? session.startedAt) - session.startedAt
  const summary: { label: MessageKey; value: string }[] = [
    { label: 'history.duration', value: formatDuration(duration) },
    { label: 'history.sets', value: String(totals.sets) },
    { label: 'history.reps', value: String(totals.reps) },
    { label: 'history.volume', value: formatVolume(totals.volumeKg, unit) },
  ]

  return (
    <Page
      title={session.title}
      backTo={HISTORY}
      action={
        <Link
          to={`${HISTORY}/${session.id}/edit`}
          className="inline-flex min-h-11 shrink-0 items-center rounded-control border border-border px-4 font-semibold"
        >
          {t('sessionDetail.edit')}
        </Link>
      }
    >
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

      {/* A new card when the workout was corrected. */}
      {card && <PrCardSection key={session.updatedAt} data={card} date={session.date} />}

      {session.exercises.length === 0 && <p className="text-secondary">{t('history.noExercises')}</p>}

      {session.exercises.map((exercise) => {
        const labels = setLabels(exercise.sets)
        const info = progress?.get(exercise.exerciseId)
        // The same exercise twice in one workout: compare once, on its first card.
        const showComparison = info?.hasWorkingSets === true && !shownComparison.has(exercise.exerciseId)
        if (showComparison) shownComparison.add(exercise.exerciseId)
        return (
          <Card key={exercise.id} className="flex flex-col gap-1">
            <h2 className="font-bold">
              <SupersetBadge label={supersets.get(exercise.id)} />
              {exercise.name}
            </h2>
            {showComparison &&
              (info.comparison ? (
                <ComparisonLine comparison={info.comparison} type={exercise.type} unit={unit} />
              ) : (
                <p className="text-sm text-secondary">{t('sessionDetail.firstTime')}</p>
              ))}
            {exercise.sets.length === 0 ? (
              <p className="mt-1 text-sm text-secondary">{t('history.noSets')}</p>
            ) : (
              <ol className="mt-2 flex flex-col divide-y divide-border">
                {exercise.sets.map((set, i) => {
                  const records = info?.records.get(set.id) ?? []
                  const extras = [
                    records.length > 0
                      ? `${t('sessionDetail.newRecord')}: ${records.map((kind) => t(`exerciseDetail.pr.${kind}`)).join(', ')}`
                      : null,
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
                        <span className="flex shrink-0 items-center gap-2 text-sm">
                          {records.length > 0 && (
                            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-fg">PR</span>
                          )}
                          {set.done ? '✓' : t('history.notDone')}
                        </span>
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
