import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { LineChart } from '../../../components/charts/LineChart.tsx'
import type { ChartPoint } from '../../../components/charts/LineChart.tsx'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { LinkList } from '../../../components/ui/LinkList.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import { guideFor } from '../../../data/exerciseGuides.ts'
import { mistakesFor } from '../../../data/exerciseMistakes.ts'
import { db } from '../../../db/db.ts'
import { listAlternatives } from '../../../db/exercises.ts'
import { listFinishedSessionsWithExercise } from '../../../db/sessions.ts'
import type { Exercise } from '../../../db/types.ts'
import { CHART_RANGES, dayNumber, rangeStartDate } from '../../../domain/chart.ts'
import type { ChartRange } from '../../../domain/chart.ts'
import { isDurationType } from '../../../domain/exercises.ts'
import type { ExerciseType } from '../../../domain/exercises.ts'
import { exerciseHistory, personalRecords } from '../../../domain/records.ts'
import type { ExerciseSession, PrEvent } from '../../../domain/records.ts'
import { t } from '../../../i18n/index.ts'
import { todayString } from '../../../lib/date.ts'
import { formatLongDate, formatShortDate } from '../../../lib/time.ts'
import { displayWeight, formatVolume, formatWeight } from '../../../lib/units.ts'
import type { WeightUnit } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { formatKm, formatMinutes, formatSeconds, formatSet, joinSets } from '../format.ts'
import { exerciseSubtitle } from './exerciseForm.ts'
import { ExerciseGuideSection } from './ExerciseGuideSection.tsx'
import { MuscleMapSection } from './MuscleMapSection.tsx'

const LIBRARY = '/training/exercises'
const RANGE_OPTIONS = () => CHART_RANGES.map((value) => ({ value, label: t(`chart.range${value}`) }))

// Exercise detail (docs/phase-4-plan.md, decisions A–C and E): records, a strength
// chart and the history of this exercise, all computed from finished workouts.
export function ExerciseDetailPage() {
  const { exerciseId } = useParams()
  const data = useLiveQuery(async () => {
    const exercise = exerciseId ? await db.exercises.get(exerciseId) : undefined
    if (!exercise) return null
    const [sessions, alternatives] = await Promise.all([
      listFinishedSessionsWithExercise(exercise.id),
      listAlternatives(exercise.builtInKey),
    ])
    return { exercise, alternatives, history: exerciseHistory(sessions, exercise.id, exercise.type) }
  }, [exerciseId])

  if (data === undefined) return null
  // A deleted own exercise is gone from the library; its workouts keep their copy.
  if (data === null || (data.exercise.builtInKey === null && data.exercise.deletedAt !== null)) {
    return <Navigate to={LIBRARY} replace />
  }
  // The key starts an alternative fresh: its picture does not keep playing from the last one.
  return <ExerciseDetail key={data.exercise.id} {...data} />
}

type ExerciseDetailProps = { exercise: Exercise; alternatives: Exercise[]; history: ExerciseSession[] }

