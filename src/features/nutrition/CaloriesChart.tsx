import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { BarChart } from '../../components/charts/BarChart.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { db } from '../../db/db.ts'
import { datesBetween, rangeStartDate } from '../../domain/chart.ts'
import { averageLoggedCalories, caloriesPerDay } from '../../domain/dailyTotals.ts'
import { targetForDate } from '../../domain/targets.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { formatKcal } from '../../lib/number.ts'
import { formatLongDate, formatShortDate } from '../../lib/time.ts'

type CaloriesRange = '7d' | '30d'
const RANGE_OPTIONS = (): { value: CaloriesRange; label: string }[] => [
  { value: '7d', label: t('chart.range7d') },
  { value: '30d', label: t('chart.range30d') },
]

/**
 * Calories per day with each day's own target (PRD 5.6, 5.7; docs/phase-4-plan.md,
 * decision J). Days without entries stay empty; the average counts logged days only.
 */
export function CaloriesChart() {
  const [range, setRange] = useState<CaloriesRange>('7d')
  const today = todayString()
  const start = rangeStartDate(range, today)
  const data = useLiveQuery(async () => {
    const [entries, targets] = await Promise.all([
      db.foodEntries.where('date').between(start, today, true, true).toArray(),
      db.nutritionTargets.toArray(),
    ])
    return { entries, targets }
  }, [start, today])
  if (data === undefined) return null

  const days = caloriesPerDay(data.entries, datesBetween(start, today))
  const average = averageLoggedCalories(days)
  const logged = days.filter((d) => d.calories !== null).length

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('nutrition.caloriesTrend')}</h2>
      <Card className="flex flex-col gap-3">
        <Segmented label={t('chart.range')} options={RANGE_OPTIONS()} value={range} onChange={setRange} />
        {average === null ? (
          <p className="text-sm text-secondary">{t('nutrition.noEntriesInPeriod')}</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-secondary">{t('nutrition.dailyAverage')}</dt>
                <dd className="text-lg font-bold">{formatKcal(average)}</dd>
              </div>
              <div>
                <dt className="text-sm text-secondary">{t('nutrition.daysLogged')}</dt>
                <dd className="text-lg font-bold">
                  {logged} / {days.length}
                </dd>
              </div>
            </dl>
            <BarChart
              key={range}
              ariaLabel={t('nutrition.caloriesChart')}
              bars={days.map((day) => {
                const target = targetForDate(data.targets, day.date)?.calorieTarget ?? null
                const amount = day.calories === null ? t('nutrition.nothingLogged') : formatKcal(day.calories)
                return {
                  key: day.date,
                  value: day.calories,
                  target,
                  label: `${formatLongDate(day.date)} · ${amount}${
                    target === null ? '' : ` · ${t('nutrition.target')} ${formatKcal(target)}`
                  }`,
                }
              })}
              xLabels={[formatShortDate(start), t('chart.today')]}
              formatTick={(value) => String(value)}
            />
            <p className="flex gap-4 text-xs text-secondary">
              <span className="font-semibold text-accent-ink">▮ {t('nutrition.legendEaten')}</span>
              <span>┄ {t('nutrition.legendTarget')}</span>
            </p>
          </>
        )}
      </Card>
    </section>
  )
}
