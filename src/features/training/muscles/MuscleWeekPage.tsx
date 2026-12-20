import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { PeriodNav } from '../../../components/ui/PeriodNav.tsx'
import { guideFor } from '../../../data/exerciseGuides.ts'
import { db } from '../../../db/db.ts'
import { listFinishedSessions } from '../../../db/sessions.ts'
import type { Exercise, WorkoutSession } from '../../../db/types.ts'
import { weekStart } from '../../../domain/chart.ts'
import { muscleLevel, muscleSets } from '../../../domain/muscleWeek.ts'
import type { MuscleLevel } from '../../../domain/muscleWeek.ts'
import { BODY_PARTS } from '../../../domain/muscles.ts'
import { t } from '../../../i18n/index.ts'
import { todayString } from '../../../lib/date.ts'
import { addDays } from '../../../lib/dateNav.ts'
import { formatAmount } from '../../../lib/number.ts'
import { formatShortDate } from '../../../lib/time.ts'
import { BodyFigure } from '../exercises/BodyFigure.tsx'

const mix = (percent: number) => `color-mix(in srgb, var(--accent-ink) ${percent}%, var(--body))`
const FILL: Record<MuscleLevel, string | undefined> = { 0: undefined, 1: mix(32), 2: mix(62), 3: 'var(--accent-ink)' }

export function MuscleWeekPage() {
  const data = useLiveQuery(async () => {
    const [sessions, exercises] = await Promise.all([listFinishedSessions(), db.exercises.toArray()])
    return { sessions, exercises: new Map(exercises.map((e) => [e.id, e])) }
  })
  if (data === undefined) return null
  return (
    <Page title={t('muscleWeek.title')} backTo="/training">
      {data.sessions.length === 0 ? (
        <EmptyState title={t('history.emptyTitle')} description={t('muscleWeek.emptyDescription')} />
      ) : (
        <MuscleWeek {...data} />
      )}
    </Page>
  )
}

function MuscleWeek({ sessions, exercises }: { sessions: WorkoutSession[]; exercises: Map<string, Exercise> }) {
  const thisWeek = weekStart(todayString())
  const firstWeek = weekStart(sessions.reduce((first, s) => (s.date < first ? s.date : first), sessions[0]!.date))
  const [week, setWeek] = useState(thisWeek)
  const end = addDays(week, 6)
  const inWeek = sessions.filter((s) => s.date >= week && s.date <= end)
  const totals = muscleSets(inWeek, (id) => {
    const exercise = exercises.get(id)
    if (!exercise) return undefined
    return { main: exercise.muscleGroup, secondary: guideFor(exercise.builtInKey)?.secondaryMuscles ?? [] }
  })
  const rows = BODY_PARTS.map((group) => ({ group, sets: totals.get(group) ?? 0 })).sort((a, b) => b.sets - a.sets)
  const most = Math.max(1, rows[0]!.sets)

  return (
    <>
      <Card className="flex flex-col gap-3">
        <PeriodNav
          label={week === thisWeek ? t('history.thisWeek') : `${formatShortDate(week)} – ${formatShortDate(end)}`}
          previous={{ label: t('muscleWeek.previousWeek'), disabled: week <= firstWeek, onClick: () => setWeek(addDays(week, -7)) }}
          next={{ label: t('muscleWeek.nextWeek'), disabled: week >= thisWeek, onClick: () => setWeek(addDays(week, 7)) }}
        />
        <BodyFigure fill={(group) => FILL[muscleLevel(totals.get(group) ?? 0)]} className="h-64 w-32" />
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-secondary">
          {([1, 2, 3] as const).map((level) => (
            <li key={level} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: FILL[level] }} />
              {t(`muscleWeek.level${level}`)}
            </li>
          ))}
        </ul>
        {inWeek.length === 0 && <p className="text-center text-sm text-secondary">{t('muscleWeek.noWorkouts')}</p>}
      </Card>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('muscleWeek.perMuscle')}</h2>
        <Card className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2.5">
            {rows.map(({ group, sets }) => (
              <li key={group} className={sets === 0 ? 'text-secondary' : ''}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{t(`muscle.${group}`)}</span>
                  <span className="text-sm tabular-nums">
                    {formatAmount(sets)} {t('muscleWeek.sets')}
                  </span>
                </span>
                <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-border">
                  <span
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${(sets / most) * 100}%`, background: FILL[muscleLevel(sets)] }}
                  />
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-secondary">{t('muscleWeek.note')}</p>
        </Card>
      </section>
    </>
  )
}
