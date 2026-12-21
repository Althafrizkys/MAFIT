import { Segmented } from '../../components/ui/Segmented.tsx'
import { setHeightUnit, setWeightUnit } from '../../db/settings.ts'
import { t } from '../../i18n/index.ts'
import type { HeightUnit, WeightUnit } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'

const WEIGHT_OPTIONS: { value: WeightUnit; label: string }[] = [
  { value: 'kg', label: 'kg' },
  { value: 'lb', label: 'lb' },
]
const HEIGHT_OPTIONS: { value: HeightUnit; label: string }[] = [
  { value: 'cm', label: 'cm' },
  { value: 'ftin', label: 'ft / in' },
]

/** Changes only how values are shown and typed; stored kg and cm stay as they are. */
export function UnitsSection() {
  const units = useUnits()
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-secondary">{t('units.title')}</h2>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm">{t('units.weight')}</span>
        <Segmented
          label={t('units.weight')}
          options={WEIGHT_OPTIONS}
          value={units.weight}
          onChange={(unit) => void setWeightUnit(unit)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm">{t('units.height')}</span>
        <Segmented
          label={t('units.height')}
          options={HEIGHT_OPTIONS}
          value={units.height}
          onChange={(unit) => void setHeightUnit(unit)}
        />
      </div>
    </section>
  )
}
