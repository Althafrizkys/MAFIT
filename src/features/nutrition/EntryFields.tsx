import { useId } from 'react'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import type { MealCategory, ServingNutrition } from '../../db/types.ts'
import { entryTotals } from '../../domain/dailyTotals.ts'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'
import { parseServings } from './entryForm.ts'

/** Servings + category inputs and a live preview, shared by add and edit. */
export function EntryFields({
  nutrition,
  servings,
  onServingsChange,
  categoryId,
  onCategoryChange,
  categories,
  showError,
}: {
  nutrition: ServingNutrition
  servings: string
  onServingsChange: (value: string) => void
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: MealCategory[]
  showError: boolean
}) {
  const id = useId()
  const parsed = parseServings(servings)
  const preview = entryTotals({ servings: parsed ?? 0, snapshot: nutrition })
  return (
    <>
      <Field
        label={`${t('entry.servings')} (1 = ${formatAmount(nutrition.servingSize)} ${nutrition.servingUnit})`}
        htmlFor={`${id}-servings`}
        error={showError && parsed === null ? 'entry.error.servings' : undefined}
      >
        <input
          id={`${id}-servings`}
          inputMode="decimal"
          className={inputClass}
          value={servings}
          onChange={(e) => onServingsChange(e.target.value)}
        />
      </Field>
      <Field label={t('entry.category')} htmlFor={`${id}-category`}>
        <select
          id={`${id}-category`}
          className={inputClass}
          value={categoryId}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>
      <p className="text-sm text-secondary">
        {Math.round(preview.calories)} kcal · P {formatAmount(preview.protein)} g · C{' '}
        {formatAmount(preview.carbs)} g · F {formatAmount(preview.fat)} g
      </p>
    </>
  )
}
