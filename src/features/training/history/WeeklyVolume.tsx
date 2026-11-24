import { BarChart } from '../../../components/charts/BarChart.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import type { WorkoutSession } from '../../../db/types.ts'
import { weeklyTotals } from '../../../domain/chart.ts'
import { workoutTotals } from '../../../domain/workout.ts'
import { t } from '../../../i18n/index.ts'
import { todayString } from '../../../lib/date.ts'
import { formatShortDate } from '../../../lib/time.ts'
import { displayWeight, formatVolume } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'

/** Weeks shown in the chart (about three months). */
const WEEKS = 12

/** Total training volume per Monday-based week (PRD 6.9; docs/phase-4-plan.md, decision F). */
export function WeeklyVolume({ sessions }: { sessions: WorkoutSession[] }) {
  const unit = useUnits().weight
  const weeks = weeklyTotals(
    sessions.map((s) => ({ date: s.date, value: workoutTotals(s.exercises).volumeKg })),
    WEEKS,
    todayString(),
  )
  const thisWeek = weeks.at(-1)!
  const lastWeek = weeks.at(-2)!

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('history.weeklyVolume')}</h2>
      <Card className="flex flex-col gap-3">
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-sm text-secondary">{t('history.thisWeek')}</dt>
            <dd className="text-lg font-bold">{formatVolume(thisWeek.total, unit)}</dd>
          </div>
          <div>
            <dt className="text-sm text-secondary">{t('history.lastWeek')}</dt>
            <dd className="text-lg font-bold">{formatVolume(lastWeek.total, unit)}</dd>
          </div>
        </dl>
        {weeks.some((w) => w.total > 0) ? (
          <BarChart
            ariaLabel={t('history.weeklyVolumeChart')}
            bars={weeks.map((week) => ({
              key: week.weekStart,
              value: displayWeight(week.total, unit),
              label: `${t('progress.weekOf')} ${formatShortDate(week.weekStart)} · ${formatVolume(week.total, unit)}`,
            }))}
            xLabels={[formatShortDate(weeks[0]!.weekStart), t('history.thisWeek')]}
            formatTick={(value) => (value >= 1000 ? `${Math.round(value / 100) / 10}k` : String(value))}
          />
        ) : (
          <p className="text-sm text-secondary">{t('history.noVolume')}</p>
        )}
      </Card>
    </section>
  )
}
