import { useId } from 'react'
import { Card } from '../../components/ui/Card.tsx'
import { inputClass } from '../../components/ui/Field.tsx'
import { MotionList } from '../../components/ui/MotionList.tsx'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'
import { isMeasuredFood, totalsText } from './entryForm.ts'
import { rowServings, rowsTotals } from './templateRows.ts'
import type { TemplateRow } from './templateRows.ts'

/** The foods of a template with an amount field each, and the total. Shared by use and edit. */
export function TemplateRowsFields({
  rows,
  onChange,
  showError,
}: {
  rows: TemplateRow[]
  onChange: (rows: TemplateRow[]) => void
  showError: boolean
}) {
  const id = useId()
  return (
    <>
      <Card className="p-0!">
        <MotionList as="ul" className="divide-y divide-border">
          {rows.map((row) => {
            const { food } = row
            const measured = isMeasuredFood(food)
            const invalid = showError && rowServings(row) === null
            const inputId = `${id}-${row.id}`
            return (
              <li key={row.id} className="py-2 pr-1 pl-4">
                <div className="flex items-center gap-2">
                  <label htmlFor={inputId} className="min-w-0 flex-1">
                    <span className="block font-semibold break-words">{food.name}</span>
                    <span className="block text-sm text-secondary">
                      {measured
                        ? `${t('entry.amount')} (${food.servingUnit})`
                        : `× ${formatAmount(food.servingSize)} ${food.servingUnit}`}
                    </span>
                  </label>
                  <div className="w-20 shrink-0">
                    <input
                      id={inputId}
                      inputMode="decimal"
                      aria-invalid={invalid}
                      aria-describedby={invalid ? `${inputId}-error` : undefined}
                      className={`${inputClass} text-right`}
                      value={row.text}
                      onChange={(e) =>
                        onChange(rows.map((r) => (r.id === row.id ? { ...r, text: e.target.value } : r)))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={`${t('templates.removeFood')}: ${food.name}`}
                    // A meal needs at least one food.
                    disabled={rows.length === 1}
                    onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
                    className="flex size-11 shrink-0 items-center justify-center text-xl text-secondary disabled:opacity-30"
                  >
                    ×
                  </button>
                </div>
                {invalid && (
                  <p id={`${inputId}-error`} role="alert" className="pt-1 pr-3 text-sm text-fg">
                    ⚠ {t(measured ? 'entry.error.amount' : 'entry.error.servings')}
                  </p>
                )}
              </li>
            )
          })}
        </MotionList>
      </Card>
      <p className="text-sm text-secondary">
        {t('templates.total')}: {totalsText(rowsTotals(rows))}
      </p>
    </>
  )
}