function ExerciseDetail({ exercise, alternatives, history }: ExerciseDetailProps) {
  const unit = useUnits().weight
  const isBodyweight = exercise.type === 'bodyweight'
  const isDuration = isDurationType(exercise.type)
  const { current, events } = personalRecords(history, exercise.type)
  const guide = guideFor(exercise.builtInKey)

  return (
    <Page title={exercise.name} backTo={LIBRARY}>
      <div className="-mt-3 flex items-center justify-between gap-3">
        <p className="text-sm text-secondary">
          {exerciseSubtitle(exercise)}
          {/* "Cardio · Machine", not "Cardio · Machine · Cardio". */}
          {exercise.muscleGroup === exercise.type ? '' : ` · ${t(`exerciseType.${exercise.type}`)}`}
        </p>
        <Link to={`${LIBRARY}/${exercise.id}/edit`} className="min-h-11 shrink-0 content-center font-semibold text-accent-ink">
          {exercise.builtInKey === null ? t('exerciseDetail.edit') : t('exerciseDetail.manage')}
        </Link>
      </div>

      <MuscleMapSection main={exercise.muscleGroup} secondary={guide?.secondaryMuscles ?? []} />

      {guide && <ExerciseGuideSection guide={guide} mistakes={mistakesFor(exercise.builtInKey)} />}

      {alternatives.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-secondary">{t('exerciseDetail.alternatives')}</h2>
          <LinkList
            items={alternatives.map((e) => ({ to: `${LIBRARY}/${e.id}`, title: e.name, description: exerciseSubtitle(e) }))}
          />
        </section>
      )}

      {history.length === 0 ? (
        <EmptyState title={t('exerciseDetail.emptyTitle')} description={t('exerciseDetail.emptyDescription')} />
      ) : (
        <>
          <section>
            <h2 className="mb-2 text-sm font-semibold text-secondary">{t('exerciseDetail.records')}</h2>
            <Card>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {current.weight && (
                  <Stat
                    label={isBodyweight ? t('exerciseDetail.heaviestExtra') : t('exerciseDetail.heaviest')}
                    value={formatWeight(current.weight.weightKg, unit)}
                    note={`× ${current.weight.reps} · ${formatShortDate(current.weight.date)}`}
                  />
                )}
                {current.reps && (
                  <Stat
                    label={t('exerciseDetail.mostReps')}
                    value={`${current.reps.reps} ${t('exerciseDetail.reps')}`}
                    note={`${
                      current.reps.weightKg !== null && current.reps.weightKg > 0
                        ? `@ ${formatWeight(current.reps.weightKg, unit)} · `
                        : ''
                    }${formatShortDate(current.reps.date)}`}
                  />
                )}
                {current.oneRepMax && (
                  <Stat
                    label={t('exerciseDetail.oneRepMax')}
                    value={formatWeight(current.oneRepMax.value, unit)}
                    note={`${formatWeight(current.oneRepMax.weightKg, unit)} × ${current.oneRepMax.reps} · ${formatShortDate(current.oneRepMax.date)}`}
                  />
                )}
                {current.duration && (
                  <Stat
                    label={exercise.type === 'timed' ? t('exerciseDetail.longestSet') : t('exerciseDetail.longest')}
                    value={
                      exercise.type === 'timed'
                        ? formatSeconds(current.duration.seconds)
                        : formatMinutes(current.duration.seconds)
                    }
                    note={formatShortDate(current.duration.date)}
                  />
                )}
                {current.distance && (
                  <Stat
                    label={t('exerciseDetail.farthest')}
                    value={formatKm(current.distance.meters)}
                    note={formatShortDate(current.distance.date)}
                  />
                )}
              </dl>
              {exercise.type === 'weighted' && <p className="mt-3 text-xs text-secondary">{t('exerciseDetail.oneRepMaxNote')}</p>}
            </Card>
          </section>

          <StrengthChart history={history} type={exercise.type} unit={unit} />

          {events.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-secondary">{t('exerciseDetail.prHistory')}</h2>
              <Card className="p-0!">
                <ul className="divide-y divide-border">
                  {[...events].reverse().map((event) => (
                    <li key={`${event.sessionId}-${event.kind}`} className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                      <span>
                        <span className="block font-semibold">{t(`exerciseDetail.pr.${event.kind}`)}</span>
                        <span className="block text-sm text-secondary">{formatLongDate(event.date)}</span>
                      </span>
                      <span className="shrink-0 text-right font-semibold">{prValue(event, exercise, unit)}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}

          <section>
            <h2 className="mb-2 text-sm font-semibold text-secondary">{t('exerciseDetail.history')}</h2>
            <Card className="p-0!">
              <ul className="divide-y divide-border">
                {[...history].reverse().map((session) => (
                  <li key={session.sessionId}>
                    <Link
                      to={`/training/history/${session.sessionId}`}
                      className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="font-semibold">{formatLongDate(session.date)}</span>
                        <span className="text-sm text-secondary">
                          {joinSets(session.sets, (set) => formatSet(exercise.type, set, unit))}
                        </span>
                        {!isDuration && (
                          <span className="text-sm text-secondary">
                            {t('history.volume')}: {formatVolume(session.volumeKg, unit)}
                          </span>
                        )}
                      </span>
                      <span aria-hidden="true" className="text-xl text-secondary">
                        ›
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </>
      )}
    </Page>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div>
      <dt className="text-sm text-secondary">{label}</dt>
      <dd>
        <span className="text-lg font-bold">{value}</span>
        <span className="block text-xs text-secondary">{note}</span>
      </dd>
    </div>
  )
}

function prValue(event: PrEvent, exercise: Exercise, unit: WeightUnit): string {
  if (event.kind === 'oneRepMax') return formatWeight(event.value, unit)
  if (event.kind === 'distance') return formatKm(event.value)
  if (event.kind === 'duration') return exercise.type === 'timed' ? formatSeconds(event.value) : formatMinutes(event.value)
  return formatSet(exercise.type, { weightKg: event.weightKg, reps: event.reps }, unit)
}

type ChartValue = { y: number; text: string } | null

/**
 * One value per workout (decision E; docs/exercise-types-plan.md, 2.2): best estimated 1RM,
 * most reps (bodyweight), longest set (timed), distance or else duration (cardio).
 */
function chartFor(type: ExerciseType, history: ExerciseSession[], unit: WeightUnit) {
  if (type === 'bodyweight') {
    return {
      title: t('exerciseDetail.repsChart'),
      value: (s: ExerciseSession): ChartValue => ({ y: s.maxReps, text: `${s.maxReps} ${t('exerciseDetail.reps')}` }),
    }
  }
  if (type === 'timed') {
    return {
      title: t('exerciseDetail.durationChart'),
      value: (s: ExerciseSession): ChartValue =>
        s.maxDurationSeconds === null ? null : { y: s.maxDurationSeconds, text: formatSeconds(s.maxDurationSeconds) },
    }
  }
  if (type === 'cardio') {
    if (history.some((s) => s.totalDistanceM !== null)) {
      return {
        title: t('exerciseDetail.cardioDistanceChart'),
        value: (s: ExerciseSession): ChartValue =>
          s.totalDistanceM === null ? null : { y: s.totalDistanceM / 1000, text: formatKm(s.totalDistanceM) },
      }
    }
    return {
      title: t('exerciseDetail.cardioDurationChart'),
      value: (s: ExerciseSession): ChartValue =>
        s.totalDurationSeconds === null
          ? null
          : { y: Number((s.totalDurationSeconds / 60).toFixed(1)), text: formatMinutes(s.totalDurationSeconds) },
    }
  }
  return {
    title: t('exerciseDetail.strengthChart'),
    value: (s: ExerciseSession): ChartValue =>
      s.bestOneRepMax === null
        ? null
        : {
            y: displayWeight(s.bestOneRepMax, unit),
            text: `${t('exerciseDetail.oneRepMax')} ${formatWeight(s.bestOneRepMax, unit)}`,
          },
  }
}

function StrengthChart({ history, type, unit }: { history: ExerciseSession[]; type: ExerciseType; unit: WeightUnit }) {
  const [range, setRange] = useState<ChartRange>('90d')
  const today = todayString()
  const start = rangeStartDate(range, today)
  const chart = chartFor(type, history, unit)
  const points: ChartPoint[] = []
  for (const session of history) {
    if (session.date < start || session.date > today) continue
    const value = chart.value(session)
    if (value) points.push({ x: dayNumber(session.date), y: value.y, label: `${formatLongDate(session.date)} · ${value.text}` })
  }

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{chart.title}</h2>
      <Card className="flex flex-col gap-3">
        <Segmented label={t('chart.range')} options={RANGE_OPTIONS()} value={range} onChange={setRange} />
        {points.length < 2 ? (
          <p className="text-sm text-secondary">{t('exerciseDetail.notEnoughData')}</p>
        ) : (
          <LineChart
            key={range}
            ariaLabel={chart.title}
            series={[
              { id: 'line', kind: 'line', points },
              { id: 'dots', kind: 'dots', points },
            ]}
            xMin={dayNumber(start)}
            xMax={dayNumber(today)}
            xLabels={[formatShortDate(start), t('chart.today')]}
            formatTick={(value) => String(value)}
          />
        )}
      </Card>
    </section>
  )
}
