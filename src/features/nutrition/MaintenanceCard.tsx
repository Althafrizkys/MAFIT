import { Card } from '../../components/ui/Card.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import type { MaintenanceBasis } from '../../db/settings.ts'
import { MIN_FOOD_DAYS, MIN_WEIGH_INS, MIN_WEIGHT_SPAN_DAYS } from '../../domain/maintenance.ts'
import type { MaintenanceEstimate } from '../../domain/maintenance.ts'
import { t } from '../../i18n/index.ts'
import { formatSigned } from '../../lib/number.ts'
import { formatWeight } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'

/** Maintenance from the own food and weight logs, next to the formula's (PRD 13.31). */
export function MaintenanceCard({
  estimate,
  formulaKcal,
  basis,
  onChange,
}: {
  estimate: MaintenanceEstimate
  formulaKcal: number
  basis: MaintenanceBasis
  onChange: (basis: MaintenanceBasis) => void
}) {
  const unit = useUnits().weight
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className="font-bold">{t('maintenance.title')}</h2>
        <p className="text-sm text-secondary">{t('maintenance.intro')}</p>
      </div>
      {estimate.status === 'ready' ? (
        <>
          <Segmented
            label={t('maintenance.basis')}
            options={[
              { value: 'formula', label: `${t('maintenance.formula')} ${Math.round(formulaKcal)}` },
              { value: 'logs', label: `${t('maintenance.logs')} ${Math.round(estimate.kcal)}` },
            ]}
            value={basis}
            onChange={onChange}
          />
          <p className="text-sm text-secondary">
            {t('maintenance.intake')} {Math.round(estimate.avgIntake)} kcal · {t('maintenance.weight')}{' '}
            {formatSigned(estimate.weightChangePerWeekKg, (kg) => formatWeight(kg, unit))}
            {t('maintenance.perWeek')}
          </p>
          <p className="text-xs text-secondary">{t('maintenance.note')}</p>
        </>
      ) : estimate.status === 'implausible' ? (
        <p className="text-sm">{t('maintenance.implausible')}</p>
      ) : (
        <ul className="flex flex-col gap-1 text-sm">
          <Requirement label={t('maintenance.foodDays')} value={estimate.foodDays} needed={MIN_FOOD_DAYS} />
          <Requirement label={t('maintenance.weighIns')} value={estimate.weighIns} needed={MIN_WEIGH_INS} />
          <Requirement label={t('maintenance.weightSpan')} value={estimate.weightSpanDays} needed={MIN_WEIGHT_SPAN_DAYS} />
        </ul>
      )}
    </Card>
  )
}

function Requirement({ label, value, needed }: { label: string; value: number; needed: number }) {
  const met = value >= needed
  return (
    <li className="flex justify-between gap-3">
      <span className="text-secondary">{label}</span>
      <span className={`shrink-0 font-semibold tabular-nums ${met ? 'text-accent-ink' : ''}`}>
        {met ? '✓ ' : ''}
        {Math.min(value, needed)} / {needed}
      </span>
    </li>
  )
}
