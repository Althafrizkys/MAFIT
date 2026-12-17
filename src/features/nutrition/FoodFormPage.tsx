import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { db } from '../../db/db.ts'
import { createFood, deleteFood, updateFood } from '../../db/foods.ts'
import type { Food } from '../../db/types.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { macroCalories } from '../../domain/nutrition.ts'
import { parseDecimal } from '../../lib/number.ts'
import { EMPTY_FOOD_FORM, foodToForm, safeFoodReturnTo, validateFood, withFoodParam } from './foodForm.ts'
import type { FoodField, FoodForm } from './foodForm.ts'

/** Route wrapper: loads the food when editing, then renders the form once. */
export function FoodFormPage() {
  const { foodId } = useParams()
  // Opened from Add food: return there with the new food chosen (batch 2, finding 8).
  const returnTo = safeFoodReturnTo(useSearchParams()[0].get('returnTo'))
  const food = useLiveQuery(
    async () => (foodId ? ((await db.foods.get(foodId)) ?? null) : null),
    [foodId],
  )

  if (food === undefined) return null
  if (foodId && (food === null || food.deletedAt !== null)) {
    return <Navigate to="/nutrition/foods" replace />
  }
  return <FoodFormView key={foodId ?? 'new'} food={food} returnTo={returnTo} />
}

const NUMBER_FIELDS: { field: FoodField; labelKey: MessageKey }[] = [
  { field: 'calories', labelKey: 'foods.calories' },
  { field: 'protein', labelKey: 'foods.protein' },
  { field: 'carbs', labelKey: 'foods.carbs' },
  { field: 'fat', labelKey: 'foods.fat' },
]

function FoodFormView({ food, returnTo }: { food: Food | null; returnTo: string | null }) {
  const navigate = useNavigate()
  const id = useId()
  const [form, setForm] = useState<FoodForm>(food ? foodToForm(food) : EMPTY_FOOD_FORM)
  const [errors, setErrors] = useState<Partial<Record<FoodField, MessageKey>>>({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  function update(field: FoodField, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function run(action: () => Promise<string | void>) {
    setSaving(true)
    setFailed(false)
    try {
      const savedId = await action()
      const to = returnTo && savedId ? withFoodParam(returnTo, savedId) : (returnTo ?? '/nutrition/foods')
      navigate(to, { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const result = validateFood(form)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    void run(() => (food ? updateFood(food.id, result.value).then(() => food.id) : createFood(result.value)))
  }

  // Labels often round, so this is information only, never an error.
  const macroKcal = macroCalories({
    protein: parseDecimal(form.protein) || 0,
    carbs: parseDecimal(form.carbs) || 0,
    fat: parseDecimal(form.fat) || 0,
  })

  return (
    <Page title={food ? t('foods.editTitle') : t('foods.newTitle')} backTo={returnTo ?? '/nutrition/foods'}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pb-4">
        <Field label={t('foods.name')} htmlFor={`${id}-name`} error={errors.name}>
          <input
            id={`${id}-name`}
            className={inputClass}
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t('foods.servingSize')} htmlFor={`${id}-size`} error={errors.servingSize}>
            <input
              id={`${id}-size`}
              inputMode="decimal"
              placeholder="100"
              className={inputClass}
              value={form.servingSize}
              onChange={(e) => update('servingSize', e.target.value)}
            />
          </Field>
          <Field label={t('foods.servingUnit')} htmlFor={`${id}-unit`} error={errors.servingUnit}>
            <input
              id={`${id}-unit`}
              className={inputClass}
              placeholder={t('foods.unitPlaceholder')}
              value={form.servingUnit}
              onChange={(e) => update('servingUnit', e.target.value)}
            />
          </Field>
        </div>

        <p className="-mt-2 text-sm text-secondary">{t('foods.perServingNote')}</p>

        <div className="grid grid-cols-2 gap-3">
          {NUMBER_FIELDS.map(({ field, labelKey }) => (
            <Field key={field} label={t(labelKey)} htmlFor={`${id}-${field}`} error={errors[field]}>
              <input
                id={`${id}-${field}`}
                inputMode="decimal"
                className={inputClass}
                value={form[field]}
                onChange={(e) => update(field, e.target.value)}
              />
            </Field>
          ))}
        </div>

        <p className="-mt-2 text-sm text-secondary">
          {t('foods.macroKcal')}: {Math.round(macroKcal)} kcal
        </p>

        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('foods.saveFailed')}
          </p>
        )}

        <Button type="submit" disabled={saving} className="min-h-12 disabled:opacity-60">
          {t('foods.save')}
        </Button>

        {food && (
          <Button
            variant="secondary"
            disabled={saving}
            onClick={() => (confirmDelete ? void run(() => deleteFood(food.id)) : setConfirmDelete(true))}
            className="min-h-12 disabled:opacity-60"
          >
            {confirmDelete ? t('foods.confirmDelete') : t('foods.delete')}
          </Button>
        )}
        {food && confirmDelete && (
          <p className="-mt-2 text-sm text-secondary">{t('foods.deleteNote')}</p>
        )}
      </form>
    </Page>
  )
}
