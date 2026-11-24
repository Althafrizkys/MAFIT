import { useState } from 'react'
import { LineChart } from '../../components/charts/LineChart.tsx'
import type { ChartPoint } from '../../components/charts/LineChart.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import type { BodyWeightLog } from '../../db/types.ts'
import { CHART_RANGES, dayNumber, rangeStartDate, weeklyAverages } from '../../domain/chart.ts'
import type { ChartRange } from '../../domain/chart.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { formatLongDate, formatShortDate } from '../../lib/time.ts'
import { displayWeight, formatWeight } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'

const RANGE_OPTIONS = CHART_RANGES.map((value) => ({ value, label: t(`chart.range${value}`) }))

/** "+0.4 kg", "−1.2 kg", "±0 kg". */
function formatChange(kg: number, unit: 'kg' | 'lb'): string {
  const sign = kg > 0 ? '+' : kg < 0 ? '−' : '±'
  return `${sign}${formatWeight(Math.abs(kg), unit)}`
}

/** Daily logs as dots and the Monday-based weekly average as a line (PRD 8.4, 8.5; decision G). */
export function WeightTrend({ logs }: { logs: BodyWeightLog[] }) {
  const unit = useUnits().weight
  const [range, setRange] = useState<ChartRange>('30d')
  const today = todayString()
  const start = rangeStartDate(range, today)
  const inRange = logs.filter((l) => l.date >= start && l.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1))

  const xMin = dayNumber(start)
  const xMax = dayNumber(today)
  const daily: ChartPoint[] = inRange.map((log) => ({
    x: dayNumber(log.date),
    y: displayWeight(log.weightKg, unit),
    label: `${formatLongDate(log.date)} · ${formatWeight(log.weightKg, unit)}`,
  }))
  const weeks = weeklyAverages(inRange.map((log) => ({ date: log.date, value: log.weightKg })))
  // Each week's average sits mid-week, kept inside the visible period.
  const weekly: ChartPoint[] = weeks.map((week) => ({
    x: Math.min(xMax, Math.max(xMin, dayNumber(week.weekStart) + 3)),
    y: displayWeight(week.average, unit),
    label: `${t('progress.weekOf')} ${formatShortDate(week.weekStart)} · ${t('progress.average')} ${formatWeight(week.average, unit)}`,
  }))

  const first = inRange[0]
  const last = inRange.at(-1)
  const latestWeek = weeks.at(-1)

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('progress.weightTrend')}</h2>
      <Card className="flex flex-col gap-3">
        <Segmented label={t('chart.range')} options={RANGE_OPTIONS} value={range} onChange={setRange} />
        {inRange.length < 2 || !first || !last || !latestWeek ? (
          <p className="text-sm text-secondary">{t('progress.notEnoughData')}</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-secondary">{t('progress.change')}</dt>
                <dd className="text-lg font-bold">{formatChange(last.weightKg - first.weightKg, unit)}</dd>
              </div>
              <div>
                <dt className="text-sm text-secondary">{t('progress.weeklyAverage')}</dt>
                <dd className="text-lg font-bold">{formatWeight(latestWeek.average, unit)}</dd>
              </div>
            </dl>
            <LineChart
              key={range}
              ariaLabel={t('progress.weightChart')}
              series={[
                { id: 'daily', kind: 'dots', points: daily },
                { id: 'weekly', kind: 'line', points: weekly },
              ]}
              xMin={xMin}
              xMax={xMax}
              xLabels={[formatShortDate(start), t('chart.today')]}
              formatTick={(value) => String(value)}
            />
            <p className="flex gap-4 text-xs text-secondary">
              <span>{t('progress.legendDaily')}</span>
              <span className="font-semibold text-accent-ink">{t('progress.legendWeekly')}</span>
            </p>
          </>
        )}
      </Card>
    </section>
  )
}
