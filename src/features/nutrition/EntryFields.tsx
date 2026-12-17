import { useId } from 'react'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import type { MealCategory, ServingNutrition } from '../../db/types.ts'
import { entryTotals } from '../../domain/dailyTotals.ts'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'
import { isMeasuredFood, parseAmount } from './entryForm.ts'

/** Amount + category inputs and a live preview, shared by add and edit. g/ml foods take the amount in g/ml. */
export function EntryFields({
  nutrition,
  amount,
  onAmountChange,
  categoryId,
  onCategoryChange,
  categories,
  showError,
}: {
  nutrition: ServingNutrition
  amount: string
  onAmountChange: (value: string) => void
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: MealCategory[]
  showError: boolean
}) {
  const id = useId()
  const measured = isMeasuredFood(nutrition)
  const parsed = parseAmount(amount, nutrition)
  const preview = entryTotals({ servings: parsed ?? 0, snapshot: nutrition })
  return (
    <>
      <Field
        label={
          measured
            ? `${t('entry.amount')} (${nutrition.servingUnit})`
            : `${t('entry.servings')} (1 = ${formatAmount(nutrition.servingSize)} ${nutrition.servingUnit})`
        }
        htmlFor={`${id}-servings`}
        error={showError && parsed === null ? (measured ? 'entry.error.amount' : 'entry.error.servings') : undefined}
      >
        <input
          id={`${id}-servings`}
          inputMode="decimal"
          className={inputClass}
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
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
