import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { Field } from '../../../components/ui/Field.tsx'
import { LiveNumberInput } from '../../../components/ui/LiveInput.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import { getBarWeight, setBarWeight } from '../../../db/settings.ts'
import { BAR_WEIGHTS, PLATES, loadPlates } from '../../../domain/plates.ts'
import { t } from '../../../i18n/index.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { formatPlates } from './formatPlates.ts'

/** Which plates go on each side of the bar (PRD 13.30). */
export function PlatesPage() {
  const unit = useUnits().weight
  const id = useId()
  const bar = useLiveQuery(() => getBarWeight(unit), [unit])
  const [target, setTarget] = useState(unit === 'kg' ? 60 : 135)
  if (bar === undefined) return null
  const load = loadPlates(target, bar, PLATES[unit])
  const missing = load ? Number((target - load.total).toFixed(2)) : 0

  return (
    <Page title={t('plates.title')} backTo="/training">
      <Card className="flex flex-col gap-4">
        <Field label={`${t('plates.target')} (${unit})`} htmlFor={id}>
          <LiveNumberInput
            id={id}
            value={target}
            rule={{ min: 1, max: unit === 'kg' ? 500 : 1100 }}
            onCommit={(value) => value !== null && setTarget(value)}
            className="text-center text-2xl font-bold"
          />
        </Field>
        <Field label={t('plates.bar')}>
          <Segmented
            label={t('plates.bar')}
            options={BAR_WEIGHTS[unit].map((weight) => ({ value: String(weight), label: `${weight} ${unit}` }))}
            value={String(bar)}
            onChange={(value) => void setBarWeight(unit, Number(value))}
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-3">
        {load === null ? (
          <p>{t('plates.belowBar')}</p>
        ) : (
          <>
            <Bar perSide={load.perSide} heaviest={PLATES[unit][0]!} />
            <div aria-live="polite">
              <p className="text-sm text-secondary">{t('plates.perSide')}</p>
              <p className="text-xl font-bold">
                {load.perSide.length === 0 ? t('plates.emptyBar') : `${formatPlates(load.perSide)} ${unit}`}
              </p>
              {missing > 0 && (
                <p className="mt-1 text-sm text-secondary">
                  {t('plates.closest')} {load.total} {unit} ({t('plates.short')} {missing} {unit}).
                </p>
              )}
            </div>
          </>
        )}
        <p className="text-xs text-secondary">
          {t('plates.note')} {PLATES[unit].join(', ')} {unit}.
        </p>
      </Card>
    </Page>
  )
}

/** One end of the bar with its plates, the heaviest against the collar. */
function Bar({ perSide, heaviest }: { perSide: number[]; heaviest: number }) {
  return (
    <div aria-hidden="true" className="flex h-32 items-center overflow-hidden">
      <span className="h-2 w-8 shrink-0 bg-muted" />
      <span className="h-6 w-2 shrink-0 rounded-sm bg-muted" />
      {perSide.map((plate, i) => (
        <span
          key={`${i}-${plate}`}
          className="appear ml-0.5 flex shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-accent-fg"
          style={{ height: `${35 + 65 * Math.sqrt(plate / heaviest)}%`, width: '2.1rem' }}
        >
          {plate}
        </span>
      ))}
      <span className="h-3 min-w-6 flex-1 rounded-r-sm bg-muted" />
    </div>
  )
}
