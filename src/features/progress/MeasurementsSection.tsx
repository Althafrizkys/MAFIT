import { useId, useState } from 'react'
import { Link } from 'react-router'
import { LineChart } from '../../components/charts/LineChart.tsx'
import type { ChartPoint } from '../../components/charts/LineChart.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { inputClass } from '../../components/ui/Field.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { MEASUREMENT_FIELDS, latestValues } from '../../db/bodyMeasurements.ts'
import type { MeasurementField } from '../../db/bodyMeasurements.ts'
import type { BodyMeasurement } from '../../db/types.ts'
import { CHART_RANGES, dayNumber, rangeStartDate } from '../../domain/chart.ts'
import type { ChartRange } from '../../domain/chart.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { formatLongDate, formatShortDate } from '../../lib/time.ts'
import { lengthUnitFor } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { chartValue, formatMeasurement } from './measurementFormat.ts'

const RANGE_OPTIONS = () => CHART_RANGES.map((value) => ({ value, label: t(`chart.range${value}`) }))
const primaryLinkClass =
  'flex min-h-11 items-center justify-center rounded-control bg-accent px-4 font-semibold text-accent-fg'
const secondaryLinkClass =
  'flex min-h-11 items-center justify-center rounded-control border border-border px-4 font-semibold'

/** Latest value of each measurement and a chart per measurement (PRD 8.2, 8.4; decision H). */
export function MeasurementsSection({ records }: { records: BodyMeasurement[] }) {
  const unit = lengthUnitFor(useUnits().height)
  const latest = latestValues(records)

  return (
    <section className="flex flex-col gap-3">
      <h2 className="-mb-1 text-sm font-semibold text-secondary">{t('measurement.title')}</h2>
      <Card className="flex flex-col gap-3">
        {records.length === 0 ? (
          <p className="text-sm text-secondary">{t('measurement.emptyHint')}</p>
        ) : (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {MEASUREMENT_FIELDS.map((field) => {
              const value = latest[field]
              return (
                <div key={field}>
                  <dt className="text-sm text-secondary">{t(`measurement.field.${field}`)}</dt>
                  {value ? (
                    <dd>
                      <span className="font-semibold">{formatMeasurement(field, value.value, unit)}</span>
                      <span className="block text-xs text-secondary">{formatShortDate(value.date)}</span>
                    </dd>
                  ) : (
                    <dd className="text-sm text-secondary">{t('measurement.notFilled')}</dd>
                  )}
                </div>
              )
            })}
          </dl>
        )}
        <div className="flex flex-col gap-2">
          <Link to="/progress/measurements/log" className={primaryLinkClass}>
            {t('measurement.log')}
          </Link>
          {records.length > 0 && (
            <Link to="/progress/measurements" className={secondaryLinkClass}>
              {t('measurement.historyLink')}
            </Link>
          )}
        </div>
      </Card>
      {records.length > 0 && <MeasurementChart records={records} />}
    </section>
  )
}

function MeasurementChart({ records }: { records: BodyMeasurement[] }) {
  const unit = lengthUnitFor(useUnits().height)
  const id = useId()
  const [field, setField] = useState<MeasurementField>('bodyFatPercent')
  const [range, setRange] = useState<ChartRange>('90d')
  const today = todayString()
  const start = rangeStartDate(range, today)
  const points: ChartPoint[] = records
    .filter((r) => r.date >= start && r.date <= today && r[field] !== null)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((r) => ({
      x: dayNumber(r.date),
      y: chartValue(field, r[field]!, unit),
      label: `${formatLongDate(r.date)} · ${formatMeasurement(field, r[field]!, unit)}`,
    }))

  return (
    <Card className="flex flex-col gap-3">
      <label htmlFor={`${id}-field`} className="-mb-2 text-sm font-semibold text-secondary">
        {t('measurement.chartLabel')}
      </label>
      <select
        id={`${id}-field`}
        className={inputClass}
        value={field}
        onChange={(e) => setField(e.target.value as MeasurementField)}
      >
        {MEASUREMENT_FIELDS.map((value) => (
          <option key={value} value={value}>
            {t(`measurement.field.${value}`)}
          </option>
        ))}
      </select>
      <Segmented label={t('chart.range')} options={RANGE_OPTIONS()} value={range} onChange={setRange} />
      {points.length < 2 ? (
        <p className="text-sm text-secondary">{t('measurement.notEnoughData')}</p>
      ) : (
        <LineChart
          key={`${field}-${range}`}
          ariaLabel={`${t('measurement.chart')}: ${t(`measurement.field.${field}`)}`}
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
  )
}
